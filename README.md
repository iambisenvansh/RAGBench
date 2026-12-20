# 🚀 RAGBench — RAG Evaluation & Benchmarking Platform

RAGBench is a full-stack AI engineering platform designed to evaluate, benchmark, compare, and optimize Retrieval-Augmented Generation (RAG) pipelines.

Unlike traditional document-based chatbots, RAGBench focuses on measuring retrieval effectiveness, answer quality, response latency, and the performance of different RAG configurations through systematic experimentation.

---

## 🎯 Project Objectives

- Evaluate the effectiveness of different RAG pipelines.
- Compare multiple document retrieval strategies.
- Analyze the impact of chunk size, chunk overlap, and Top-K retrieval.
- Measure answer quality using multiple evaluation metrics.
- Identify trade-offs between accuracy and response latency.
- Provide an interactive dashboard for AI experimentation.
- Enable reproducible RAG benchmarking.

---

## ✨ Key Features

### 📄 Document Management

- PDF document upload and processing.
- Automated text extraction using PyMuPDF.
- Configurable document chunking.
- Semantic embedding generation.
- Persistent vector storage using ChromaDB.
- Independent vector collections for different chunking configurations.

### 🔍 Advanced Retrieval Strategies

RAGBench supports four retrieval strategies:

| Strategy | Description |
|----------|-------------|
| Dense Retrieval | Semantic search using cosine similarity |
| Sparse Retrieval | Keyword-based retrieval using BM25 |
| Hybrid Retrieval | Combines dense and sparse retrieval using Reciprocal Rank Fusion |
| Hybrid + Reranking | Refines hybrid retrieval results using a Cross-Encoder model |

### 🤖 RAG Playground

- Interactive document-based question answering.
- Local LLM integration using Ollama.
- Configurable retrieval strategies.
- Adjustable chunk size, overlap, and Top-K.
- Retrieved source inspection.
- Retrieval and generation latency tracking.
- Context-grounded answer generation.

### 🧪 Experiment Management

- Create custom evaluation datasets.
- Define questions and ground-truth answers.
- Configure relevant chunk annotations.
- Execute benchmarking experiments.
- Store experiment configurations and results.
- Track experiment execution status.
- Compare historical experiments.

### 📊 Evaluation Metrics

RAGBench implements eight evaluation metrics:

| Metric | Purpose |
|--------|---------|
| Exact Match | Measures exact answer correctness |
| F1 Score | Measures token-level overlap |
| Semantic Similarity | Measures semantic agreement between answers |
| Answer Containment | Checks whether the expected answer is present |
| Numeric Match | Evaluates numerical answer correctness |
| Precision@K | Measures relevance of retrieved chunks |
| Recall@K | Measures coverage of relevant chunks |
| MRR | Measures the ranking of the first relevant result |

The platform also tracks:

- Retrieval latency
- Generation latency
- Evaluation latency
- Total pipeline response time

### 📈 Analytics and Visualization

- Interactive analytics dashboard.
- Experiment performance comparison.
- Evaluation metric visualization.
- Latency comparison charts.
- Dataset and retrieval strategy filters.
- Question-level performance analysis.
- Historical experiment tracking.

### 📥 Report Export

- Experiment-level CSV reports.
- Question-level CSV reports.
- Complete JSON reports.

### ⚙️ Settings and System Monitoring

- Configurable default benchmarking parameters.
- Persistent browser preferences.
- Backend connectivity verification.
- Real-time health checks on request.
- PostgreSQL connectivity monitoring.
- Ollama service monitoring.
- LLM availability verification.
- ChromaDB health monitoring.
- Centralized backend logging.
- Centralized frontend and backend error handling.

---

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React

### Backend

- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Uvicorn

### Artificial Intelligence and Machine Learning

- Retrieval-Augmented Generation (RAG)
- Sentence Transformers
- all-MiniLM-L6-v2
- Ollama
- Llama 3.2 — 3B
- BM25
- Reciprocal Rank Fusion (RRF)
- Cross-Encoder Reranking
- PyTorch

### Databases

- PostgreSQL
- ChromaDB

### Development Tools

- Git
- GitHub
- Visual Studio Code
- Swagger UI
- ESLint

---

## 🏗️ System Architecture

