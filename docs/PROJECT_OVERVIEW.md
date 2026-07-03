# Project Overview

## What is DocChat AI?

DocChat AI is a production-ready Retrieval-Augmented Generation (RAG) powered AI chatbot application. It enables users to upload documents (PDF, DOCX, XLSX, TXT) and have intelligent conversations about the content using Google Gemini as the language model.

The application combines modern authentication, vector-based document retrieval, and streaming responses to deliver a ChatGPT-like experience tailored for document-based Q&A.

## Why Was This Project Built?

Traditional Large Language Models (LLMs) suffer from **knowledge cutoff** and **hallucination** issues. DocChat AI solves this by:

1. **Document Upload**: Users provide custom documents as the knowledge source.
2. **Semantic Search**: Questions are matched against document content using embeddings.
3. **Context Injection**: Relevant document excerpts are provided to the LLM as context.
4. **Accurate Answers**: The LLM generates responses based on actual document content, reducing hallucinations.

## Problems Solved

- 📄 **Knowledge Isolation**: Users can ask questions about their own documents.
- 🔍 **Accuracy**: Responses grounded in uploaded documents prevent hallucinations.
- 🔐 **Privacy**: All documents are processed server-side and stored securely.
- 👥 **Multi-User**: Each user maintains isolated conversations and documents.
- 💬 **Conversational**: Natural language interface similar to ChatGPT.

## Main Objectives

✅ Build a production-ready RAG application
✅ Secure multi-user authentication
✅ Fast document indexing and retrieval
✅ Streaming responses for better UX
✅ Responsive web interface
✅ Docker deployment ready
✅ Professional documentation
✅ Intelligent conversation routing

## Real-World Use Cases

1. **Enterprise Document Analysis**: Analyze contracts, reports, policies.
2. **Research Assistance**: Query research papers, datasets, documentation.
3. **Customer Support**: Answer questions based on knowledge bases.
4. **Legal Discovery**: Extract information from legal documents.
5. **Educational**: Study materials with interactive Q&A.
6. **Business Intelligence**: Analyze business reports and metrics.

---

## Features

### Authentication & User Management
- **Secure Sign-up/Sign-in**: JWT-based authentication with password hashing (bcrypt).
- **Multi-user Support**: Complete user isolation - each user has their own chats and documents.
- **Session Management**: Refresh tokens and secure token storage.
- **Profile Management**: View account details, subscription status, and statistics.

### Chat Management
- **Create Multiple Chats**: Organize conversations by document or topic.
- **Chat History**: Full conversation history persists across sessions.
- **Rename Chats**: Update chat titles for better organization.
- **Delete Chats**: Remove conversations and associated data.
- **Search Chats**: Quickly find previous conversations.
- **Pinned & Favorites**: Mark important chats for quick access.

### Document Management
- **PDF Support**: Extract text and metadata from PDF files.
- **DOCX Support**: Parse Microsoft Word documents.
- **XLSX Support**: Index Excel spreadsheets.
- **TXT Support**: Plain text files.
- **Automatic Chunking**: Large documents are split into manageable chunks.
- **Metadata Preservation**: File names and upload dates are tracked.

### AI & RAG
- **Retrieval-Augmented Generation**: Combines LLM with document search.
- **Semantic Embeddings**: Uses BAAI/bge-m3 for high-quality embeddings.
- **Vector Search**: FAISS-based similarity search for fast retrieval.
- **Context Window**: Retrieves top-k relevant chunks for each query.
- **Prompt Engineering**: Intelligent prompts for accurate responses.

### Response Experience
- **Streaming Responses**: Tokens stream as generated for real-time feedback.
- **Markdown Rendering**: Formatted text, code blocks, lists, tables.
- **Syntax Highlighting**: Code examples are properly highlighted.
- **Copy Functionality**: Users can copy responses and code blocks.
- **Response Actions**: Like/dislike, regenerate, or retry responses.

### User Interface
- **Modern Dark-First Design**: Professional, eye-friendly interface.
- **Responsive Layout**: Works on desktop, tablet, and mobile.
- **Sidebar Navigation**: Quick access to chats and settings.
- **Profile Dashboard**: Account statistics and information.
- **Settings Panel**: Customize theme, language, model parameters.
- **Empty States**: Helpful guidance when no chats exist.
- **Loading States**: Skeleton screens and thinking indicators.

### Production Readiness
- **Docker Containerization**: Complete Docker Compose setup.
- **Nginx Reverse Proxy**: Load balancing and static file serving.
- **Environment Configuration**: All secrets in .env files.
- **Database Migrations**: Alembic for schema versioning.
- **Error Handling**: Comprehensive error messages and logging.
- **API Documentation**: Clear endpoint descriptions.

---

## Technology Stack

### Backend Framework
**FastAPI**
- Modern, fast Python web framework built on ASGI.
- Automatic OpenAPI documentation.
- Built-in data validation with Pydantic.
- Async support for concurrent request handling.

### Frontend Framework
**React 18 + Vite + Tailwind CSS**
- **React**: Component-based UI with hooks.
- **Vite**: Fast build tool with HMR (Hot Module Replacement).
- **Tailwind CSS**: Utility-first CSS for rapid UI development.
- **Lucide React**: Beautiful, consistent icons.
- **React Router**: Client-side routing for SPA.
- **Axios**: HTTP client for API communication.

