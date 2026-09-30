import json

from app.ai.embeddings import create_embedding



def generate_item_embedding(
    item_name:str
):

    vector = create_embedding(
        item_name
    )


    return json.dumps(vector)