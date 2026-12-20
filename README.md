[# RAGBench – RAG Evaluation and Benchmarking Platform

## Overview

RAGBench is a platform designed to evaluate and compare different Retrieval-Augmented Generation (RAG) strategies using standardized evaluation datasets and performance metrics.

## Current Features

- FastAPI-based REST API backend
- PostgreSQL database integration
- SQLAlchemy ORM
- Pydantic request and response validation
- Dataset CRUD operations
- Evaluation question management
- PDF and TXT document uploads
- File validation and UUID-based storage
- Swagger API documentation
- Database health monitoring

## Technology Stack

- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Pydantic
- Uvicorn

## Planned Features

- Document text extraction
- Fixed-size and semantic chunking
- Vector embeddings and ChromaDB
- Dense and hybrid retrieval
- Cross-encoder reranking
- RAG evaluation metrics
- Experiment benchmarking
- React performance dashboard
- Automated testing and CI/CD

## Run the Application

Create a virtual environment and install the dependencies from requirements.txt.

Create a PostgreSQL database named ragbench_db and configure the environment variables using .env.example.

Start the application:

`python -m uvicorn backend.main:app --reload`

Swagger documentation:

http://127.0.0.1:8000/docs

## Project Status

Under active development.](https://github.com/iambisenvansh/RAGBench)