### Database
**PostgreSQL 15**
- Reliable relational database for user data and chat history.
- ACID compliance ensures data integrity.
- Async support via asyncpg for non-blocking queries.
- Schema versioning with Alembic migrations.

### Caching & Sessions
**Redis 7**
- In-memory cache for session management.
- Fast data access for frequently used queries.
- Optional rate limiting and queue support.

### Authentication
**JWT (JSON Web Tokens)**
- Stateless authentication mechanism.
- **HS256 Algorithm**: HMAC with SHA-256.
- **Access Tokens**: Short-lived (60 minutes default).
- **Refresh Tokens**: Long-lived (7 days default).
- **Password Hashing**: bcrypt for secure password storage.

### LLM & Inference
**Google Gemini via HuggingFace Inference API**
- State-of-the-art large language model.
- Accessible via HuggingFace provider.
- Low latency, high quality responses.
- Customizable temperature and max tokens.

### Embeddings Model
**BAAI/bge-m3**
- Multilingual embedding model with 384-dimensional vectors.
- High-quality semantic representations.
- Efficient for similarity search.
- Supports retrieval-augmented generation tasks.

### Vector Database
**FAISS (Facebook AI Similarity Search)**
- In-memory vector search library.
- IndexFlatL2 for exact similarity search.
- Fast cosine similarity computation.
- Persistent index storage on disk.

### Document Processing
**PyMuPDF (fitz)**: PDF text extraction with layout preservation.
**python-docx**: Parse DOCX files and extract content.
**openpyxl**: Read Excel spreadsheets and extract data.
**LangChain**: Document splitting and text chunking strategies.

### Supporting Libraries
- **pydantic-settings**: Configuration management.
- **python-multipart**: Multipart form data handling.
- **aiofiles**: Async file operations.
- **python-dotenv**: Environment variable loading.
- **uvicorn**: ASGI server for running FastAPI.

### Containerization
**Docker & Docker Compose**
- Multi-container orchestration.
- Nginx for reverse proxy and load balancing.
- Service dependencies and health checks.
- Volume mounting for data persistence.

---

## AI Architecture

### System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERACTION                          │
│  (Web Browser / React Frontend)                                 │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND LAYER                              │
│  • Chat Interface    • File Upload   • Message Display          │
│  • User Authentication Context      • Settings Management       │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼ (HTTP/REST)
┌─────────────────────────────────────────────────────────────────┐
│                   FASTAPI BACKEND                                │
│  • Route Handling    • API Endpoints    • Error Management      │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                  AUTHENTICATION LAYER                            │
│  • JWT Verification    • User Validation    • Permission Check  │
└────────────────────────┬────────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
   ┌─────────┐    ┌────────────┐    ┌──────────┐
   │ UPLOAD  │    │ CHAT MSG   │    │ RETRIEVE │
   │ HANDLER │    │ HANDLER    │    │ HISTORY  │
   └────┬────┘    └─────┬──────┘    └─────┬────┘
        │                │                │
        ▼                ▼                ▼
┌─────────────────────────────────────────────────────────────────┐
│               DOCUMENT PROCESSING SERVICE                        │
│  • PDF Parser    • DOCX Handler    • XLSX Reader    • TXT Load  │
│  • Text Extraction    • Metadata Collection                     │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│              TEXT CHUNKING & SPLITTING                           │
│  • Semantic Splitting    • Token Counting    • Overlap Handling │
│  (Chunk Size: 500 tokens, Overlap: 50 tokens)                  │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│            EMBEDDING GENERATION SERVICE                          │
│  • Model: BAAI/bge-m3    • Dimension: 384    • Batch Processing│
│  • GPU/CPU Support       • Caching Enabled                      │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│          VECTOR STORE (FAISS) PERSISTENCE                       │
│  • Index Storage    • User-Chat Isolation    • Metadata Index   │
│  • Location: /data/faiss/                                       │
└──────────────────────────────────────────────────────────────────┘

                    USER QUERY FLOW
┌─────────────────────────────────────────────────────────────────┐
│  User Question: "What is X?"                                    │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│          QUERY CLASSIFICATION SERVICE                            │
│  Determine: Greeting? Farewell? Conversational? Document-Based? │
└────────────────┬────────────────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
   CONVERSATIONAL    DOCUMENT-BASED
        │                 │
        │                 ▼
        │         ┌──────────────────┐
        │         │ EMBED QUESTION   │
        │         │ (BAAI/bge-m3)    │
        │         └────────┬─────────┘
        │                  │
        │                  ▼
        │         ┌──────────────────────┐
        │         │ SIMILARITY SEARCH    │
        │         │ (FAISS)              │
        │         │ Retrieve Top-K=5     │
        │         └────────┬─────────────┘
        │                  │
        │                  ▼
        │         ┌──────────────────────────┐
        │         │ BUILD CONTEXT WINDOW     │
        │         │ (Concatenate Chunks)     │
        │         └────────┬─────────────────┘
        │                  │
        └────────┬─────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│            PROMPT ENGINEERING & ASSEMBLY                         │
