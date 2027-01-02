import os, json, re
from pathlib import Path
from dotenv import load_dotenv
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_groq import ChatGroq

def strip_marks(text: str) -> str:
    """Remove markdown marks such as ** so the website shows plain text."""
    return re.sub(r"\*\*|__|`", "", text).strip()

def clean_snippet(text: str, n: int = 220) -> str:
    """One tidy line per source, with no stray line breaks from the PDFs."""
    t = re.sub(r"\s+", " ", text).strip()
    return t[:n] + ("..." if len(t) > n else "")
try:  # Person A's tool; not added yet
    from app.stats_tool import run_stat, tool_descriptions
except ImportError:
    run_stat = tool_descriptions = None

load_dotenv()
INDEX = Path(__file__).parent / "index"
_db = _llm = None

def get_db():  # load the index once
    global _db
    if _db is None:
        emb = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
        _db = FAISS.load_local(str(INDEX), emb, allow_dangerous_deserialization=True)
    return _db

def get_llm():  # the key and model name come from .env
    global _llm
    if _llm is None:
        _llm = ChatGroq(model=os.getenv("LLM_MODEL"), api_key=os.getenv("LLM_API_KEY"), temperature=0)
    return _llm

MAX_DISTANCE = 1.2  # lower score = closer match

def classify(question: str) -> str:  # 'docs', 'stats' or 'both'
    q = question.lower()
    stats_words = ["how much", "total", "average", "highest", "lowest", "top", "most",
                   "how many", "which category", "which day"]
    doc_words = ["store", "storage", "safe", "reduce", "tips", "portion", "leftover", "how should", "why"]
    wants_stats = any(w in q for w in stats_words)
    wants_docs = any(w in q for w in doc_words)
    if wants_stats and wants_docs: return "both"
    if wants_stats: return "stats"
    return "docs"

def pick_tool(question: str) -> dict:
    prompt = ("Choose ONE tool for the question.\nTools:\n" + tool_descriptions() +
              '\nReply ONLY with JSON like {"tool": "top_categories", "args": {"n": 3}} '
              'or {"tool": "none"}.\nQuestion: ' + question)
    raw = get_llm().invoke(prompt).content.strip().strip("`")
    raw = raw[4:] if raw.startswith("json") else raw
    try:
        return json.loads(raw)
    except Exception:
        return {"tool": "none"}

def ask(question: str) -> dict:
    route = classify(question)
    used, context, sources, stats = [], "", [], None
    if route in ("docs", "both"):
        hits = get_db().similarity_search_with_score(question, k=4)
        good = [(d, s) for d, s in hits if s <= MAX_DISTANCE]
        if good:
            used.append("docs")
            context = "\n\n".join(f"[{i+1}] {d.page_content}" for i, (d, s) in enumerate(good))
            sources = [{"title": d.metadata.get("title"), "url": d.metadata.get("url"),
                        "snippet": clean_snippet(d.page_content)} for d, s in good]
    if route in ("stats", "both") and run_stat:
        choice = pick_tool(question)
        if choice.get("tool") not in (None, "none"):
            stats = {"tool": choice["tool"], "result": run_stat(choice["tool"], choice.get("args"))}
            used.append("stats")
    if not context and not stats:
        return {"answer": "I could not find enough evidence in my documents or data to answer that.",
                "sources": [], "used": [], "sufficient_evidence": False}
    prompt = ("You are a food-service waste assistant. Follow these rules strictly:\n"
              "1. Use ONLY the CONTEXT and STATS below. If they are not enough, say so.\n"
              "2. Every number must come from the CONTEXT or STATS. Never invent or estimate numbers.\n"
              "3. Refer to documents as [1], [2]. This is guidance, not a food-safety certification.\n"
              "4. Waste amounts are in kilograms: write 'kg', never 'units'.\n"
              "5. Write [1], [2] only when you use the CONTEXT. Never add a citation for STATS.\n"
              "6. Write plain text: no markdown, no ** marks, no headings.\n"
              f"CONTEXT:\n{context or 'none'}\n\n"
              f"STATS:\n{json.dumps(stats) if stats else 'none'}\n\n"
              f"QUESTION: {question}\nANSWER:")
    answer = get_llm().invoke(prompt).content
    answer = re.sub(r"\[(\d+)[^\]]*\]", r"[\1]", answer)
    return {"answer":strip_marks(answer), "sources": sources, "used": used, "sufficient_evidence": True}