```mermaid
flowchart TD

    A[User] --> B[React Frontend]

    B --> C[FastAPI Backend]

    C --> D[Document Management]
    C --> E[RAG Pipeline]
    C --> F[Experiment Management]
    C --> G[System Health Monitoring]

    D --> H[PDF Text Extraction]
    H --> I[Configurable Chunking]
    I --> J[Embedding Generation]
    J --> K[(ChromaDB)]

    E --> L[Retrieval Engine]

    L --> M[Dense Retrieval]
    L --> N[BM25 Retrieval]
    L --> O[Hybrid Retrieval]
    L --> P[Hybrid with Reranking]

    K --> L

    M --> Q[Retrieved Context]
    N --> Q
    O --> Q
    P --> Q

    Q --> R[Ollama - Llama 3.2]
    R --> S[Generated Answer]

    F --> E
    F --> T[Evaluation Engine]
    S --> T

    T --> U[(PostgreSQL)]

    U --> V[Analytics and Comparison]
    V --> B

    G --> K
    G --> U
    G --> R
```

---

## 🔄 RAG Pipeline Workflow

```mermaid
flowchart LR

    A[PDF Upload] --> B[Text Extraction]
    B --> C[Text Chunking]
    C --> D[Embedding Generation]
    D --> E[Vector Storage]

    F[User Question] --> G[Retrieval Engine]
    E --> G

    G --> H[Relevant Context]
    H --> I[LLM Generation]
    I --> J[Generated Answer]
    J --> K[Evaluation Metrics]
    K --> L[Benchmark Results]
```

### Workflow Explanation

1. The user uploads a PDF document.
2. Text is extracted from the document.
3. The extracted text is divided into configurable chunks.
4. Sentence Transformers generate semantic embeddings.
5. Embeddings are stored in ChromaDB.
6. The user submits a natural language question.
7. The selected retrieval strategy retrieves relevant chunks.
8. Retrieved context is passed to the LLM.
9. The LLM generates a context-grounded answer.
10. The evaluation engine measures answer and retrieval quality.
11. Experiment results are stored in PostgreSQL.
12. Results are visualized through the analytics dashboard.

---

## 📊 Benchmarking Results

### Retrieval Strategy Comparison

Initial testing was performed using a sample document, with the following configuration:

- Chunk Size: 500 characters
- Chunk Overlap: 100 characters
- Top-K: 3
- LLM: llama3.2:3b

| Retrieval Strategy | Retrieval Time | Generation Time | Total Response Time |
|--------------------|---------------:|----------------:|--------------------:|
| Cosine Similarity | 0.200s | 17.102s | 17.303s |
| BM25 | 0.124s | 5.708s | 5.833s |
| Hybrid Retrieval | 0.040s | 4.165s | 4.206s |
| Hybrid + Reranking | 3.530s | 6.794s | 10.325s |

All four retrieval strategies successfully generated the correct answer for the sample test question.

Hybrid retrieval achieved the lowest total response time in this particular test.

These results are from a limited local benchmark. Model warm-up, hardware resources, document complexity, and execution order can influence response times.

---

## 📐 Configurable Chunking Results

Testing was performed on a sample document containing 3,058 characters.

| Chunk Size | Overlap | Generated Chunks | Stored Chunks | Processing Time |
|-----------:|--------:|-----------------:|--------------:|----------------:|
| 250 | 50 | 16 | 16 | 0.559s |
| 500 | 100 | 8 | 8 | 0.489s |
| 1000 | 200 | 4 | 4 | 0.233s |

All three configurations were successfully indexed and retrieved independently.

The default configuration is:

- Chunk Size: 500
- Chunk Overlap: 100
- Top-K: 3
- Retrieval Strategy: Cosine Similarity

---

## 🧠 Evaluation Metric Testing

The evaluation engine successfully passed all eight implemented test cases.

| Test Category | Status |
|---------------|--------|
| Correct numerical answer | Passed |
| Correct graduation year | Passed |
| Percentage matching | Passed |
| Numerical equivalence | Passed |
| Incorrect numerical answer detection | Passed |
| Non-numeric answer handling | Passed |
| Partial numerical match rejection | Passed |
| Missing percentage symbol detection | Passed |

**Evaluation test results: 8/8 passed.**

---

## 📁 Project Structure

