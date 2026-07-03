# Conversational Query Routing Implementation

## Overview

This document explains the implementation of intelligent query classification and conversational handling in DocChat AI.

## Problem Solved

Previously, the chatbot would respond "This is outside my knowledge base" to greetings and casual conversation like:
- "Hello"
- "Hi"
- "How are you?"
- "Thanks"
- "What can you do?"

This created a poor user experience. The solution implements intelligent query routing that distinguishes between:
1. **Conversational queries**: Greetings, small talk, identity/capability questions
2. **Document-based queries**: Questions requiring information from uploaded documents

## Architecture

```
User Message
    ↓
Query Classifier (NEW)
    ├─→ Conversational? (Greeting, Small Talk, Identity Q, etc.)
    │   └─→ Use CONVERSATIONAL_SYSTEM_PROMPT
    │       └─→ LLM responds naturally (no RAG)
    │
    └─→ Document-Based? (All others)
        ├─→ Retrieve document context (RAG pipeline)
        │   └─→ Use DOCUMENT_BASED_SYSTEM_PROMPT
        │       └─→ LLM grounds response in documents
        │
        └─→ No context found?
            └─→ Tell user documents don't contain info
                (but still allow general knowledge)
```

## Files Modified

### 1. `/backend/app/services/query_classifier.py` (NEW)

**Purpose**: Classify user queries as conversational or document-based.

**Key Functions**:
- `classify_query(question: str) -> QueryType`: Main classifier
- Returns `QueryType.CONVERSATIONAL` or `QueryType.DOCUMENT_BASED`

**Classification Keywords**:
- **Greetings**: "hello", "hi", "hey", "good morning", etc.
- **Farewells**: "bye", "goodbye", "good night", etc.
- **Gratitude**: "thanks", "thank you", "appreciate", etc.
- **Small Talk**: "how are you", "how's it going", etc.
- **Identity Questions**: "who are you", "what are you", etc.
- **Capability Questions**: "what can you do", "what are your features", etc.
- **Casual Conversation**: "nice to meet", "interesting", "awesome", etc.

**Example Usage**:
```python
from app.services.query_classifier import classify_query, QueryType

query = "Hi, how are you?"
query_type = classify_query(query)
# Result: QueryType.CONVERSATIONAL

query = "What does the document say about pricing?"
query_type = classify_query(query)
# Result: QueryType.DOCUMENT_BASED
```

### 2. `/backend/app/services/llm.py` (UPDATED)

**Changes**:

1. **Added new system prompts**:
   - `CONVERSATIONAL_SYSTEM_PROMPT`: For greetings, small talk, identity questions
     - Instructs LLM to be friendly and explain capabilities
     - Mentions ability to analyze documents
     - No document context needed
   
   - `DOCUMENT_BASED_SYSTEM_PROMPT`: For knowledge-based questions
     - Instructs LLM to ground answers in document context
     - Tells LLM to say when documents don't contain info
     - Allows general knowledge as supplement
   
   - `SYSTEM_PROMPT`: Fallback prompt combining both behaviors

2. **Updated `generate_answer()` function signature**:
   ```python
   def generate_answer(
       question: str,
       context_chunks: list[str] | None = None,  # Now optional!
       conversation_history: list[dict[str, str]] | None = None,
       query_type: str = "document_based",  # NEW parameter
   ) -> str:
   ```

3. **Smart context handling**:
   - If `query_type == "conversational"`: Skip document context
   - If `query_type == "document_based"`: Include document context if available
   - If no context found: Tell user, but allow LLM to provide general knowledge

### 3. `/backend/app/routers/messages.py` (UPDATED)

**Changes**:

1. **Import new classifier**:
   ```python
   from app.services.query_classifier import classify_query, QueryType
   ```

2. **Updated `_send_message()` function**:
   - Classifies query: `query_type = classify_query(question)`
   - For conversational queries: Skip RAG (no embedding/search)
   - For document-based queries: Perform RAG as normal
   - Pass `query_type` to `generate_answer()`

**Old Flow**:
```
User Question
    ↓
Always embed query
    ↓
Always search documents
    ↓
If no chunks: "This is outside my knowledge base"
If chunks: Generate answer
```

**New Flow**:
```
User Question
    ↓
Classify query type
    ├─→ Conversational: Skip RAG entirely
    │   └─→ Generate response with conversational prompt
    │
    └─→ Document-Based: Perform RAG
        ├─→ Embed query
        ├─→ Search documents
        ├─→ If found: Use context
        └─→ If not found: Allow general knowledge with disclaimer
```

