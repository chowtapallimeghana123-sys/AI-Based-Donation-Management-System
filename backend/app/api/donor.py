
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import SessionLocal

from app.models.donor import Donor
from app.models.donation import Donation
from app.models.delivery_agent import DeliveryAgent
from app.models.ngo import NGO

from app.schemas.donor import (
    DonorCreate,
    DonorResponse,
    DonorLogin,
    DonorLocationUpdate
)


router = APIRouter(
    prefix="/donor",
    tags=["Donor"]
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
# DONOR REGISTRATION
# =========================================================

@router.post(
    "/register",
    response_model=DonorResponse
)
def register_donor(
    donor: DonorCreate,
    db: Session = Depends(get_db)
):

    existing = (
        db.query(Donor)
        .filter(
            Donor.email == donor.email
        )
        .first()
    )

    if existing:

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_donor = Donor(

        full_name=donor.full_name,

        email=donor.email,

        password=donor.password,

        phone=donor.phone,

        address=donor.address,

        latitude=donor.latitude,

        longitude=donor.longitude,

        preferred_language=donor.preferred_language

    )

    db.add(new_donor)

    db.commit()

    db.refresh(new_donor)

    return new_donor


# =========================================================
# DONOR LOGIN
# =========================================================

@router.post("/login")
def login_donor(
    login: DonorLogin,
    db: Session = Depends(get_db)
):

    donor = (
        db.query(Donor)
        .filter(
            Donor.email == login.email
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    if donor.password != login.password:

        raise HTTPException(
            status_code=401,
            detail="Invalid password"
        )

    return {

        "message": "Login Successful",

        "donor_id": donor.id,

        "full_name": donor.full_name,

        "email": donor.email,

        "phone": donor.phone,

        "address": donor.address,

        "latitude": donor.latitude,

        "longitude": donor.longitude,

        "preferred_language": donor.preferred_language

    }


# =========================================================
# UPDATE DONOR LOCATION
# =========================================================

@router.put("/location/{donor_id}")
def update_donor_location(
    donor_id: int,
    location: DonorLocationUpdate,
    db: Session = Depends(get_db)
):

    donor = (
        db.query(Donor)
        .filter(
            Donor.id == donor_id
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    donor.address = location.address

    donor.latitude = location.latitude

    donor.longitude = location.longitude

    db.commit()

    db.refresh(donor)

    return {

        "message": "Location updated successfully",

        "address": donor.address,

        "latitude": donor.latitude,

        "longitude": donor.longitude

    }


# =========================================================
# UPDATE PREFERRED LANGUAGE
# =========================================================

@router.put("/language/{donor_id}")
def update_language(
    donor_id: int,
    preferred_language: str,
    db: Session = Depends(get_db)
):

    donor = (
        db.query(Donor)
        .filter(
            Donor.id == donor_id
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    donor.preferred_language = preferred_language

    db.commit()

    db.refresh(donor)

    return {

        "message": "Preferred language updated successfully",

        "preferred_language": donor.preferred_language

    }


# =========================================================
# GET DONOR DETAILS
# =========================================================

@router.get("/{donor_id}")
def get_donor(
    donor_id: int,
    db: Session = Depends(get_db)
):

    donor = (
        db.query(Donor)
        .filter(
            Donor.id == donor_id
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    return {

        "id": donor.id,

        "full_name": donor.full_name,

        "email": donor.email,

        "phone": donor.phone,

        "address": donor.address,

        "latitude": donor.latitude,

        "longitude": donor.longitude,

        "preferred_language": donor.preferred_language

    }


# =========================================================
# ACCEPTED DONATIONS
#
# Shows ONLY:
# Donation ID
# Item name
# Accepted NGO name
#
# This is used by:
# Donor Dashboard -> Accepted Donations
# =========================================================

@router.get("/{donor_id}/accepted-donations")
def get_accepted_donations(
    donor_id: int,
    db: Session = Depends(get_db)
):

    donor = (
        db.query(Donor)
        .filter(
            Donor.id == donor_id
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    donations = (
        db.query(Donation)
        .filter(
            Donation.donor_id == donor_id,
            Donation.accepted_ngo_id.isnot(None)
        )
        .order_by(
            Donation.created_at.desc()
        )
        .all()
    )

    result = []

    for donation in donations:

        ngo = (
            db.query(NGO)
            .filter(
                NGO.id == donation.accepted_ngo_id
            )
            .first()
        )

        result.append({

            "donation_id": donation.id,

            "item_name": donation.item_name,

            "ngo_id": (
                ngo.id
                if ngo
                else donation.accepted_ngo_id
            ),

            "ngo_name": (
                ngo.name
                if ngo
                else "NGO information unavailable"
            )

        })

    return result


# =========================================================
# DONATION TRACKING
#
# Gives complete tracking information for ONE donation.
#
# Includes:
# - Donation information
# - NGO
# - Pickup date/time
# - Delivery agent
# - Agent live location
# - Donor location
# - Current status
# - Important timestamps
# =========================================================

@router.get("/{donor_id}/tracking/{donation_id}")
def get_donation_tracking(
    donor_id: int,
    donation_id: int,
    db: Session = Depends(get_db)
):

    # -----------------------------------------------------
    # Verify donor
    # -----------------------------------------------------

    donor = (
        db.query(Donor)
        .filter(
            Donor.id == donor_id
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    # -----------------------------------------------------
    # Get donation
    # -----------------------------------------------------

    donation = (
        db.query(Donation)
        .filter(
            Donation.id == donation_id,
            Donation.donor_id == donor_id
        )
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found for this donor"
        )

    # -----------------------------------------------------
    # NGO
    # -----------------------------------------------------

    ngo = None

    if donation.accepted_ngo_id:

        ngo = (
            db.query(NGO)
            .filter(
                NGO.id == donation.accepted_ngo_id
            )
            .first()
        )

    # -----------------------------------------------------
    # Delivery Agent
    # -----------------------------------------------------

    agent = None

    if donation.delivery_agent_id:

        agent = (
            db.query(DeliveryAgent)
            .filter(
                DeliveryAgent.id
                == donation.delivery_agent_id
            )
            .first()
        )

    # -----------------------------------------------------
    # Agent information
    # -----------------------------------------------------

    agent_data = None

    if agent:

        agent_data = {

            "id": agent.id,

            "name": agent.full_name,

            "phone": agent.phone,

            "latitude": agent.latitude,

            "longitude": agent.longitude,

            "available": agent.is_available

        }

    # -----------------------------------------------------
    # NGO information
    # -----------------------------------------------------

    ngo_data = None

    if ngo:

        ngo_data = {

            "id": ngo.id,

            "name": ngo.name,

            "email": getattr(
                ngo,
                "email",
                None
            ),

            "phone": getattr(
                ngo,
                "phone",
                None
            ),

            "address": getattr(
                ngo,
                "address",
                None
            ),

            "latitude": getattr(
                ngo,
                "latitude",
                None
            ),

            "longitude": getattr(
                ngo,
                "longitude",
                None
            )

        }

    # -----------------------------------------------------
    # Return tracking information
    # -----------------------------------------------------

    return {

        "donation_id": donation.id,

        "item_name": donation.item_name,

        "quantity": donation.quantity,

        "condition": donation.condition,

        "status": donation.status,

        # Pickup
        "pickup_date": donation.pickup_date,

        "pickup_time": donation.pickup_time,

        # Donor
        "donor": {

            "id": donor.id,

            "name": donor.full_name,

            "phone": donor.phone,

            "address": donor.address,

            "latitude": donor.latitude,

            "longitude": donor.longitude

        },

        # NGO
        "ngo": ngo_data,

        # Delivery Agent
        "agent": agent_data,

        # Important timestamps
        "created_at": donation.created_at,

        "accepted_at": donation.accepted_at,

        "collected_at": donation.collected_at,

        "delivered_at": donation.delivered_at,

        "acknowledged_at": donation.acknowledged_at

    }


# =========================================================
# DONATION HISTORY
#
# Shows:
# - Donation name
# - Donation ID
# - Current status
# - Complete available timeline
#
# The database currently stores timestamps for the major
# stages, so we construct the history from those timestamps.
# =========================================================

@router.get("/{donor_id}/history")
def get_donation_history(
    donor_id: int,
    db: Session = Depends(get_db)
):

    donor = (
        db.query(Donor)
        .filter(
            Donor.id == donor_id
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    donations = (
        db.query(Donation)
        .filter(
            Donation.donor_id == donor_id
        )
        .order_by(
            Donation.created_at.desc()
        )
        .all()
    )

    result = []

    for donation in donations:

        history = []

        # -------------------------------------------------
        # Submitted
        # -------------------------------------------------

        history.append({

            "status": "Submitted",

            "completed": True,

            "timestamp": donation.created_at

        })

        # -------------------------------------------------
        # Matched
        # -------------------------------------------------

        if (
            donation.accepted_ngo_id
            or donation.accepted_at
            or donation.status in [
                "Matched",
                "Accepted",
                "Packaging Notified",
                "Pickup Scheduled",
                "Collected",
                "Delivered",
                "Acknowledged"
            ]
        ):

            history.append({

                "status": "Matched",

                "completed": True,

                "timestamp": donation.accepted_at

            })

        else:

            history.append({

                "status": "Matched",

                "completed": False,

                "timestamp": None

            })

        # -------------------------------------------------
        # Packaging Notified
        # -------------------------------------------------

        packaging_completed = donation.status in [
            "Packaging Notified",
            "Pickup Scheduled",
            "Collected",
            "Delivered",
            "Acknowledged"
        ]

        history.append({

            "status": "Packaging Notified",

            "completed": packaging_completed,

            "timestamp": None

        })

        # -------------------------------------------------
        # Pickup Scheduled
        # -------------------------------------------------

        pickup_completed = (
            donation.pickup_date is not None
        )

        history.append({

            "status": "Pickup Scheduled",

            "completed": pickup_completed,

            "timestamp": donation.pickup_date

        })

        # -------------------------------------------------
        # Collected
        # -------------------------------------------------

        collected_completed = (
            donation.collected_at is not None
        )

        history.append({

            "status": "Collected",

            "completed": collected_completed,

            "timestamp": donation.collected_at

        })

        # -------------------------------------------------
        # Delivered
        # -------------------------------------------------

        delivered_completed = (
            donation.delivered_at is not None
        )

        history.append({

            "status": "Delivered",

            "completed": delivered_completed,

            "timestamp": donation.delivered_at

        })

        # -------------------------------------------------
        # Acknowledged
        # -------------------------------------------------

        acknowledged_completed = (
            donation.acknowledged_at is not None
        )

        history.append({

            "status": "Acknowledged",

            "completed": acknowledged_completed,

            "timestamp": donation.acknowledged_at

        })

        result.append({

            "donation_id": donation.id,

            "item_name": donation.item_name,

            "quantity": donation.quantity,

            "current_status": donation.status,

            "history": history

        })

    return result


# =========================================================
# GET CURRENT AGENT LOCATION FOR DONATION
#
# This endpoint is useful for refreshing the map
# periodically from the donor dashboard.
# =========================================================

@router.get("/{donor_id}/tracking/{donation_id}/agent-location")
def get_tracking_agent_location(
    donor_id: int,
    donation_id: int,
    db: Session = Depends(get_db)
):

    # -----------------------------------------------------
    # Verify donation belongs to donor
    # -----------------------------------------------------

    donation = (
        db.query(Donation)
        .filter(
            Donation.id == donation_id,
            Donation.donor_id == donor_id
        )
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found for this donor"
        )

    # -----------------------------------------------------
    # Check agent assignment
    # -----------------------------------------------------

    if not donation.delivery_agent_id:

        return {

            "assigned": False,

            "message": "No delivery agent assigned yet",

            "donation_id": donation.id,

            "agent": None

        }

    # -----------------------------------------------------
    # Get agent
    # -----------------------------------------------------

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id
            == donation.delivery_agent_id
        )
        .first()
    )

    if not agent:

        return {

            "assigned": False,

            "message": "Delivery agent information unavailable",

            "donation_id": donation.id,

            "agent": None

        }

    # -----------------------------------------------------
    # Return latest agent location
    # -----------------------------------------------------

    return {

        "assigned": True,

        "donation_id": donation.id,

        "status": donation.status,

        "agent": {

            "id": agent.id,

            "name": agent.full_name,

            "phone": agent.phone,

            "latitude": agent.latitude,

            "longitude": agent.longitude,

            "available": agent.is_available

        }

    }