│  • System Prompt (Behavior Instructions)                        │
│  • Context (Retrieved Document Chunks or None)                  │
│  • Conversation History (Previous Messages)                     │
│  • User Question                                                │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│          LLM: GOOGLE GEMINI (via HuggingFace)                   │
│  • Temperature: 0.1 (Low randomness)                            │
│  • Max Tokens: 1024                                             │
│  • Streaming: Yes (Real-time token generation)                  │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│            RESPONSE STREAMING TO FRONTEND                        │
│  • Chunk-by-chunk transmission                                  │
│  • Real-time UI updates                                         │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│          SAVE TO CONVERSATION HISTORY                            │
│  • Database: PostgreSQL                                         │
│  • Associate with User & Chat                                   │
│  • Timestamp & Metadata                                         │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│          RENDER IN FRONTEND                                      │
│  • Markdown Parsing                                             │
│  • Syntax Highlighting                                         │
│  • User & Assistant Message Bubbles                             │
│  • Action Buttons (Copy, Like, Regenerate)                     │
└─────────────────────────────────────────────────────────────────┘
```

### Component Interaction

1. **Frontend** sends user message to backend API.
2. **Authentication Middleware** validates JWT token and user identity.
3. **Chat Router** receives message and validates chat ownership.
4. **Query Classifier** determines message type (conversational vs. document-based).
5. For document-based queries:
   - **Embedder Service** converts question to 384-dimensional vector.
   - **Vector Store** performs similarity search in FAISS index.
   - **Retriever** extracts top-K relevant document chunks.
6. **LLM Service** constructs prompt with system instructions, context (if any), and history.
7. **Google Gemini API** generates streaming response.
8. **Response Processor** formats and saves to database.
9. **Frontend** displays response with markdown and syntax highlighting.

---

## Which AI Models Are Used?

### Large Language Model (LLM): Google Gemini

**Model**: `gemini-pro` or latest available via HuggingFace Inference API

**Why Gemini?**
- State-of-the-art quality and reasoning capabilities.
- Excellent at following instructions and staying grounded in context.
- Accessible via HuggingFace provider without direct API dependencies.
- Cost-effective for production workloads.

**Responsibility**:
- Generate natural language responses based on user questions and document context.
- Follow system prompts to maintain behavior consistency.
- Handle greetings, small talk, and conversational queries naturally.
- Avoid hallucination when context is limited or missing.
- Maintain conversation coherence using history.

**Parameters**:
- **Temperature**: 0.1 (Low randomness for factual accuracy)
- **Max Tokens**: 1024 (Sufficient for detailed answers)
- **Top-P**: Default (Nucleus sampling disabled)

### Embedding Model: BAAI/bge-m3

**Model**: `BAAI/bge-m3` (Multilingual BGE)

**Why BGE-M3?**
- High-quality semantic embeddings (384 dimensions).
- Multilingual support for diverse document languages.
- Strong performance on retrieval-augmented generation tasks.
- Efficient inference for real-time embedding generation.

**Responsibility**:
- Convert user questions into 384-dimensional semantic vectors.
- Represent document chunks as vectors for similarity comparison.
- Enable semantic search beyond keyword matching.

**Process**:
1. User question is tokenized.
2. BAAI/bge-m3 model generates embeddings via HuggingFace Inference API.
3. Embeddings are normalized for cosine similarity.
4. Vectors are stored in FAISS for fast retrieval.

**Storage**:
- FAISS indexes stored in `/data/faiss/` directory.
- Per-user, per-chat index isolation for privacy.
- Persistent on disk, loaded at startup.

### Vector Database: FAISS

**Library**: `faiss-cpu` (CPU-based similarity search)

**Why FAISS?**
- Extremely fast similarity search algorithms.
- Memory-efficient indexing for large document collections.
- IndexFlatL2 index for exact nearest neighbor search.
- No external service dependency (in-process storage).

**How Similarity Search Works**:
1. Query embedding is computed from user question.
2. FAISS computes L2 distance (Euclidean distance) to all stored embeddings.
3. Top-K nearest neighbors are returned (default K=5).
4. Corresponding document chunks are retrieved.

**How Retrieved Chunks Improve Answers**:
- **Grounding**: LLM generates answers based on actual document content.
- **Accuracy**: Reduces hallucinations and false information.
- **Context Window**: Top-K chunks form a context window for the LLM.
- **Relevance**: Semantic search finds the most relevant information.
- **Traceability**: Users can see which documents were used.

---

## Step-by-Step Working Flow

### 1. User Login / Authentication

**Flow**:
```
User enters email & password
        ↓
Frontend sends POST /api/v1/auth/signin
        ↓
Backend validates credentials against PostgreSQL
        ↓
Password checked against bcrypt hash
        ↓
If valid: Generate JWT access token (60 min expiry)
         Generate refresh token (7 day expiry)
        ↓
Return tokens to frontend
        ↓
Frontend stores tokens in localStorage
        ↓
User redirected to /chat
```

**Security**:
- Passwords never transmitted in plain text (HTTPS enforced).
- Bcrypt with salt ensures password hashing.
- JWT tokens contain user ID, expiration, and signature.

### 2. JWT Authentication

**For Every Protected Request**:
```
Frontend includes: Authorization: Bearer <access_token>
        ↓
Backend middleware extracts token
        ↓
Token signature verified using SECRET_KEY
        ↓
Token expiration checked
        ↓
If valid: User ID extracted, request continues
If invalid/expired: Return 401 Unauthorized
        ↓
Frontend receives 401 → Redirects to /signin
        ↓
User logs in again (refresh token refreshes if available)
```

### 3. Create Chat

**Flow**:
```
User clicks "New Chat"
        ↓
Frontend sends POST /api/v1/chats/
        ↓
Backend creates Chat record in PostgreSQL
        ↓
Associates chat with current user_id
        ↓