```text
RAGBench/
│
├── backend/
│   ├── api/
│   │   ├── documents.py
│   │   ├── datasets.py
│   │   ├── rag.py
│   │   ├── evaluation.py
│   │   └── experiments.py
│   │
│   ├── database/
│   │   ├── connection.py
│   │   ├── models.py
│   │   └── schemas.py
│   │
│   ├── services/
│   │   ├── embedding_service.py
│   │   ├── llm_service.py
│   │   ├── rag_service.py
│   │   ├── text_chunker.py
│   │   ├── vector_store.py
│   │   ├── retrieval_service.py
│   │   ├── sparse_retriever.py
│   │   ├── hybrid_retriever.py
│   │   ├── reranker_service.py
│   │   ├── evaluation_service.py
│   │   ├── benchmark_service.py
│   │   ├── experiment_service.py
│   │   └── health_service.py
│   │
│   ├── utils/
│   │   ├── logger.py
│   │   └── exception_handlers.py
│   │
│   ├── config.py
│   └── main.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── Overview.jsx
│   │   │   ├── Documents.jsx
│   │   │   ├── Datasets.jsx
│   │   │   ├── Playground.jsx
│   │   │   ├── Experiments.jsx
│   │   │   ├── Compare.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Settings.jsx
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   │
│   ├── package.json
│   └── .env.example
│
├── data/
│   ├── documents/
│   ├── chroma_db/
│   └── evaluation/
│
├── logs/
├── test_chunking.py
├── test_evaluation_metrics.py
├── test_retrieval_strategies.py
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure the following software is installed:

- Python
- Node.js and npm
- PostgreSQL
- Ollama
- Git

---

### 1. Clone the Repository

```bash
git clone https://github.com/iambisenvansh/RAGBench.git

cd RAGBench
```

### 2. Create a Python Virtual Environment

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

On Linux or macOS:

```bash
source venv/bin/activate
```

### 3. Install Backend Dependencies

If requirements.txt is available:

```bash
pip install -r requirements.txt
```

Otherwise, install the core dependencies:

```bash
pip install fastapi uvicorn sqlalchemy psycopg2-binary
pip install python-dotenv python-multipart pydantic
pip install pymupdf sentence-transformers chromadb
pip install ollama rank-bm25
```

### 4. Configure PostgreSQL

Create a PostgreSQL database:

```sql
CREATE DATABASE ragbench_db;
```

### 5. Configure Backend Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ragbench_db
DB_USER=postgres
DB_PASSWORD=your_password

OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b

EMBEDDING_MODEL=all-MiniLM-L6-v2

RERANKER_MODEL=cross-encoder/ms-marco-MiniLM-L-6-v2

CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Update the database port and credentials according to your local PostgreSQL configuration.

Never commit your actual `.env` file to GitHub.

### 6. Download the LLM

Install Ollama from:

https://ollama.com/

Download the required model:

```bash
ollama pull llama3.2:3b
```

Verify the installation:

```bash
ollama list
```

Start Ollama if it is not already running:

```bash
ollama serve
```

### 7. Start the Backend

From the project root:

```bash
uvicorn backend.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

Swagger API documentation:

http://127.0.0.1:8000/docs

### 8. Configure the Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### 9. Start the Frontend

```bash
npm run dev
```

Open the application:

http://localhost:5173

---

## 🔌 API Endpoints

### Document Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/documents` | Retrieve documents |
| POST | `/rag/process/{document_id}` | Process and index a document |

### Dataset Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/datasets` | Retrieve datasets |
| POST | `/api/datasets` | Create a dataset |
| GET | `/api/datasets/{dataset_id}/questions` | Retrieve dataset questions |
| POST | `/api/datasets/{dataset_id}/questions` | Add a question |

### RAG Pipeline

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/rag/search` | Retrieve relevant chunks |
| POST | `/rag/ask` | Generate a context-grounded answer |

### Experiment Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/experiments/run` | Execute an experiment |
| GET | `/experiments` | Retrieve experiment history |
| GET | `/experiments/{experiment_id}` | Retrieve experiment details |
| POST | `/experiments/compare` | Compare experiments |

### System Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Basic backend and database health |
| GET | `/health/system` | Complete system health |
| GET | `/health/ready` | Application readiness status |

Complete API documentation is available through Swagger UI.

---

## 🖥️ Application Modules

| Module | Description |
|--------|-------------|
| Overview | Platform statistics and recent experiments |
| Documents | Document upload, processing, and indexing |
| Datasets | Evaluation dataset and question management |
| Playground | Interactive RAG question answering |
| Experiments | Configurable benchmarking experiments |
| Compare | Side-by-side experiment comparison |
| Analytics | Performance visualization and report exports |
| Settings | Benchmark preferences and system monitoring |

---

## 🧪 Testing

### Backend Dependency Verification

```bash
python -m pip check
```

### Backend Syntax Verification

