from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.models.demand import Demand
from app.models.ngo import NGO
from app.schemas.demand import DemandCreate, DemandResponse
from app.ai.embeddings import create_embedding

import json


router = APIRouter(
    prefix="/demand",
    tags=["Demand"]
)


# =========================================================
# DATABASE
# =========================================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# =========================================================
# ADD DEMAND
# =========================================================

@router.post(
    "/add",
    response_model=DemandResponse
)
def add_demand(
    demand: DemandCreate,
    db: Session = Depends(get_db)
):

    # -----------------------------------------------------
    # Check NGO
    # -----------------------------------------------------

    ngo = (
        db.query(NGO)
        .filter(NGO.id == demand.ngo_id)
        .first()
    )

    if not ngo:
        raise HTTPException(
            status_code=404,
            detail="NGO not found"
        )

    # -----------------------------------------------------
    # Validate quantity
    # -----------------------------------------------------

    if demand.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than 0"
        )

    # -----------------------------------------------------
    # Validate priority
    # -----------------------------------------------------

    priority = demand.priority.strip().capitalize()

    if priority not in ["Low", "Medium", "High"]:
        raise HTTPException(
            status_code=400,
            detail="Priority must be Low, Medium or High"
        )

    # -----------------------------------------------------
    # Create embedding
    # -----------------------------------------------------

    embedding = None

    try:
        vector = create_embedding(
            demand.item_name.strip().lower()
        )

        embedding = json.dumps(vector)

    except Exception as error:

        print(
            "DEMAND EMBEDDING ERROR:",
            error
        )

        # We still allow the demand to be created.
        # Exact item matching can still work.

        embedding = None

    # -----------------------------------------------------
    # Create Demand
    # -----------------------------------------------------

    new_demand = Demand(
        ngo_id=demand.ngo_id,
        item_name=demand.item_name.strip(),
        quantity=demand.quantity,
        priority=priority,
        expiry_date=demand.expiry_date,
        embedding=embedding
    )

    db.add(new_demand)

    db.commit()

    db.refresh(new_demand)

    print("\n====================================")
    print("NEW NGO DEMAND CREATED")
    print("Demand ID:", new_demand.id)
    print("NGO ID:", new_demand.ngo_id)
    print("Item:", new_demand.item_name)
    print("Quantity:", new_demand.quantity)
    print("Priority:", new_demand.priority)
    print("====================================\n")

    return new_demand


# =========================================================
# GET ALL DEMANDS
# =========================================================

@router.get("/all")
def get_all_demands(
    db: Session = Depends(get_db)
):

    demands = (
        db.query(Demand)
        .all()
    )

    result = []

    for demand in demands:

        ngo = (
            db.query(NGO)
            .filter(NGO.id == demand.ngo_id)
            .first()
        )

        result.append({

            "id": demand.id,

            "ngo_id": demand.ngo_id,

            "ngo_name":
                ngo.ngo_name
                if ngo
                else None,

            "item_name":
                demand.item_name,

            "quantity":
                demand.quantity,

            "priority":
                demand.priority,

            "expiry_date":
                str(demand.expiry_date)
                if demand.expiry_date
                else None

        })

    return result


# =========================================================
# GET DEMANDS OF ONE NGO
# =========================================================

@router.get("/ngo/{ngo_id}")
def get_ngo_demands(
    ngo_id: int,
    db: Session = Depends(get_db)
):

    ngo = (
        db.query(NGO)
        .filter(NGO.id == ngo_id)
        .first()
    )

    if not ngo:
        raise HTTPException(
            status_code=404,
            detail="NGO not found"
        )

    demands = (
        db.query(Demand)
        .filter(
            Demand.ngo_id == ngo_id
        )
        .all()
    )

    result = []

    for demand in demands:

        result.append({

            "id": demand.id,

            "ngo_id": demand.ngo_id,

            "ngo_name":
                ngo.ngo_name,

            "item_name":
                demand.item_name,

            "quantity":
                demand.quantity,

            "priority":
                demand.priority,

            "expiry_date":
                str(demand.expiry_date)
                if demand.expiry_date
                else None

        })

    return result


# =========================================================
# DELETE DEMAND
# =========================================================

@router.delete("/{demand_id}")
def delete_demand(
    demand_id: int,
    db: Session = Depends(get_db)
):

    demand = (
        db.query(Demand)
        .filter(
            Demand.id == demand_id
        )
        .first()
    )

    if not demand:
        raise HTTPException(
            status_code=404,
            detail="Demand not found"
        )

    db.delete(demand)

    db.commit()

    return {

        "message":
            "Demand deleted successfully",

        "demand_id":
            demand_id

    }