Sets document_indexed = false
        ↓
Chat ID returned to frontend
        ↓
User redirected to /chat/{chatId}
        ↓
Sidebar updated with new chat
```

### 4. Upload Document

**Flow**:
```
User selects file (PDF/DOCX/XLSX/TXT)
        ↓
Frontend shows drag-and-drop zone
        ↓
User drops file
        ↓
Frontend sends: POST /api/v1/chats/{chatId}/upload/
        ↓
Backend receives multipart file
        ↓
Stores file in /data/uploads/{user_id}/{chat_id}/
        ↓
Filename saved in Chat.document_filename
```

### 5. Document Parsing

**Flow**:
```
Backend document parser processes file
        ↓
PDF: PyMuPDF extracts text, preserves formatting
DOCX: python-docx reads paragraphs, tables, metadata
XLSX: openpyxl reads sheets, cell values
TXT: Simple text file read
        ↓
Extracted text aggregated into single corpus
        ↓
Metadata preserved (file name, file size, upload date)
```

### 6. Chunk Creation

**Flow**:
```
LangChain text splitter receives corpus
        ↓
Configuration:
  • Chunk size: 500 tokens (≈ 2000 characters)
  • Overlap: 50 tokens (20% overlap for context preservation)
        ↓
Recursive character splitter creates chunks
        ↓
Example:
  Document: "Introduction... [2000 chars] ...[2000 chars] ...Conclusion"
  Chunk 1: "Introduction... [first 2000 chars]"
  Chunk 2: "[chars 1950-3950]" (50 char overlap)
  Chunk 3: "[chars 3900-5900]"
  ...
        ↓
Chunks indexed: chunk[0], chunk[1], ..., chunk[n]
```

### 7. Embedding Generation

**Flow**:
```
For each chunk:
        ↓
Chunk text sent to BAAI/bge-m3 via HuggingFace Inference API
        ↓
Model tokenizes and encodes chunk
        ↓
Output: 384-dimensional embedding vector
        ↓
Example: chunk_0 → [0.234, -0.156, 0.789, ..., -0.432] (384 dims)
        ↓
All chunk embeddings generated
        ↓
Embeddings stored in memory and disk cache
```

### 8. Store Embeddings in FAISS

**Flow**:
```
All embeddings collected: [vec_0, vec_1, ..., vec_n]
        ↓
FAISS IndexFlatL2 index created
        ↓
Vectors added to index via add() method
        ↓
Index saved to disk:
  /data/faiss/{user_id}/{chat_id}/index.faiss
  /data/faiss/{user_id}/{chat_id}/chunks.json
        ↓
Chat.document_indexed = true in PostgreSQL
        ↓
Frontend receives confirmation
        ↓
User can now ask questions
```

### 9. User Asks a Question

**Flow**:
```
User types: "What is the main topic?"
        ↓
Clicks "Send" button (or Enter key)
        ↓
Frontend sends: POST /api/v1/chats/{chatId}/messages/
        ↓
Backend receives question in request body
        ↓
Validation: non-empty, user owns chat, document exists
```

### 10. Query Classification

**Flow**:
```
Backend query classifier analyzes question
        ↓
Categories checked:
  • Greeting? ("Hello", "Hi", "Good morning")
  • Farewell? ("Bye", "Goodbye", "See you")
  • Gratitude? ("Thanks", "Thank you", "Much appreciated")
  • Small talk? ("How are you?", "Nice to meet you")
  • Identity question? ("Who are you?", "What are you?")
  • Capability question? ("What can you do?", "Introduce yourself")
  • Casual conversation? (Detected via keyword + context analysis)
  • Document-based question? (Default if not conversational)
        ↓
Result: query_type ∈ {CONVERSATIONAL, DOCUMENT_BASED}
```

**Classification Logic** (see below in Implementation Details):
```python
def classify_query(question: str) -> QueryType:
    keywords_conversational = {
        "hello", "hi", "hey", "good morning", "good afternoon",
        "good evening", "how are you", "thanks", "thank you",
        "bye", "goodbye", "see you", "nice to meet", "who are you",
        "what are you", "what can you do", "introduce yourself"
    }
    
    question_lower = question.lower().strip()
    
    # Check for conversational patterns
    if any(kw in question_lower for kw in keywords_conversational):
        return QueryType.CONVERSATIONAL
    
    # All other queries treated as document-based
    return QueryType.DOCUMENT_BASED
```

### 11. Similarity Search (if Document-Based)

**Flow**:
```
Question: "What is the main topic?"
        ↓
Embed question using BAAI/bge-m3
        ↓
Result: query_vec (384 dimensions)
        ↓
FAISS index search:
  index.search(query_vec, k=5)
        ↓
Returns: top-5 most similar chunks by L2 distance
        ↓
Example results:
  Chunk 23: similarity_score = 0.145 (lowest distance = highest similarity)
  Chunk 45: similarity_score = 0.187
  Chunk 12: similarity_score = 0.203
  Chunk 67: similarity_score = 0.245
  Chunk 89: similarity_score = 0.267
```

### 12. Retrieve Relevant Chunks (if Document-Based)

**Flow**:
```
Top-K chunk indices: [23, 45, 12, 67, 89]
        ↓
Load chunks from JSON storage: /data/faiss/{user_id}/{chat_id}/chunks.json
        ↓
Extract full chunk texts:
  Chunk 23: "The main topic of this document..."
  Chunk 45: "In the section on objectives..."
  ...
        ↓
