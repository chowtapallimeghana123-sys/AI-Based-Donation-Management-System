from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, timedelta

from app.database.database import SessionLocal

from app.models.admin import Admin
from app.models.donor import Donor
from app.models.ngo import NGO
from app.models.delivery_agent import DeliveryAgent
from app.models.donation import Donation

from app.schemas.admin import AdminLogin


router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


# =====================================================
# DATABASE
# =====================================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# =====================================================
# ADMIN LOGIN
# =====================================================

@router.post("/login")
def admin_login(
    admin: AdminLogin,
    db: Session = Depends(get_db)
):

    user = (
        db.query(Admin)
        .filter(Admin.username == admin.username)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Admin not found"
        )

    if user.password != admin.password:
        raise HTTPException(
            status_code=401,
            detail="Invalid password"
        )

    return {
        "message": "Login Successful",
        "admin_id": user.id,
        "username": user.username
    }


# =====================================================
# DASHBOARD STATS
# =====================================================

@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db)
):

    today = date.today()
    week = today - timedelta(days=7)
    month = today.replace(day=1)

    return {

        "total_donors":
            db.query(Donor).count(),

        "total_ngos":
            db.query(NGO).count(),

        "total_agents":
            db.query(DeliveryAgent).count(),

        "total_donations":
            db.query(Donation).count(),

        "pending":
            db.query(Donation)
            .filter(Donation.status != "Acknowledged")
            .count(),

        "completed":
            db.query(Donation)
            .filter(Donation.status == "Acknowledged")
            .count(),

        "today":
            db.query(Donation)
            .filter(
                func.date(Donation.created_at) == today
            )
            .count(),

        "weekly":
            db.query(Donation)
            .filter(
                Donation.created_at >= week
            )
            .count(),

        "monthly":
            db.query(Donation)
            .filter(
                Donation.created_at >= month
            )
            .count()
    }


# =====================================================
# GET ALL DONORS
# =====================================================

@router.get("/donors")
def get_donors(
    db: Session = Depends(get_db)
):

    return db.query(Donor).all()


# =====================================================
# ADD DONOR
# =====================================================

@router.post("/donors")
def add_donor(
    donor_data: dict,
    db: Session = Depends(get_db)
):

    existing = (
        db.query(Donor)
        .filter(Donor.email == donor_data.get("email"))
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Donor with this email already exists"
        )

    donor = Donor(
        full_name=donor_data.get("full_name"),
        email=donor_data.get("email"),
        phone=donor_data.get("phone"),
        address=donor_data.get("address"),
        latitude=donor_data.get("latitude"),
        longitude=donor_data.get("longitude"),
        password=donor_data.get("password"),
        preferred_language=donor_data.get(
            "preferred_language",
            "en"
        )
    )

    db.add(donor)
    db.commit()
    db.refresh(donor)

    return {
        "message": "Donor added successfully",
        "donor": donor
    }


# =====================================================
# UPDATE DONOR
# =====================================================

@router.put("/donors/{donor_id}")
def update_donor(
    donor_id: int,
    donor_data: dict,
    db: Session = Depends(get_db)
):

    donor = (
        db.query(Donor)
        .filter(Donor.id == donor_id)
        .first()
    )

    if not donor:
        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    if donor_data.get("full_name") is not None:
        donor.full_name = donor_data["full_name"]

    if donor_data.get("email") is not None:
        donor.email = donor_data["email"]

    if donor_data.get("phone") is not None:
        donor.phone = donor_data["phone"]

    if "address" in donor_data:
        donor.address = donor_data["address"]

    if "latitude" in donor_data:
        donor.latitude = donor_data["latitude"]

    if "longitude" in donor_data:
        donor.longitude = donor_data["longitude"]

    if donor_data.get("password"):
        donor.password = donor_data["password"]

    if donor_data.get("preferred_language"):
        donor.preferred_language = donor_data[
            "preferred_language"
        ]

    db.commit()
    db.refresh(donor)

    return {
        "message": "Donor updated successfully",
        "donor": donor
    }


# =====================================================
# DELETE DONOR
# =====================================================

@router.delete("/donors/{donor_id}")
def delete_donor(
    donor_id: int,
    db: Session = Depends(get_db)
):

    donor = (
        db.query(Donor)
        .filter(Donor.id == donor_id)
        .first()
    )

    if not donor:
        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    if donor.donations:
        raise HTTPException(
            status_code=400,
            detail=(
                "This donor has donation records. "
                "Delete or archive those records first."
            )
        )

    db.delete(donor)
    db.commit()

    return {
        "message": "Donor deleted successfully"
    }


# =====================================================
# GET ALL NGOs
# =====================================================

@router.get("/ngos")
def get_ngos(
    db: Session = Depends(get_db)
):

    return db.query(NGO).all()


# =====================================================
# ADD NGO
# =====================================================

