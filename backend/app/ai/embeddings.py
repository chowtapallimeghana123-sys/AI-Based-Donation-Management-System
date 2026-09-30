import numpy as np

# IMPORTANT:
# Do NOT load SentenceTransformer when the backend starts.
# The Hugging Face model was causing the backend to crash.


def create_embedding(text: str):
    """
    Temporary lightweight embedding.
    
    This keeps the backend running even when Hugging Face
    is unavailable.
    """

    if not text:
        text = ""

    # Simple deterministic vector.
    # This is only a fallback for the matching system.
    vector = np.zeros(384, dtype=np.float32)

    text = text.lower().strip()

    for i, char in enumerate(text):
        index = (ord(char) * 31 + i) % 384
        vector[index] += 1.0

    # Normalize
    norm = np.linalg.norm(vector)

    if norm > 0:
        vector = vector / norm

    return vector.tolist()