## Behavior Examples

### Example 1: Greeting

**User Input**: "Hello, how are you?"

**Process**:
1. Classifier detects greeting keywords
2. Query type: CONVERSATIONAL
3. Skip document retrieval
4. Use CONVERSATIONAL_SYSTEM_PROMPT
5. LLM generates: "Hello! I'm doing well, thank you for asking. I'm DocChat AI, your document assistant. How can I help you today?"

### Example 2: Identity Question

**User Input**: "Who are you?"

**Process**:
1. Classifier detects identity question
2. Query type: CONVERSATIONAL
3. Skip document retrieval
4. Use CONVERSATIONAL_SYSTEM_PROMPT
5. LLM generates: "I'm DocChat AI, an AI assistant designed to help you understand and analyze documents you upload. I can answer questions about PDFs, Word documents, Excel files, and text files. What would you like to know?"

### Example 3: Document Question with Context

**User Input**: "What is the main topic?"

**Process**:
1. Classifier doesn't find conversational keywords
2. Query type: DOCUMENT_BASED
3. Embed question → search FAISS index
4. Retrieve top-5 chunks from document
5. Use DOCUMENT_BASED_SYSTEM_PROMPT with context
6. LLM generates: "Based on the document, the main topic is... [grounded in retrieved chunks]"

### Example 4: Document Question without Context

**User Input**: "What is quantum physics?"

**Process**:
1. Classifier doesn't find conversational keywords
2. Query type: DOCUMENT_BASED
3. Embed question → search FAISS index
4. No relevant chunks found (documents don't mention quantum physics)
5. Use DOCUMENT_BASED_SYSTEM_PROMPT without context
6. LLM generates: "The uploaded documents don't contain information about quantum physics. However, I can tell you that quantum physics is... [provides general knowledge with disclaimer]"

### Example 5: Gratitude

**User Input**: "Thanks a lot!"

**Process**:
1. Classifier detects gratitude keywords
2. Query type: CONVERSATIONAL
3. Skip document retrieval
4. Use CONVERSATIONAL_SYSTEM_PROMPT
5. LLM generates: "You're welcome! Happy to help. Is there anything else you'd like to know about your documents?"

## Benefits

✅ **Better UX**: No more "outside my knowledge base" for greetings
✅ **Natural Conversations**: Bot responds like ChatGPT for small talk
✅ **Accurate RAG**: Still grounds document answers in actual content
✅ **Reduced Hallucinations**: Conversational queries don't fake document sourcing
✅ **Efficient**: Skips expensive embeddings for non-document queries
✅ **Extensible**: Easy to add new conversational patterns or adjust routing

## Backward Compatibility

✅ **Fully backward compatible**: All existing API contracts unchanged
✅ **No database migrations needed**: No schema changes
✅ **No frontend changes required**: Works with current UI
✅ **Existing chats unaffected**: No action needed from users

## Testing Conversational Responses

Try these test queries to verify the implementation:

### Greetings
- "Hello"
- "Hi there"
- "Good morning"
- "Hey!"

### Questions About the Assistant
- "Who are you?"
- "What are you?"
- "What can you do?"
- "Tell me about yourself"

### Gratitude & Farewells
- "Thanks!"
- "Thank you very much"
- "Goodbye"
- "See you later"

### Small Talk
- "How are you?"
- "How's it going?"
- "Nice to meet you"

### Document Questions (should still use RAG)
- "Summarize the document"
- "What does it say about pricing?"
- "Give me the key points"

## Future Enhancements

1. **Learning-based Classification**: Use fine-tuned model for intent detection
2. **Context-Aware Routing**: Consider conversation history for better classification
3. **Multi-turn Context**: Remember previous questions in same conversation
4. **Query Expansion**: Understand variations of same question type
5. **Confidence Scoring**: Return classification confidence for edge cases

## Monitoring & Logging

Query classification is logged at DEBUG level:
```
Classified as greeting: Hello there
Classified as document-based: What is the main topic?
Classified as small talk: How are you doing?
```

Enable debug logging to monitor classification decisions:
```python
import logging
logging.getLogger("app.services.query_classifier").setLevel(logging.DEBUG)
```

---

**Implementation Date**: July 3, 2026
**Version**: 1.0.0
**Status**: Production Ready
