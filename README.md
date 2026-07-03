# DocChat AI

![DocChat Banner](docs/assets/banner.png)

[![Release](https://img.shields.io/badge/release-v1.0.0-blue)](https://github.com/your-org/docchat)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Docker](https://img.shields.io/badge/docker-ready-blue)](#docker-setup)

## Overview

DocChat AI is a premium RAG-powered AI SaaS application designed for professional teams. It delivers secure document understanding, fast retrieval, intelligent chat, and streamlined deployment with Docker.

## Features

- Modern dark-first AI workspace UI
- Multi-user authentication with JWT
- Document upload and indexing (PDF, DOCX, XLSX, TXT)
- RAG pipeline with vector search and embeddings
- Chat history, favorites, and pinned conversations
- Profile and settings UI
- Production-ready Docker deployment
- Secure, responsive, accessible interface

## Architecture

- `backend/` — FastAPI service with authentication, document ingestion, and chat APIs
- `frontend/` — React + Tailwind UI with chat workspace, profile, and settings
- `docker/` — Deployment helpers and configuration
- `nginx/` — Nginx reverse proxy configuration
- `scripts/` — Utility scripts for setup and deployment
- `docs/` — Project documentation, assets, and references

## Folder Structure

```text
project/
├── backend/
├── frontend/
├── docker/
├── docs/
├── scripts/
├── .github/
├── docker-compose.yml
├── Dockerfile
├── README.md
├── LICENSE
├── .env.example
└── .gitignore
```

## Getting Started

### Option 1: Docker (Recommended)

1. Copy the environment example file:
   ```bash
   cp .env.example .env
   ```
2. Edit `.env` and fill in the required values:
   - `HF_TOKEN`
   - `DATABASE_URL`
   - `SECRET_KEY`
   - any other keys listed in `.env.example`
3. Build and start the containers:
   ```bash
   docker compose up --build
   ```
4. Open your browser at [http://localhost](http://localhost).

### Option 2: Local Setup (Without Docker)

**Backend**

1. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   ```
2. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Make sure `.env` is configured (copy from `.env.example` and fill in required values).
4. Run the backend:
   ```bash
   uvicorn backend.main:app --reload
   ```

**Frontend**

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```
3. Open the URL shown in the terminal — typically [http://localhost:5173](http://localhost:5173).

## Environment Variables

See [`.env.example`](.env.example) for the full list of required and optional settings.

## API Documentation

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/signup` | Create account |
| POST | `/auth/signin` | Sign in |
| GET | `/auth/me` | Get profile |
| GET | `/chats/` | Fetch chats |
| POST | `/chats/` | Create chat |
| PUT | `/chats/{chatId}` | Rename chat |
| DELETE | `/chats/{chatId}` | Delete chat |
| GET | `/chats/{chatId}/messages/` | Fetch chat messages |
| POST | `/chats/{chatId}/messages/` | Send message |
| POST | `/chats/{chatId}/upload/` | Upload and index a document |

## Supported File Types

- PDF
- DOCX
- XLSX
- TXT

## Tech Stack

**Backend:** FastAPI, Uvicorn, Python
**Frontend:** React, Vite, Tailwind CSS
**Data:** PostgreSQL, Redis
**Infra:** Docker, Nginx

## Deployment

- Docker Compose for local development and production staging
- Nginx reverse proxy in front of the frontend and backend
- Secrets and database URLs managed via environment variables

## License

MIT License. See [LICENSE](LICENSE) for details.
# RAG-based-Chatbot
