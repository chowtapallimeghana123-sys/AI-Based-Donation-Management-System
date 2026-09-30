from math import radians, sin, cos, sqrt, atan2

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import SessionLocal

from app.models.donation import Donation
from app.models.delivery_agent import DeliveryAgent

router = APIRouter(
    prefix="/tracking",
    tags=["Tracking"]
)


# =========================================
# DATABASE
# =========================================

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# =========================================
# DISTANCE CALCULATION (KM)
# =========================================

def calculate_distance(lat1, lon1, lat2, lon2):

    if (
        lat1 is None or lon1 is None or
        lat2 is None or lon2 is None
    ):
        return None

    R = 6371

    d_lat = radians(lat2 - lat1)
    d_lon = radians(lon2 - lon1)

    a = (
        sin(d_lat / 2) ** 2 +
        cos(radians(lat1))
        * cos(radians(lat2))
        * sin(d_lon / 2) ** 2
    )

    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return round(R * c, 2)


# =========================================
# LIVE TRACKING
# =========================================

@router.get("/{donation_id}")
def get_tracking(
    donation_id: int,
    db: Session = Depends(get_db)
):

    donation = (
        db.query(Donation)
        .filter(Donation.id == donation_id)
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )

    if not donation.delivery_agent_id:

        raise HTTPException(
            status_code=404,
            detail="Delivery agent not assigned"
        )

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id ==
            donation.delivery_agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Agent not found"
        )

    donor = donation.donor

    distance = calculate_distance(
        donor.latitude,
        donor.longitude,
        agent.latitude,
        agent.longitude
    )

    google_maps_url = None

    if donor.latitude and donor.longitude:

        google_maps_url = (
            f"https://www.google.com/maps/dir/"
            f"{agent.latitude},{agent.longitude}/"
            f"{donor.latitude},{donor.longitude}"
        )

    return {

        "donation_id": donation.id,

        "status": donation.status,

        "item_name": donation.item_name,

        "quantity": donation.quantity,

        "pickup_date": donation.pickup_date,

        "pickup_time": donation.pickup_time,

        # -------------------
        # Donor Details
        # -------------------

        "donor": {

            "name": donor.full_name,

            "email": donor.email,

            "phone": donor.phone,

            "address": donor.address,

            "latitude": donor.latitude,

            "longitude": donor.longitude

        },

        # -------------------
        # Delivery Agent
        # -------------------

        "agent": {

            "id": agent.id,

            "name": agent.full_name,

            "phone": agent.phone,

            "latitude": agent.latitude,

            "longitude": agent.longitude

        },

        # -------------------
        # Tracking
        # -------------------

        "distance_km": distance,

        "google_maps": google_maps_url

    }