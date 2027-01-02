from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from rag.assistant import ask

router = APIRouter()

class ChatRequest(BaseModel):
    question: str

@router.post("/chat")
def chat(req: ChatRequest):
    q = req.question.strip()
    if not q or len(q) > 500:
        raise HTTPException(status_code=422, detail="Question must be 1-500 characters.")
    try:
        return ask(q)
    except Exception:
        raise HTTPException(status_code=503, detail="Assistant is temporarily unavailable.")