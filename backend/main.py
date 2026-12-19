
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from sqlalchemy import text

from backend.database.connection import Base, engine
from backend.database import models

from backend.api import datasets , documents
from backend.api import rag
from backend.api import evaluation
from backend.api import experiments
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):

    Base.metadata.create_all(bind=engine)

    yield


app = FastAPI(
    title="RAGBench API",
    description="RAG Evaluation and Benchmarking Platform",
    version="1.0.0",
    lifespan=lifespan
)

# ==========================================
# CORS CONFIGURATION
# ==========================================

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Register dataset APIs

app.include_router(datasets.router)
app.include_router(documents.router)
app.include_router(rag.router)
app.include_router(evaluation.router)
app.include_router(experiments.router)

@app.get("/")
def home():

    return {
        "message": "Welcome to RAGBench API",
        "documentation": "/docs"
    }


@app.get("/health")
def health_check():

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )

    return {
        "status": "healthy",
        "database": "connected",
        "service": "RAGBench"
    }