@router.post("/ngos")
def add_ngo(
    ngo_data: dict,
    db: Session = Depends(get_db)
):

    existing = (
        db.query(NGO)
        .filter(NGO.email == ngo_data.get("email"))
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="NGO with this email already exists"
        )

    ngo = NGO(
        ngo_name=ngo_data.get("ngo_name"),
        email=ngo_data.get("email"),
        phone=ngo_data.get("phone"),
        address=ngo_data.get("address"),
        latitude=ngo_data.get("latitude"),
        longitude=ngo_data.get("longitude"),
        password=ngo_data.get("password"),
        preferred_language=ngo_data.get(
            "preferred_language",
            "en"
        )
    )

    db.add(ngo)
    db.commit()
    db.refresh(ngo)

    return {
        "message": "NGO added successfully",
        "ngo": ngo
    }


# =====================================================
# UPDATE NGO
# =====================================================

@router.put("/ngos/{ngo_id}")
def update_ngo(
    ngo_id: int,
    ngo_data: dict,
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

    if ngo_data.get("ngo_name") is not None:
        ngo.ngo_name = ngo_data["ngo_name"]

    if ngo_data.get("email") is not None:
        ngo.email = ngo_data["email"]

    if ngo_data.get("phone") is not None:
        ngo.phone = ngo_data["phone"]

    if ngo_data.get("address") is not None:
        ngo.address = ngo_data["address"]

    if "latitude" in ngo_data:
        ngo.latitude = ngo_data["latitude"]

    if "longitude" in ngo_data:
        ngo.longitude = ngo_data["longitude"]

    if ngo_data.get("password"):
        ngo.password = ngo_data["password"]

    if ngo_data.get("preferred_language"):
        ngo.preferred_language = ngo_data[
            "preferred_language"
        ]

    db.commit()
    db.refresh(ngo)

    return {
        "message": "NGO updated successfully",
        "ngo": ngo
    }


# =====================================================
# DELETE NGO
# =====================================================

@router.delete("/ngos/{ngo_id}")
def delete_ngo(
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

    if ngo.accepted_donations:
        raise HTTPException(
            status_code=400,
            detail=(
                "This NGO has accepted donation records "
                "and cannot be deleted."
            )
        )

    db.delete(ngo)
    db.commit()

    return {
        "message": "NGO deleted successfully"
    }


# =====================================================
# GET ALL DELIVERY AGENTS
# =====================================================

@router.get("/agents")
def get_agents(
    db: Session = Depends(get_db)
):

    return db.query(DeliveryAgent).all()


# =====================================================
# ADD DELIVERY AGENT
# =====================================================

@router.post("/agents")
def add_agent(
    agent_data: dict,
    db: Session = Depends(get_db)
):

    existing = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.email ==
            agent_data.get("email")
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Agent with this email already exists"
        )

    agent = DeliveryAgent(
        full_name=agent_data.get("full_name"),
        email=agent_data.get("email"),
        phone=agent_data.get("phone"),
        password=agent_data.get("password"),
        latitude=agent_data.get("latitude"),
        longitude=agent_data.get("longitude"),
        is_available=agent_data.get(
            "is_available",
            True
        ),
        arrival_status=agent_data.get(
            "arrival_status",
            "Assigned"
        )
    )

    db.add(agent)
    db.commit()
    db.refresh(agent)

    return {
        "message": "Agent added successfully",
        "agent": agent
    }


# =====================================================
# UPDATE DELIVERY AGENT
# =====================================================

@router.put("/agents/{agent_id}")
def update_agent(
    agent_id: int,
    agent_data: dict,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(DeliveryAgent.id == agent_id)
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=404,
            detail="Delivery agent not found"
        )

    if agent_data.get("full_name") is not None:
        agent.full_name = agent_data["full_name"]

    if agent_data.get("email") is not None:
        agent.email = agent_data["email"]

    if agent_data.get("phone") is not None:
        agent.phone = agent_data["phone"]

    if agent_data.get("password"):
        agent.password = agent_data["password"]

    if "latitude" in agent_data:
        agent.latitude = agent_data["latitude"]

    if "longitude" in agent_data:
        agent.longitude = agent_data["longitude"]

    if "is_available" in agent_data:
        agent.is_available = agent_data["is_available"]

    if agent_data.get("arrival_status") is not None:
        agent.arrival_status = agent_data[
            "arrival_status"
        ]

    db.commit()
    db.refresh(agent)

    return {
        "message": "Agent updated successfully",
        "agent": agent
    }


# =====================================================
# DELETE DELIVERY AGENT
# =====================================================

@router.delete("/agents/{agent_id}")
def delete_agent(
    agent_id: int,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(DeliveryAgent.id == agent_id)
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=404,
            detail="Delivery agent not found"
        )

    if agent.donations:
        raise HTTPException(
            status_code=400,
            detail=(
                "This agent has donation records "
                "and cannot be deleted."
            )
        )

    db.delete(agent)
    db.commit()

    return {
        "message": "Agent deleted successfully"
    }


# =====================================================
# GET ALL DONATIONS
# =====================================================

@router.get("/donations")
def get_donations(
    db: Session = Depends(get_db)
):

    return db.query(Donation).all()