Chunks ordered by relevance (highest first)
        ↓
If no chunks found (empty search results):
  → Follow fallback: Allow LLM to respond with general knowledge
```

### 13. Build Context (Conversational or Retrieved)

**Flow**:
```
For CONVERSATIONAL queries:
  context = null (no document chunks needed)
        ↓
For DOCUMENT_BASED queries:
  if chunks_found:
    context = join(chunks, separator="\n\n---\n\n")
  else:
    context = null (or partial context if LLM decides)
        ↓
Example context:
  """
  <Chunk 23>
  The main topic of this document...
  
  ---
  
  <Chunk 45>
  In the section on objectives...
  
  ---
  
  <Chunk 12>
  ...
  """
```

### 14. Send Prompt to Gemini (via LLM Service)

**Prompt Assembly**:
```
SYSTEM_PROMPT = """You are a helpful AI assistant...
- Respond naturally to greetings and small talk.
- Use uploaded document context only when relevant.
- Never claim information is "outside knowledge base" for conversational queries.
- Avoid hallucinating document-specific facts."""

USER_MESSAGE = """
[IF DOCUMENT_BASED AND CONTEXT_EXISTS]:
Context from documents:
{context}

[IF CONVERSATIONAL]:
(No document context needed)

Conversation history for this chat only:
User: "Previous question"
Assistant: "Previous answer"
...

User Question: {question}
"""

MESSAGES = [
  {"role": "system", "content": SYSTEM_PROMPT},
  {"role": "user", "content": USER_MESSAGE}
]

API_PARAMS = {
  "model": "Gemini",
  "messages": MESSAGES,
  "temperature": 0.1,  # Low randomness for accuracy
  "max_tokens": 1024,
  "stream": true  # Enable streaming
}
```

### 15. Generate Response

**Flow**:
```
HuggingFace Inference API calls Gemini
        ↓
LLM processes context and question
        ↓
If conversational:
  LLM responds using general knowledge (no hallucination risk)
  Example: "Hello! I'm DocChat AI, your document assistant."
        ↓
If document-based with context:
  LLM grounds response in provided chunks
  Example: "Based on the document, the main topic is..."
        ↓
If document-based without context:
  LLM provides general knowledge with disclaimer
  Example: "The uploaded documents don't contain info on this, but generally..."
        ↓
Response generated token-by-token
```

### 16. Stream Response

**Flow**:
```
LLM generates tokens: ["Hello", "!", " I", "'m", " DocChat", " AI", "..."]
        ↓
Streaming handler collects tokens
        ↓
Every few tokens, send chunk to frontend
        ↓
Frontend updates UI in real-time
        ↓
User sees response appearing character-by-character
        ↓
Message bubble updates as more tokens arrive
        ↓
When complete: message_status = "complete"
```

### 17. Save to Conversation

**Flow**:
```
Full response text collected
        ↓
Create Message record (role="assistant")
        ↓
Store in PostgreSQL:
  messages.id = UUID
  messages.chat_id = chat_id
  messages.role = "assistant"
  messages.content = full_response
  messages.created_at = now()
        ↓
Update Chat.updated_at timestamp
        ↓
Persist to disk (database commit)
        ↓
Message becomes retrievable for history
```

### 18. Display Response in Frontend

**Flow**:
```
Frontend receives complete message
        ↓
Message bubble rendered with:
  • Avatar (assistant bot icon)
  • Timestamp
  • Content
        ↓
Markdown processor converts:
  • **bold** → <strong>bold</strong>
  • `code` → <code>code</code>
  • ```python ... ``` → <pre><code> block
  • Lists, tables, headers preserved
        ↓
Syntax highlighter (if code block):
  Detects language (python, javascript, etc.)
  Applies color theme
        ↓
Action buttons added:
  • Copy response
  • Like / Dislike
  • Regenerate
  • Share
        ↓
Scroll auto-scrolls to new message
        ↓
