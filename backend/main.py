import os
import re
import math
import json
from collections import Counter

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

from sentence_transformers import SentenceTransformer
from langdetect import detect
from deep_translator import GoogleTranslator

import nltk
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)

from rag_extension import register_rag, rag_store

# ─────────────────────────────────────────────
# App
# ─────────────────────────────────────────────
app = FastAPI(title="BizzAI RAG Engine", version="4.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_FOLDER     = "uploads"
TRANSLATED_FOLDER = "translated"
STATIC_FOLDER     = "static"
for folder in [UPLOAD_FOLDER, TRANSLATED_FOLDER, STATIC_FOLDER]:
    os.makedirs(folder, exist_ok=True)

app.mount("/static", StaticFiles(directory="static"), name="static")

# ─────────────────────────────────────────────
# Model
# ─────────────────────────────────────────────
_MODEL_PATH = "./models/all-MiniLM-L6-v2"
if os.path.isdir(_MODEL_PATH):
    embedding_model = SentenceTransformer(_MODEL_PATH, local_files_only=True)
else:
    embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

# ─────────────────────────────────────────────
# Stopwords
# ─────────────────────────────────────────────
STOPWORDS_PATH = "./stopwords_english.txt"
def load_stopwords(path):
    if not os.path.exists(path):
        return set()
    with open(path, "r", encoding="utf-8") as f:
        return set(l.strip() for l in f)

english_stopwords = load_stopwords(STOPWORDS_PATH)

# ─────────────────────────────────────────────
# Schema
# ─────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    file_paths: List[str]

# ─────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────
def detect_language(text):
    try:    return detect(text)
    except: return "unknown"

def translate_to_english(text, lang):
    if lang in ("en", "unknown"):
        return text
    try:    return GoogleTranslator(source=lang, target="en").translate(text)
    except: return text

def preprocess_text(text):
    sentences = re.split(r"(?<=[.!?])\s+", text)
    out = []
    for s in sentences:
        s = re.sub(r"[^\w\s]", "", s)
        words = [w for w in s.split() if w.lower() not in english_stopwords]
        out.append(" ".join(words))
    return " ".join(out)

POS_WORDS = {
    "good","great","excellent","positive","success","profit","growth","improve",
    "strong","best","gain","increase","opportunity","achieve","effective","outstanding",
    "remarkable","superior","innovative","efficient","beneficial","advantage","promising",
}
NEG_WORDS = {
    "bad","loss","risk","problem","issue","negative","decline","fail","weak",
    "decrease","concern","threat","challenge","deficit","poor","difficult","critical",
    "serious","obstacle","barrier","failure","insufficient","inadequate","harmful",
}

def sentiment_scores(words):
    lower = [w.lower() for w in words]
    pos   = sum(1 for w in lower if w in POS_WORDS)
    neg   = sum(1 for w in lower if w in NEG_WORDS)
    total = max(pos + neg, 1)
    p = round(pos / total * 100)
    n = round(neg / total * 100)
    return {"positive": p, "negative": n, "neutral": max(0, 100 - p - n)}

def top_keywords(text, n=30):
    words = re.findall(r"\b[a-zA-Z]{4,}\b", text.lower())
    freq  = Counter(w for w in words if w not in english_stopwords)
    return [{"word": w, "count": c} for w, c in freq.most_common(n)]

def readability_flesch(text):
    sentences = re.split(r"[.!?]+", text)
    sentences = [s.strip() for s in sentences if s.strip()]
    words     = re.findall(r"\b\w+\b", text)
    if not sentences or not words:
        return 50
    def count_syllables(word):
        return max(1, len(re.findall(r"[aeiouy]+", word.lower())))
    syllables = sum(count_syllables(w) for w in words)
    asl  = len(words) / len(sentences)
    asw  = syllables / len(words)
    score = 206.835 - 1.015 * asl - 84.6 * asw
    return round(max(0, min(100, score)), 1)

def sentence_lengths(text):
    sentences = re.split(r"[.!?]+", text)
    return [len(s.split()) for s in sentences if s.strip()]

def word_length_distribution(text):
    words = re.findall(r"\b[a-zA-Z]+\b", text)
    dist  = Counter(len(w) for w in words)
    return {str(k): dist[k] for k in sorted(dist.keys())}

def pos_tag_distribution(text):
    words    = re.findall(r"\b[a-zA-Z]+\b", text.lower())
    verbs    = {"is","are","was","were","be","been","being","have","has","had",
                "do","does","did","will","would","could","should","may","might",
                "shall","can","need","dare","ought","used"}
    articles = {"a","an","the"}
    preps    = {"in","on","at","by","for","with","about","against","between",
                "into","through","during","before","after","above","below","to",
                "from","up","down","of","off","over","under"}
    conj     = {"and","but","or","nor","for","yet","so","although","because",
                "since","unless","until","while","whereas","though"}
    count_v  = sum(1 for w in words if w in verbs)
    count_a  = sum(1 for w in words if w in articles)
    count_p  = sum(1 for w in words if w in preps)
    count_c  = sum(1 for w in words if w in conj)
    count_n  = max(0, len(words) - count_v - count_a - count_p - count_c)
    return {"Nouns/Adj": count_n, "Verbs": count_v, "Prep": count_p, "Conj": count_c, "Articles": count_a}

def doc_similarity_matrix(embeddings, file_names):
    import numpy as np
    norms  = [float(np.linalg.norm(e)) or 1.0 for e in embeddings]
    matrix = []
    for i in range(len(file_names)):
        row = []
        for j in range(len(file_names)):
            sim = float(np.dot(embeddings[i], embeddings[j]) / (norms[i] * norms[j]))
            row.append(round(sim, 3))
        matrix.append(row)
    return matrix

def density_timeline(text):
    words  = text.split()
    chunks = [words[i:i+200] for i in range(0, len(words), 200)]
    return [len(c) for c in chunks]

# ─────────────────────────────────────────────
# ROUTE ① — UPLOAD
# ─────────────────────────────────────────────
@app.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    saved = []
    for file in files:
        path = os.path.join(UPLOAD_FOLDER, file.filename)
        with open(path, "wb") as f:
            f.write(await file.read())
        saved.append(file.filename)
    return JSONResponse({"file_paths": saved, "count": len(saved)})

# ─────────────────────────────────────────────
# ROUTE ② — ANALYZE
# ─────────────────────────────────────────────
@app.post("/analyze")
async def analyze_documents(request: AnalyzeRequest):
    import numpy as np

    file_names       = []
    raw_texts        = []
    lang_per_file    = {}
    translated_files = {}
    per_doc_stats    = []

    for fname in request.file_paths:
        fpath = os.path.join(UPLOAD_FOLDER, fname)
        if not (fname.endswith(".txt") and os.path.exists(fpath)):
            continue
        with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
            original = f.read()

        lang       = detect_language(original)
        translated = translate_to_english(original, lang)
        lang_per_file[fname] = lang

        if lang not in ("en", "unknown"):
            tf = fname.replace(".txt", "_translated.txt")
            with open(os.path.join(TRANSLATED_FOLDER, tf), "w", encoding="utf-8") as out:
                out.write(translated)
            translated_files[fname] = tf

        raw_texts.append(translated)
        file_names.append(fname)

        words     = re.findall(r"\b\w+\b", translated)
        sentences = [s for s in re.split(r"[.!?]+", translated) if s.strip()]
        unique_w  = set(w.lower() for w in words if w.isalpha())

        per_doc_stats.append({
            "filename":         fname,
            "language":         lang,
            "word_count":       len(words),
            "sentence_count":   len(sentences),
            "unique_words":     len(unique_w),
            "avg_sentence_len": round(len(words) / max(len(sentences), 1), 1),
            "char_count":       len(original),
            "readability":      readability_flesch(translated),
            "sentiment":        sentiment_scores(words),
            "top_keywords":     top_keywords(translated, 20),
            "word_lengths":     word_length_distribution(translated),
            "pos_dist":         pos_tag_distribution(translated),
            "density_timeline": density_timeline(translated),
            "sentence_lengths": sentence_lengths(translated)[:80],
        })

    if not file_names:
        raise HTTPException(400, "No valid .txt files found.")

    # Embed + ingest RAG
    preprocessed = [preprocess_text(t) for t in raw_texts]
    embeddings   = embedding_model.encode(preprocessed, show_progress_bar=False)
    labels        = np.zeros(len(file_names), dtype=int)
    cluster_names = {0: "documents"}
    kw_per_c      = {"documents": [k["word"] for k in top_keywords(" ".join(raw_texts), 10)]}

    rag_store.ingest(
        file_names=file_names, raw_texts=raw_texts, embeddings=embeddings,
        labels=labels, cluster_names=cluster_names,
        lang_per_file=lang_per_file, keywords_per_cluster=kw_per_c,
    )

    # Corpus-level
    all_text  = " ".join(raw_texts)
    all_words = re.findall(r"\b\w+\b", all_text)
    lang_dist = Counter(lang_per_file.values())

    # Similarity matrix
    sim_matrix = doc_similarity_matrix(embeddings, file_names) if len(file_names) > 1 else [[1.0]]

    # Sentence length histogram (corpus)
    all_sl   = []
    for ds in per_doc_stats:
        all_sl.extend(ds["sentence_lengths"])
    sl_hist  = Counter(min(l, 50) for l in all_sl)
    sl_hist  = [{"length": k, "count": sl_hist[k]} for k in sorted(sl_hist.keys())]

    # Aggregated POS
    agg_pos = Counter()
    for ds in per_doc_stats:
        for tag, cnt in ds["pos_dist"].items():
            agg_pos[tag] += cnt

    return JSONResponse({
        "file_names":         file_names,
        "translated_files":   translated_files,
        "language_dist":      dict(lang_dist),
        "rag_ready":          True,
        "rag_chunks_indexed": len(rag_store.chunks),
        "per_doc":            per_doc_stats,
        "corpus_keywords":    top_keywords(all_text, 40),
        "corpus_sentiment":   sentiment_scores(all_words),
        "similarity_matrix":  sim_matrix,
        "vocab_richness":     [{"filename": d["filename"], "richness": round(d["unique_words"]/max(d["word_count"],1)*100,1)} for d in per_doc_stats],
        "readability_dist":   [{"filename": d["filename"], "score": d["readability"]} for d in per_doc_stats],
        "word_count_dist":    [{"filename": d["filename"], "count": d["word_count"]} for d in per_doc_stats],
        "sent_len_histogram": sl_hist,
        "pos_dist_corpus":    dict(agg_pos),
    })

# ─────────────────────────────────────────────
# ROUTES — Serve files
# ─────────────────────────────────────────────
@app.get("/files/{filename}")
async def serve_file(filename: str):
    path = os.path.join(UPLOAD_FOLDER, filename)
    if os.path.exists(path):
        return FileResponse(path)
    raise HTTPException(404, "File not found")

@app.get("/translated/{filename}")
async def serve_translated(filename: str):
    path = os.path.join(TRANSLATED_FOLDER, filename)
    if os.path.exists(path):
        return FileResponse(path)
    raise HTTPException(404, "Translated file not found")

@app.get("/")
async def health():
    return {"status": "online", "version": "4.0.0",
            "rag_ready": rag_store.is_ready, "chunks_indexed": len(rag_store.chunks)}

register_rag(app)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)