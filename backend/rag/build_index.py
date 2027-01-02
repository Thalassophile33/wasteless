import json
from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

KB = Path(__file__).parent / "knowledge_base"
OUT = Path(__file__).parent / "index"
sources = json.load(open(KB / "sources.json", encoding="utf-8"))

# 1. Load every document and record its title and link
docs = []
for f in KB.iterdir():
    if f.name == "sources.json":
        continue
    loader = PyPDFLoader(str(f)) if f.suffix == ".pdf" else TextLoader(str(f), encoding="utf-8")
    for d in loader.load():
        info = sources.get(f.name, {"title": f.name, "url": ""})
        d.metadata.update({"title": info["title"], "url": info["url"], "file": f.name})
        docs.append(d)

# 2. Split into chunks of about 800 characters that overlap by 120
splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=120)
chunks = splitter.split_documents(docs)
print(len(docs), "pages ->", len(chunks), "chunks")

# 3. Turn each chunk into numbers and save them
emb = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
FAISS.from_documents(chunks, emb).save_local(str(OUT))
print("index saved to", OUT)