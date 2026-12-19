
from backend.services.llm_service import generate_answer


question = "What is RAG in artificial intelligence?"

context_chunks = [
    "RAG stands for Retrieval-Augmented Generation.",
    "RAG retrieves relevant information from external documents.",
    "The retrieved information is provided to an LLM.",
    "The LLM generates an answer using the retrieved context."
]


result = generate_answer(
    question,
    context_chunks
)

print("\nGenerated Answer:")
print(result["answer"])

print("\nModel:", result["model"])

print(
    "Generation Time:",
    result["generation_time"],
    "seconds"
)
