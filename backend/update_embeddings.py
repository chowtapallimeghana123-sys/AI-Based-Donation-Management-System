from app.database.database import SessionLocal

from app.models.demand import Demand
from app.services.embedding_service import generate_item_embedding


db = SessionLocal()


demands = db.query(Demand).all()


for demand in demands:

    demand.embedding = generate_item_embedding(
        demand.item_name.strip()
    )

    print(
        "Updated embedding for:",
        demand.item_name
    )


db.commit()

db.close()


print("All demand embeddings updated successfully")