User can continue conversation or upload new document
```

---

## RAG Pipeline

### What is RAG?

**RAG (Retrieval-Augmented Generation)** is an AI architecture that combines:

1. **Retrieval**: Finding relevant information from a knowledge base (documents).
2. **Augmentation**: Embedding retrieved context into the prompt.
3. **Generation**: Using an LLM to generate answers grounded in retrieved context.

### How This Project Implements RAG

**Retrieval Component**:
- Documents uploaded by users are parsed and chunked.
- Chunks are converted to semantic embeddings (BAAI/bge-m3).
- Embeddings stored in FAISS vector database.
- User questions converted to embeddings and matched against stored embeddings.
- Top-K most similar chunks retrieved via cosine similarity.

**Augmentation Component**:
- Retrieved chunks formatted into a context window.
- Context inserted into the prompt sent to LLM.
- Context provides "ground truth" for answer generation.

**Generation Component**:
- LLM (Gemini) receives context + user question.
- LLM generates response grounded in context.
- Response streamed to frontend for real-time display.

### Why RAG is Better Than Normal Chatbots

| Aspect | Normal Chatbot | RAG Chatbot |
|--------|----------------|------------|
| **Knowledge Source** | Training data only (fixed) | User-provided documents (dynamic) |
| **Hallucination Risk** | High (model invents facts) | Low (grounded in documents) |
| **Knowledge Cutoff** | Limited to training date | Updated with new documents |
| **Accuracy** | Can be incorrect | Factually accurate (from documents) |
| **Customization** | Generic responses | Tailored to user's documents |
| **Traceability** | No source attribution | Can cite document chunks |
| **Privacy** | Data used to train others' models | User data stays private |

### Advantages of RAG

✅ **Accuracy**: Answers grounded in actual document content.
✅ **No Hallucination**: LLM can't invent facts not in documents.
✅ **Customizable**: Works with any document type or domain.
✅ **Scalable**: Can handle large document collections.
✅ **Up-to-Date**: Knowledge updated as documents change.
✅ **Cost-Effective**: No need for fine-tuning LLMs.
✅ **Privacy**: Documents stay on user's infrastructure.
✅ **Transparent**: Can show which documents were used.

### Limitations of RAG

❌ **Retrieval Quality**: If search fails to find relevant chunks, answers suffer.
❌ **Chunk Overlap**: Splitting documents into chunks may lose context.
❌ **LLM Limitations**: Still depends on LLM's reasoning capability.
❌ **Out-of-Context**: If answer isn't in documents, RAG can't help.
❌ **Update Lag**: Changes to documents require re-indexing.
❌ **Cost**: Embedding and retrieval operations add latency.
❌ **Language Support**: Limited to languages supported by embedding model.

---

## Prompt Engineering

### How Prompts Are Built

**System Prompt** (Sets behavior):
```
You are a helpful AI document assistant. 
You respond naturally to greetings and small talk.
You use uploaded document context when relevant.
You never claim information is outside your knowledge base for conversational queries.
You're friendly, concise, and professional.
```

**User Message** (Contextual):
```
[Optional: Document context if document-based query]

Conversation history:
User: "Previous question?"
Assistant: "Previous answer."

Current question: "What is the main topic?"
```

### How Retrieved Context Is Inserted

**Pipeline**:
1. Retrieve top-K chunks via vector similarity.
2. Format chunks with clear boundaries: `\n\n---\n\n`.
3. Prefix with: "Context from documents:".
4. Append to user message before question.

**Example**:
```
Context from documents:

The main topic of this report is financial analysis...

---

In 2024, the company achieved record growth...

---

Strategic priorities include...

Conversation history:
User: "What are the key points?"
Assistant: "Based on the document..."

User Question: What is the main topic?
```

### How Hallucinations Are Reduced

1. **Grounding**: All facts must come from documents or general knowledge.
2. **System Prompt Instruction**: LLM told to cite documents.
3. **Query Classification**: Conversational queries don't access documents (no fake sourcing).
4. **Low Temperature**: 0.1 (deterministic, not creative).
5. **Context Limits**: Only top-K chunks provided (prevents confusion).
6. **Fallback Behavior**: If no context, LLM allowed to provide general answer.

### How the Assistant Is Instructed

**System Prompt Logic**:
```
IF query_type == CONVERSATIONAL:
  "Respond naturally. Don't need document context."
  
IF query_type == DOCUMENT_BASED:
  "Use document context if provided."
  "If no context, say 'The documents don't contain this info, but...'"
  
ALWAYS:
  "Be helpful, honest, and professional."
  "Don't make up facts."
  "For technical questions, explain clearly."
