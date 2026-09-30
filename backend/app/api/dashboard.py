from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.models.donation import Donation
from app.models.demand import Demand


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()



@router.get("/stats/{ngo_id}")
def dashboard_stats(
    ngo_id:int,
    db:Session=Depends(get_db)
):


    total_donations = (
        db.query(Donation)
        .filter(
            Donation.accepted_ngo_id == ngo_id
        )
        .count()
    )


    accepted = (
        db.query(Donation)
        .filter(
            Donation.accepted_ngo_id == ngo_id,
            Donation.status=="Accepted"
        )
        .count()
    )


    delivered = (
        db.query(Donation)
        .filter(
            Donation.accepted_ngo_id == ngo_id,
            Donation.status=="Delivered"
        )
        .count()
    )


    total_demands = (
        db.query(Demand)
        .filter(
            Demand.ngo_id==ngo_id
        )
        .count()
    )


    return {

        "total_donations": total_donations,

        "accepted": accepted,

        "delivered": delivered,

        "total_demands": total_demands

    }