from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from jose import jwt
from redis.asyncio import Redis
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.middleware.auth_middleware import get_current_token, get_current_user, get_redis
from app.models.user import User
from app.schemas.auth import RefreshRequest, SignInRequest, SignUpRequest, TokenResponse, UserResponse
from app.services.auth_service import (
    add_token_to_blocklist,
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)


router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


def _user_response(user: User) -> UserResponse:
    return UserResponse(
        id=str(user.id),
        email=user.email,
        username=user.username,
        created_at=user.created_at,
    )


@router.post("/signup", response_model=UserResponse)
async def signup(payload: SignUpRequest, db: AsyncSession = Depends(get_db)) -> UserResponse:
    existing = await db.execute(
        select(User).where(or_(User.email == payload.email, User.username == payload.username))
    )
    existing_user = existing.scalar_one_or_none()
    if existing_user:
        detail = "Email already registered" if existing_user.email == payload.email else "Username already taken"
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)

    user = User(
        email=payload.email,
        username=payload.username,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return _user_response(user)


@router.post("/signin", response_model=TokenResponse)
async def signin(payload: SignInRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    result = await db.execute(select(User).where(User.email == payload.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User is inactive")

    data = {"sub": str(user.id)}
    return TokenResponse(
        access_token=create_access_token(data),
        refresh_token=create_refresh_token(data),
    )


@router.post("/signout")
async def signout(
    token: str = Depends(get_current_token),
    redis_client: Redis = Depends(get_redis),
    _current_user: User = Depends(get_current_user),
) -> dict:
    settings = get_settings()
    payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM], options={"verify_exp": False})
    exp = payload.get("exp")
    expire_seconds = max(1, int(exp - datetime.now(timezone.utc).timestamp())) if exp else 3600
    await add_token_to_blocklist(redis_client, token, expire_seconds)
    return {"message": "Signed out successfully"}


@router.get("/me", response_model=UserResponse)
async def me(current_user: User = Depends(get_current_user)) -> UserResponse:
    return _user_response(current_user)


@router.post("/refresh")
async def refresh(payload: RefreshRequest) -> dict:
    decoded = decode_token(payload.refresh_token)
    if decoded.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")
    user_id = decoded.get("sub")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    return {"access_token": create_access_token({"sub": user_id}), "token_type": "bearer"}