```

---

## Folder Structure

### `/backend/`

- **`main.py`**: FastAPI app initialization, route setup.
- **`config.py`**: Configuration loading from environment variables.
- **`database.py`**: PostgreSQL connection and async session management.
- **`middleware/auth_middleware.py`**: JWT validation middleware.
- **`models/`**: SQLAlchemy ORM models.
  - `user.py`: User model (id, email, username, password_hash, created_at).
  - `chat.py`: Chat model (id, user_id, title, document_filename, document_indexed, created_at, updated_at).
  - `message.py`: Message model (id, chat_id, role, content, created_at).
- **`routers/`**: API route handlers.
  - `auth.py`: Signup, signin, profile endpoints.
  - `chats.py`: Create, list, rename, delete chat endpoints.
  - `messages.py`: Send message, list messages, delete message endpoints.
  - `upload.py`: File upload and document indexing endpoint.
- **`schemas/`**: Pydantic request/response models.
- **`services/`**: Business logic.
  - `auth_service.py`: JWT token generation, password hashing (bcrypt).
  - `llm.py`: LLM prompt construction and response generation.
  - `embedder.py`: Convert text to embeddings (BAAI/bge-m3).
  - `vector_store.py`: FAISS index management and similarity search.
  - `document_parser.py`: PDF, DOCX, XLSX, TXT parsing.
- **`alembic/`**: Database migration configuration.

### `/frontend/`

- **`src/main.jsx`**: React entry point.
- **`src/App.jsx`**: Route setup and main component.
- **`src/pages/`**: Page components.
  - `Chat.jsx`: Main chat interface.
  - `SignIn.jsx`: Login form.
  - `SignUp.jsx`: Registration form.
  - `Profile.jsx`: User profile dashboard.
  - `Settings.jsx`: Settings panel.
- **`src/components/`**: Reusable UI components.
  - `ChatWindow.jsx`: Message display and input area.
  - `Sidebar.jsx`: Chat list and navigation.
  - `MessageBubble.jsx`: Individual message rendering.
  - `UploadModal.jsx`: File upload interface.
  - `MarkdownRenderer.jsx`: Markdown to HTML converter.
  - `EmptyState.jsx`: Landing page when no chats.
- **`src/context/`**: React context for state management.
  - `AuthContext.jsx`: Authentication state and token management.
- **`src/api/`**: API client configuration.
  - `axios.js`: Axios instance with JWT interceptor.
- **`vite.config.js`**: Vite build configuration.
- **`tailwind.config.js`**: Tailwind CSS customization.
- **`index.html`**: HTML entry point.

### `/docker/`

- **`docker-compose.yml`**: Multi-container orchestration for deployment.
- Helper configurations and deployment scripts.

### `/docs/`

- **`PROJECT_OVERVIEW.md`**: This file (comprehensive documentation).
- **`ARCHITECTURE.md`**: Detailed system architecture (optional).
- **`API.md`**: API endpoint documentation (optional).
- **`DEPLOYMENT.md`**: Deployment guide (optional).

### `/scripts/`

- **`setup.sh`**: Install dependencies (Python venv, npm packages).
- **`run.sh`**: Start the application locally.
- **`build.sh`**: Build Docker images.
- **`deploy.sh`**: Deploy to production.

### Root Files

- **`docker-compose.yml`**: Production Docker Compose setup.
- **`Dockerfile`**: Container image definition.
- **`README.md`**: Quick start guide.
- **`.env.example`**: Template for environment variables.
- **`.gitignore`**: Git exclusion rules.
- **`requirements.txt`**: Python dependencies.
- **`LICENSE`**: MIT License.
- **`CONTRIBUTING.md`**: Contribution guidelines.
- **`SECURITY.md`**: Security policy.
- **`CODE_OF_CONDUCT.md`**: Community code of conduct.
- **`CHANGELOG.md`**: Version history and changes.

---

## Security

### JWT (JSON Web Tokens)

**Authentication Flow**:
1. User provides email + password.
2. Backend validates against PostgreSQL.
3. If valid, generates:
   - **Access Token**: Short-lived (60 minutes), used in API requests.
   - **Refresh Token**: Long-lived (7 days), used to refresh access token.
4. Both tokens signed with `SECRET_KEY` using HS256 algorithm.
5. Frontend stores tokens in localStorage.
6. Every API request includes: `Authorization: Bearer <access_token>`.
7. Middleware validates token signature and expiration.

**Token Payload** (access_token):
```json
{
  "sub": "user_id_uuid",
  "exp": 1688000000,
  "iat": 1687996400,
  "algorithm": "HS256"
}
```

### Password Hashing

**Method**: bcrypt with salt.

**Process**:
1. User enters password: "MySecurePassword123!"
2. Backend generates random salt (default rounds: 12).
3. Hash = bcrypt.hash(password, salt).
4. Only hash stored in database (not the password).
5. During login, entered password hashed and compared to stored hash.
6. If hashes match, authentication succeeds.

**Benefits**:
- Even if database is compromised, passwords remain secure.
- bcrypt slows down brute-force attacks (configurable rounds).
- Each password has unique salt.

### Environment Variables

**Sensitive Values**:
- `SECRET_KEY`: Used to sign JWT tokens (min 32 chars, random).
- `HF_TOKEN`: HuggingFace API key for LLM access.
- `DATABASE_URL`: PostgreSQL connection string.
- `POSTGRES_PASSWORD`: Database password.
- `REDIS_URL`: Redis connection (if used).

**Handling**:
- Never committed to version control.
- Stored in `.env` file (local) or secrets manager (production).
- Loaded via `python-dotenv` at startup.
- Used only server-side (never sent to frontend).

### Protected APIs

**All Chat/Message Endpoints**:
- Require valid JWT in `Authorization` header.
- Middleware checks token validity.
- User ID extracted from token.
- Chat ownership validated (user can only access their own chats).
- Messages only accessible if user owns associated chat.

**Example**:
```python
@router.post("/")
async def send_message(
    chat_id: UUID,
    payload: MessageCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),  # JWT validation here
) -> AskResponse:
    # current_user is authenticated, proceed with message logic
    chat = await get_owned_chat(chat_id, current_user, db)  # Ownership check
    # Send message
```

### Role Separation

**Current Implementation**:
- No role-based access control (RBAC).
- All authenticated users have same permissions.
- Each user isolated by user_id.

**Future Enhancement**:
- Admin role for system management.
- Workspace owner for team collaboration.
- Member roles for fine-grained access.

---

## Performance Optimizations

### Streaming Responses

**How It Works**:
- LLM generates tokens one at a time.
- Server streams tokens to client as they're generated.
- Frontend updates message UI in real-time.
- User sees response appearing character-by-character.

**Benefits**:
- **Lower Time-to-First-Token**: User sees response immediately.
- **Better UX**: Feels more interactive and responsive.
- **Lower Memory**: Tokens sent progressively, not buffered.
- **Cancellable**: User can stop generation mid-response.

**Implementation**:
```python
# Server-side streaming
def generate_answer_streaming(question, context):
    for token in llm_client.stream_tokens(prompt):
        yield f"data: {token}\n\n"  # Server-sent events format