```bash
python -m compileall -q backend
```

### Evaluation Metric Tests

```bash
python test_evaluation_metrics.py
```

### Retrieval Strategy Tests

```bash
python test_retrieval_strategies.py
```

### Configurable Chunking Tests

```bash
python test_chunking.py
```

The retrieval and chunking test scripts require the corresponding sample document and local database records to be available.

### Frontend Verification

```bash
cd frontend

npm run lint

npm run build
```

---

## ⚡ Performance Optimization

The platform incorporates several performance optimization techniques:

- Configurable document chunking.
- Persistent vector indexing.
- Normalized semantic embeddings.
- Hybrid retrieval using Reciprocal Rank Fusion.
- Cross-Encoder reranking.
- Lazy loading of the reranking model.
- React route-based lazy loading.
- Frontend code splitting.
- Configurable retrieval candidate pools.
- Centralized API error handling.
- Rotating application logs.

### Frontend Bundle Optimization

| Configuration | Main JavaScript Bundle |
|---------------|-----------------------:|
| Before optimization | 804.72 kB |
| After optimization | 270.95 kB |

The historical build showed approximately **66.33% reduction in the main JavaScript bundle size** through lazy loading and code splitting.

This represents the main bundle reduction, not the total application download size.

---

## 🔐 Reliability and Configuration

RAGBench includes:

- Environment-based application configuration.
- Request validation using Pydantic.
- Database transaction handling.
- Centralized exception handling.
- Structured backend logging.
- Rotating log files.
- Configurable CORS origins.
- Frontend network and timeout error handling.
- System health and readiness endpoints.
- Git protection for local environment files.

Authentication, authorization, rate limiting, and additional production security controls are planned before public deployment.

---

## 📸 Application Screenshots

Screenshots of the following modules will be added:

- Overview Dashboard
- Document Management
- RAG Playground
- Experiment Results
- Experiment Comparison
- Analytics Dashboard
- System Health Monitoring

---

## 🗺️ Future Roadmap

- [x] FastAPI backend development
- [x] PostgreSQL database integration
- [x] PDF processing and semantic embeddings
- [x] ChromaDB integration
- [x] Local LLM integration
- [x] Configurable chunking
- [x] Dense and sparse retrieval
- [x] Hybrid retrieval
- [x] Cross-Encoder reranking
- [x] Evaluation metrics
- [x] Experiment management
- [x] React frontend
- [x] Analytics and comparison dashboards
- [x] CSV and JSON report exports
- [x] System health monitoring
- [x] Centralized logging and error handling
- [ ] Docker containerization
- [ ] Cloud deployment
- [ ] Multiple LLM provider support
- [ ] Advanced chunking strategies
- [ ] Automated evaluation pipelines
- [ ] LLM-as-a-Judge evaluation
- [ ] Hallucination and faithfulness evaluation
- [ ] Authentication and role-based access control
- [ ] CI/CD pipeline
- [ ] Larger benchmark datasets

---

## 📚 Key Learnings

Building RAGBench provided practical experience in:

- Designing end-to-end RAG architectures.
- Semantic search and vector databases.
- Sparse and dense information retrieval.
- Hybrid retrieval and reranking.
- LLM integration and prompt engineering.
- AI evaluation and benchmarking.
- Retrieval quality and latency optimization.
- REST API development.
- Relational database design.
- Full-stack application development.
- Data visualization and analytics.
- Application monitoring and reliability.
- Software engineering best practices.

---

## 📌 Project Status

Core development is complete, and initial backend testing has been successfully performed.

The project is currently progressing towards final integrated verification, Docker containerization, and cloud deployment.

RAGBench is developed as a personal AI engineering and research-oriented project.

---

## 👨‍💻 Author

### Vansh Krishnakumar Bisen

Passionate about Artificial Intelligence, Generative AI, Machine Learning, RAG Systems, Automation, and Software Engineering.

GitHub: [@iambisenvansh](https://github.com/iambisenvansh)

---

## 🤝 Contributions

Suggestions, feedback, and contributions are welcome.

Feel free to open an issue or submit a pull request to propose improvements.

---

## ⭐ Support

If you find this project interesting or useful, consider giving the repository a star.

Your feedback and suggestions are highly appreciated.

---

<p align="center">
  Built with curiosity, continuous learning, and a passion for AI Engineering.
</p>

<p align="center">
  <b>RAGBench — Build. Evaluate. Benchmark. Optimize.</b>
</p>
