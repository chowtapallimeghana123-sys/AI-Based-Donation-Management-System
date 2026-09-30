from embeddings import calculate_similarity


score = calculate_similarity(
    "laptop",
    "notebook computer"
)


print(
    "Similarity:",
    score,
    "%"
)