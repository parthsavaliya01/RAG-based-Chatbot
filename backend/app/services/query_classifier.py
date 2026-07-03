"""Query classification service for determining message type."""
import logging
from enum import Enum


logger = logging.getLogger(__name__)


class QueryType(Enum):
    """Types of user queries."""
    CONVERSATIONAL = "conversational"
    DOCUMENT_BASED = "document_based"


# Keywords and patterns for query classification
GREETINGS = {
    "hello", "hi", "hey", "greetings", "hiya", "howdy",
    "good morning", "good afternoon", "good evening", "good day",
    "g'day", "yo", "what's up", "sup"
}

FAREWELLS = {
    "bye", "goodbye", "see you", "farewell", "until next time",
    "talk to you later", "ttyl", "cya", "catch you",
    "good night", "goodnight", "sleep well", "rest well",
    "see you later", "see you soon", "ttfn"
}

GRATITUDE = {
    "thanks", "thank you", "thankyou", "appreciate",
    "grateful", "cheers", "ta", "much appreciated",
    "thanks a lot", "thank you very much", "thank you so much",
    "many thanks", "thx", "thnx", "ty"
}

SMALL_TALK = {
    "how are you", "how you doing", "how are you doing",
    "how's it going", "how's things", "what's up",
    "how's life", "how you been", "any news",
    "how's the weather", "what have you been up to"
}

IDENTITY_QUESTIONS = {
    "who are you", "what are you", "who am i talking to",
    "what's your name", "what should i call you",
    "tell me about yourself", "who is this",
    "what are you called", "your name", "introduce yourself"
}

CAPABILITY_QUESTIONS = {
    "what can you do", "what are you capable of",
    "what can you help with", "what are your capabilities",
    "how can you help", "what do you do", "what's your function",
    "what are your features", "what can i ask you",
    "tell me what you can do", "show me what you can do"
}

CASUAL_CONVERSATION = {
    "nice to meet you", "nice meeting you", "pleasure to meet",
    "good to talk to you", "you seem nice", "i like talking",
    "interesting", "cool", "awesome", "amazing", "lovely",
    "sounds good", "that's nice", "how wonderful"
}


def classify_query(question: str) -> QueryType:
    """
    Classify a user query as conversational or document-based.
    
    Conversational queries:
    - Greetings ("Hello", "Hi")
    - Farewells ("Bye", "Goodbye")
    - Gratitude ("Thanks", "Thank you")
    - Small talk ("How are you?")
    - Identity questions ("Who are you?", "What are you?")
    - Capability questions ("What can you do?")
    - General casual conversation
    
    Document-based queries:
    - Everything else requiring document knowledge
    
    Args:
        question: User's input message
        
    Returns:
        QueryType.CONVERSATIONAL or QueryType.DOCUMENT_BASED
    """
    question_lower = question.lower().strip()
    
    # Remove common punctuation for cleaner matching
    cleaned = question_lower.replace("?", "").replace("!", "").strip()
    
    # Check for exact or near-match keywords
    if any(kw in cleaned for kw in GREETINGS):
        logger.debug(f"Classified as greeting: {question[:50]}")
        return QueryType.CONVERSATIONAL
    
    if any(kw in cleaned for kw in FAREWELLS):
        logger.debug(f"Classified as farewell: {question[:50]}")
        return QueryType.CONVERSATIONAL
    
    if any(kw in cleaned for kw in GRATITUDE):
        logger.debug(f"Classified as gratitude: {question[:50]}")
        return QueryType.CONVERSATIONAL
    
    if any(kw in cleaned for kw in SMALL_TALK):
        logger.debug(f"Classified as small talk: {question[:50]}")
        return QueryType.CONVERSATIONAL
    
    if any(kw in cleaned for kw in IDENTITY_QUESTIONS):
        logger.debug(f"Classified as identity question: {question[:50]}")
        return QueryType.CONVERSATIONAL
    
    if any(kw in cleaned for kw in CAPABILITY_QUESTIONS):
        logger.debug(f"Classified as capability question: {question[:50]}")
        return QueryType.CONVERSATIONAL
    
    if any(kw in cleaned for kw in CASUAL_CONVERSATION):
        logger.debug(f"Classified as casual conversation: {question[:50]}")
        return QueryType.CONVERSATIONAL
    
    # Default to document-based for all other queries
    logger.debug(f"Classified as document-based: {question[:50]}")
    return QueryType.DOCUMENT_BASED