# Frontend-side
const reader = response.body.getReader();
const decoder = new TextDecoder();
while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    updateMessageUI(chunk);  // Append token to message
}
```

### Caching

**Query Cache**:
- Frequently searched question embeddings cached.
- Reduces re-computation of embeddings.

**Embedding Cache**:
- Document chunks embeddings computed once and stored.
- Reused for all similarity searches.

**FAISS Index Persistence**:
- Indexes stored on disk and loaded at startup.
- No need to recompute all embeddings on restart.

**Database Query Optimization**:
- Chat history queries use indexed columns.
- Message queries ordered by creation date (indexed).

### Efficient Retrieval

**Top-K Retrieval**:
- Only retrieve K=5 most relevant chunks (default).
- Reduces context window size and LLM processing time.
- Trade-off: May miss relevant information if K is too small.

**Similarity Score Threshold**:
- Optional: Filter out chunks with low similarity scores.
- Prevents irrelevant context from degrading answer quality.

**Batch Embedding**:
- Multiple chunks embedded in single API call.
- Reduces number of round-trips to embedding service.

### Chunking Strategy

**Chunk Size**: 500 tokens (~2000 characters).
- Large enough to preserve context.
- Small enough for efficient retrieval and embedding.

**Overlap**: 50 tokens (20% of chunk size).
- Prevents loss of context at chunk boundaries.
- Ensures related information stays together.

**Semantic Splitting**:
- LangChain recursively splits on sentences, paragraphs.
- Maintains semantic coherence within chunks.

### Embedding Reuse

**Once Computed, Embeddings Are**:
- Stored in FAISS index.
- Loaded from disk on startup (no re-computation).
- Reused for all subsequent searches.
- Only new documents require new embeddings.

### Docker Optimization

**Image Layers**:
- Multi-stage Docker builds reduce image size.
- Dependencies cached in layers.
- Only code changes trigger layer rebuild.

**Container Orchestration**:
- Docker Compose manages service dependencies.
- Health checks ensure services are running.
- Automatic restart on failure.

**Volume Mounting**:
- Database data persists in Docker volume.
- FAISS indexes persist across container restarts.
- Logs accessible from host system.

---

## Current Limitations

1. **Knowledge Limited to Documents**: Cannot answer questions outside uploaded documents (unless conversational).
2. **No Web Search**: Cannot fetch real-time information from internet.
3. **No Image Understanding**: Cannot process or analyze images (text-based only).
4. **Chunk-Based Retrieval**: Complex multi-document questions may have incomplete context.
5. **Single Language per Chat**: Multilingual documents may have retrieval quality variations.
6. **No Voice Support**: Text-only interface (no voice input/output).
7. **No OCR**: Cannot extract text from image-based PDFs (scanned documents).
8. **Limited File Types**: Only PDF, DOCX, XLSX, TXT supported.
9. **No Real-Time Collaboration**: Chats are individual, not shared.
10. **Document Size Limits**: Very large documents (>100MB) may timeout.

---

## Future Improvements

### 🎤 Voice Support
- Speech-to-text (Whisper API) for voice questions.
- Text-to-speech for reading responses aloud.
- Voice chat interface similar to ChatGPT.

### 🖼️ Image Understanding
- Image upload support.
- Visual QA using multimodal LLMs.
- Extract text from images (OCR).
- Analyze charts, diagrams, tables in images.

### 📸 OCR (Optical Character Recognition)
- Process scanned PDF documents.
- Extract text from image-based PDFs.
- Support for handwritten documents.

### 🔄 Multi-Model Support
- Support for multiple LLMs (OpenAI, Anthropic, Cohere).
- User-selectable model per chat.
- Model-specific optimizations.

### 🤖 Agentic AI
- Tool calling: Let AI call APIs, search, compute.
- Multi-step reasoning for complex tasks.
- Autonomous document analysis.

### 💾 Conversation Memory
- Long-term memory of user preferences.
- Remember user context across sessions.
- Personalized responses based on history.

### 🌐 Web Search
- Real-time information retrieval from web.
- Hybrid RAG: Documents + web search.
- Citation of web sources.

### 🔧 Tool Calling
- Execute code (Python, SQL).
- Call external APIs.
- Perform calculations.

### 📊 Better Reranking
- ML-based reranker to improve retrieval quality.
- Context-aware chunk relevance scoring.
- Reduce noise in retrieved documents.

### 👥 Team Collaboration
- Share chats and documents with team.
- Collaborative annotations.
- Comments and discussions on documents.

### 📈 Analytics Dashboard
- Usage statistics and insights.
- Document popularity metrics.
- Query trend analysis.

---

## Conclusion

DocChat AI is a production-ready, fully-featured RAG application that bridges the gap between powerful LLMs and actual user knowledge. By combining semantic search, intelligent prompt engineering, and modern web technologies, it delivers accurate, grounded answers to document-based questions.

The architecture prioritizes **accuracy over creativity**, **privacy over convenience**, and **extensibility over feature bloat**. Every component is designed for production deployment, from Docker containerization to JWT authentication to FAISS vector search.

Whether used for enterprise document analysis, research assistance, customer support automation, or educational purposes, DocChat AI demonstrates how RAG patterns can unlock the full potential of LLMs while keeping them honest and grounded in reality.

### Key Takeaways

✅ **RAG Architecture**: Combines retrieval + generation for accurate answers.
✅ **Security**: JWT auth, password hashing, environment variables, protected APIs.
✅ **Scalability**: Async FastAPI, indexed database queries, efficient embeddings.
✅ **User Experience**: Streaming responses, markdown rendering, responsive UI.
✅ **Extensibility**: Clean separation of concerns, reusable components.
✅ **Production Ready**: Docker, error handling, logging, documentation.

**Next Steps**: Deploy to production, monitor performance, gather user feedback, implement future improvements.

---

*Last Updated: July 3, 2026 | Version: 1.0.0*
