from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.models.delivery_agent import DeliveryAgent
from app.models.donation import Donation
from app.models.donor import Donor


# =====================================================
# ROUTER
# =====================================================

router = APIRouter(
    prefix="/agent",
    tags=["Delivery Agent"]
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
# CONSTANTS
# =====================================================

MAX_ACTIVE_DONATIONS = 10


# Donations that occupy an agent slot
ACTIVE_STATUSES = {
    "accepted",
    "matched",
    "packaging notified",
    "pickup scheduled",
    "collected",
}


# Donations waiting for automatic assignment
WAITING_STATUSES = {
    "accepted",
    "matched",
    "packaging notified",
}


# Completed donations
COMPLETED_STATUSES = {
    "delivered",
    "acknowledged",
    "cancelled",
}


# =====================================================
# REQUEST SCHEMAS
# =====================================================

class AgentRegisterRequest(BaseModel):
    full_name: str
    email: str
    phone: str
    password: str


class AgentLoginRequest(BaseModel):
    email: str
    password: str


class LocationUpdateRequest(BaseModel):
    latitude: float
    longitude: float


class AvailabilityUpdateRequest(BaseModel):
    is_available: bool


class OnlineStatusUpdateRequest(BaseModel):
    is_online: bool


class AssignAgentRequest(BaseModel):
    donation_id: int
    agent_id: int


# =====================================================
# HELPER - NORMALIZE STATUS
# =====================================================

def normalize_status(status):
    return (status or "").strip().lower()


# =====================================================
# HELPER - GET ACTIVE DONATIONS
# =====================================================

def get_active_donations(
    agent_id: int,
    db: Session
):

    donations = (
        db.query(Donation)
        .filter(
            Donation.delivery_agent_id == agent_id
        )
        .all()
    )

    return [
        donation
        for donation in donations
        if normalize_status(donation.status)
        in ACTIVE_STATUSES
    ]


# =====================================================
# HELPER - GET ACTIVE COUNT
# =====================================================

def get_active_donation_count(
    agent_id: int,
    db: Session
):

    return len(
        get_active_donations(
            agent_id,
            db
        )
    )


# =====================================================
# HELPER - SYNCHRONIZE CAPACITY
# =====================================================

def synchronize_agent_capacity(
    agent: DeliveryAgent,
    db: Session
):

    active_count = get_active_donation_count(
        agent.id,
        db
    )

    # Agent can receive new donations only when:
    #
    # ONLINE
    # AND
    # ACTIVE DONATIONS < 10

    agent.is_available = (
        agent.is_online
        and active_count < MAX_ACTIVE_DONATIONS
    )

    return active_count


# =====================================================
# HELPER - FIND NEXT PICKUP SLOT
# =====================================================

def get_next_pickup_slot(
    agent_id: int,
    db: Session
):
    """
    Automatically creates pickup date/time.

    First donation:
        approximately 1 hour from now.

    Additional donations:
        next free 30-minute slot.
    """

    now = datetime.now()

    active_donations = get_active_donations(
        agent_id,
        db
    )

    scheduled_times = []

    for donation in active_donations:

        if (
            donation.pickup_date is not None
            and donation.pickup_time is not None
        ):

            scheduled_times.append(
                datetime.combine(
                    donation.pickup_date,
                    donation.pickup_time
                )
            )

    # Start approximately one hour from now

    candidate = now + timedelta(hours=1)

    # Round to next 30-minute slot

    if candidate.minute < 30:

        candidate = candidate.replace(
            minute=30,
            second=0,
            microsecond=0
        )

    else:

        candidate = (
            candidate.replace(
                minute=0,
                second=0,
                microsecond=0
            )
            + timedelta(hours=1)
        )

    # Find next free slot

    while any(
        abs(
            (
                candidate - scheduled
            ).total_seconds()
        ) < 60
        for scheduled in scheduled_times
    ):

        candidate += timedelta(minutes=30)

    return (
        candidate.date(),
        candidate.time()
    )


# =====================================================
# CORE - ASSIGN DONATION TO AGENT
# =====================================================

def assign_donation_to_agent(
    donation: Donation,
    agent: DeliveryAgent,
    db: Session
):
    """
    Assign one donation to one delivery agent.
    """

    # -------------------------------------------------
    # Already assigned
    # -------------------------------------------------

    if donation.delivery_agent_id is not None:

        if donation.delivery_agent_id == agent.id:

            return (
                False,
                "Donation already assigned to this agent."
            )

        return (
            False,
            "Donation is already assigned to another "
            "delivery agent."
        )

    # -------------------------------------------------
    # Agent must be ONLINE
    # -------------------------------------------------

    if not agent.is_online:

        return (
            False,
            "Delivery Agent is offline."
        )

    # -------------------------------------------------
    # Check capacity
    # -------------------------------------------------

    active_count = get_active_donation_count(
        agent.id,
        db
    )

    if active_count >= MAX_ACTIVE_DONATIONS:

        agent.is_available = False

        return (
            False,
            "Delivery Agent already has the maximum "
            f"of {MAX_ACTIVE_DONATIONS} active donations."
        )

    # -------------------------------------------------
    # Automatic pickup date/time
    # -------------------------------------------------

    pickup_date, pickup_time = (
        get_next_pickup_slot(
            agent.id,
            db
        )
    )

    # -------------------------------------------------
    # Assign donation
    # -------------------------------------------------

    donation.delivery_agent_id = agent.id

    donation.pickup_date = pickup_date

    donation.pickup_time = pickup_time

    donation.status = "Pickup Scheduled"

    db.add(donation)

    # -------------------------------------------------
    # Update capacity
    # -------------------------------------------------

    new_active_count = active_count + 1

    agent.is_available = (
        agent.is_online
        and new_active_count < MAX_ACTIVE_DONATIONS
    )

    db.add(agent)

    return (
        True,
        "Donation assigned successfully."
    )


# =====================================================
# CORE - AUTOMATIC ROLLING ASSIGNMENT
# =====================================================

def auto_assign_waiting_donations(
    db: Session
):
    """
    Automatically assigns waiting donations
    to ONLINE agents.

    Each agent can have maximum 10 active donations.

    Example:

        Agent has 10 donations.

        1 donation becomes Delivered.

        Agent now has 9 active donations.

        System automatically assigns
        the next waiting donation.

    This can be called after:

        - NGO accepts donation
        - Agent comes online
        - Donation delivered
        - NGO acknowledgement
        - Manual trigger
    """

    assigned_results = []

    # -------------------------------------------------
    # Get ONLINE agents
    # -------------------------------------------------

    agents = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.is_online == True
        )
        .order_by(
            DeliveryAgent.id.asc()
        )
        .all()
    )

    # -------------------------------------------------
    # Find waiting donations once
    # -------------------------------------------------

    waiting_donations = (
        db.query(Donation)
        .filter(
            Donation.delivery_agent_id.is_(None)
        )
        .order_by(
            Donation.created_at.asc()
        )
        .all()
    )

    # -------------------------------------------------
    # Process each online agent
    # -------------------------------------------------

    for agent in agents:

        active_count = synchronize_agent_capacity(
            agent,
            db
        )

        available_slots = (
            MAX_ACTIVE_DONATIONS
            - active_count
        )

        if available_slots <= 0:

            agent.is_available = False

            continue

        assigned_for_agent = 0

        for donation in waiting_donations:

            if assigned_for_agent >= available_slots:
                break

            # Donation may have been assigned
            # to another agent during this loop.

            if donation.delivery_agent_id is not None:
                continue

            status = normalize_status(
                donation.status
            )

            # Only waiting statuses

            if status not in WAITING_STATUSES:
                continue

            # Donation must have accepted NGO

            if donation.accepted_ngo_id is None:
                continue

            success, message = (
                assign_donation_to_agent(
                    donation,
                    agent,
                    db
                )
            )

            if success:

                assigned_for_agent += 1

                assigned_results.append(
                    {
                        "donation_id": donation.id,
                        "agent_id": agent.id,
                        "agent_name": agent.full_name,
                        "pickup_date": (
                            donation.pickup_date
                        ),
                        "pickup_time": (
                            donation.pickup_time
                        ),
                        "status": donation.status
                    }
                )

        # Synchronize capacity

        synchronize_agent_capacity(
            agent,
            db
        )

    db.commit()

    return assigned_results


# =====================================================
# REGISTER AGENT
# =====================================================

@router.post("/register")
def register_agent(
    data: AgentRegisterRequest,
    db: Session = Depends(get_db)
):

    existing = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.email == data.email
        )
        .first()
    )

    if existing:

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # New agents start OFFLINE.
    #
    # Agent must manually click GO ONLINE.

    agent = DeliveryAgent(
        full_name=data.full_name,
        email=data.email,
        phone=data.phone,
        password=data.password,
        is_online=False,
        is_available=False
    )

    db.add(agent)

    db.commit()

    db.refresh(agent)

    return {
        "message": "Delivery Agent registered successfully",
        "agent_id": agent.id,
        "id": agent.id,
        "full_name": agent.full_name,
        "email": agent.email,
        "phone": agent.phone,
        "online": agent.is_online,
        "available": agent.is_available,
        "active_donations": 0,
        "available_slots": MAX_ACTIVE_DONATIONS,
        "max_active_donations": MAX_ACTIVE_DONATIONS,
        "latitude": agent.latitude,
        "longitude": agent.longitude
    }


# =====================================================
# LOGIN AGENT
# =====================================================

@router.post("/login")
def login_agent(
    data: AgentLoginRequest,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.email == data.email
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Agent not found"
        )

    if agent.password != data.password:

        raise HTTPException(
            status_code=401,
            detail="Invalid password"
        )

    active_count = synchronize_agent_capacity(
        agent,
        db
    )

    db.commit()

    # If the agent is already online,
    # fill available slots.

    if agent.is_online:

        auto_assign_waiting_donations(
            db
        )

        db.refresh(agent)

        active_count = (
            get_active_donation_count(
                agent.id,
                db
            )
        )

    return {
        "message": "Login successful",
        "agent_id": agent.id,
        "id": agent.id,
        "full_name": agent.full_name,
        "email": agent.email,
        "phone": agent.phone,
        "online": agent.is_online,
        "available": agent.is_available,
        "active_donations": active_count,
        "available_slots": max(
            0,
            MAX_ACTIVE_DONATIONS - active_count
        ),
        "max_active_donations": (
            MAX_ACTIVE_DONATIONS
        ),
        "latitude": agent.latitude,
        "longitude": agent.longitude
    }


# =====================================================
# GET ALL AGENTS
# =====================================================

@router.get("/all")
def get_all_agents(
    db: Session = Depends(get_db)
):

    agents = (
        db.query(DeliveryAgent)
        .all()
    )

    result = []

    for agent in agents:

        active_count = (
            synchronize_agent_capacity(
                agent,
                db
            )
        )

        result.append(
            {
                "id": agent.id,
                "full_name": agent.full_name,
                "email": agent.email,
                "phone": agent.phone,
                "online": agent.is_online,
                "available": agent.is_available,
                "active_donations": active_count,
                "available_slots": max(
                    0,
                    MAX_ACTIVE_DONATIONS
                    - active_count
                ),
                "max_active_donations": (
                    MAX_ACTIVE_DONATIONS
                ),
                "latitude": agent.latitude,
                "longitude": agent.longitude
            }
        )

    db.commit()

    return result


# =====================================================
# GET AVAILABLE AGENTS
# =====================================================

@router.get("/available/all")
def get_available_agents(
    db: Session = Depends(get_db)
):

    agents = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.is_online == True
        )
        .order_by(
            DeliveryAgent.id.asc()
        )
        .all()
    )

    result = []

    for agent in agents:

        active_count = (
            synchronize_agent_capacity(
                agent,
                db
            )
        )

        available_slots = (
            MAX_ACTIVE_DONATIONS
            - active_count
        )

        if available_slots <= 0:
            continue

        result.append(
            {
                "id": agent.id,
                "full_name": agent.full_name,
                "email": agent.email,
                "phone": agent.phone,
                "online": True,
                "available": True,
                "active_donations": active_count,
                "available_slots": available_slots,
                "max_active_donations": (
                    MAX_ACTIVE_DONATIONS
                ),
                "latitude": agent.latitude,
                "longitude": agent.longitude
            }
        )

    db.commit()

    return result


# =====================================================
# MANUAL ASSIGNMENT
# =====================================================

@router.put("/assign")
def assign_agent(
    data: AssignAgentRequest,
    db: Session = Depends(get_db)
):

    donation = (
        db.query(Donation)
        .filter(
            Donation.id == data.donation_id
        )
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == data.agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    success, message = (
        assign_donation_to_agent(
            donation,
            agent,
            db
        )
    )

    if not success:

        raise HTTPException(
            status_code=400,
            detail=message
        )

    db.commit()

    db.refresh(donation)
    db.refresh(agent)

    return {
        "message": "Delivery Agent assigned successfully",
        "donation_id": donation.id,
        "agent_id": agent.id,
        "agent_name": agent.full_name,
        "agent_phone": agent.phone,
        "pickup_date": donation.pickup_date,
        "pickup_time": donation.pickup_time,
        "status": donation.status
    }


# =====================================================
# AUTOMATIC ASSIGNMENT TRIGGER
# =====================================================

@router.post("/auto-assign")
def trigger_auto_assignment(
    db: Session = Depends(get_db)
):

    assigned = (
        auto_assign_waiting_donations(
            db
        )
    )

    return {
        "message": "Automatic assignment completed",
        "assigned_count": len(assigned),
        "assignments": assigned
    }


# =====================================================
# UPDATE ONLINE / OFFLINE
# =====================================================

@router.put("/{agent_id}/online")
def update_online_status(
    agent_id: int,
    data: OnlineStatusUpdateRequest,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Agent not found"
        )

    # -------------------------------------------------
    # OFFLINE
    # -------------------------------------------------

    if not data.is_online:

        agent.is_online = False

        # Existing donations remain assigned.
        #
        # Only NEW donations are prevented
        # from being assigned.

        agent.is_available = False

        db.commit()

        active_count = (
            get_active_donation_count(
                agent.id,
                db
            )
        )

        return {
            "message": "Agent is now offline",
            "agent_id": agent.id,
            "online": False,
            "available": False,
            "active_donations": active_count,
            "available_slots": max(
                0,
                MAX_ACTIVE_DONATIONS
                - active_count
            ),
            "max_active_donations": (
                MAX_ACTIVE_DONATIONS
            )
        }

    # -------------------------------------------------
    # ONLINE
    # -------------------------------------------------

    agent.is_online = True

    synchronize_agent_capacity(
        agent,
        db
    )

    db.commit()

    # Automatically fill available slots

    auto_assign_waiting_donations(
        db
    )

    db.refresh(agent)

    active_count = (
        get_active_donation_count(
            agent.id,
            db
        )
    )

    return {
        "message": "Agent is now online",
        "agent_id": agent.id,
        "online": True,
        "available": agent.is_available,
        "active_donations": active_count,
        "available_slots": max(
            0,
            MAX_ACTIVE_DONATIONS
            - active_count
        ),
        "max_active_donations": (
            MAX_ACTIVE_DONATIONS
        )
    }


# =====================================================
# UPDATE CAPACITY AVAILABILITY
# =====================================================

@router.put("/{agent_id}/availability")
def update_availability(
    agent_id: int,
    data: AvailabilityUpdateRequest,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Agent not found"
        )

    # Agent cannot be available while offline

    if not agent.is_online:

        agent.is_available = False

        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Agent must be online to become available."
        )

    active_count = (
        get_active_donation_count(
            agent.id,
            db
        )
    )

    if data.is_available:

        if active_count >= MAX_ACTIVE_DONATIONS:

            raise HTTPException(
                status_code=400,
                detail=(
                    "Agent already has the maximum "
                    f"of {MAX_ACTIVE_DONATIONS} "
                    "active donations."
                )
            )

        agent.is_available = True

    else:

        agent.is_available = False

    db.commit()

    db.refresh(agent)

    if (
        agent.is_available
        and agent.is_online
    ):

        auto_assign_waiting_donations(
            db
        )

        db.refresh(agent)

    active_count = (
        get_active_donation_count(
            agent.id,
            db
        )
    )

    return {
        "message": "Availability updated successfully",
        "agent_id": agent.id,
        "online": agent.is_online,
        "available": agent.is_available,
        "active_donations": active_count,
        "available_slots": max(
            0,
            MAX_ACTIVE_DONATIONS - active_count
        ),
        "max_active_donations": (
            MAX_ACTIVE_DONATIONS
        )
    }


# =====================================================
# UPDATE LIVE LOCATION
# =====================================================

@router.put("/{agent_id}/location")
def update_agent_location(
    agent_id: int,
    data: LocationUpdateRequest,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Agent not found"
        )

    if (
        data.latitude < -90
        or data.latitude > 90
    ):

        raise HTTPException(
            status_code=400,
            detail="Invalid latitude"
        )

    if (
        data.longitude < -180
        or data.longitude > 180
    ):

        raise HTTPException(
            status_code=400,
            detail="Invalid longitude"
        )

    agent.latitude = data.latitude
    agent.longitude = data.longitude

    db.commit()

    db.refresh(agent)

    return {
        "message": "Location updated successfully",
        "agent_id": agent.id,
        "latitude": agent.latitude,
        "longitude": agent.longitude,
        "online": agent.is_online,
        "updated_at": datetime.utcnow()
    }


# =====================================================
# GET LIVE LOCATION
# =====================================================

@router.get("/{agent_id}/location")
def get_agent_location(
    agent_id: int,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Agent not found"
        )

    return {
        "agent_id": agent.id,
        "full_name": agent.full_name,
        "phone": agent.phone,
        "latitude": agent.latitude,
        "longitude": agent.longitude,
        "online": agent.is_online,
        "available": agent.is_available
    }


# =====================================================
# GET AGENT PROFILE
# =====================================================

@router.get("/{agent_id}")
def get_agent(
    agent_id: int,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Agent not found"
        )

    active_count = (
        synchronize_agent_capacity(
            agent,
            db
        )
    )

    db.commit()

    return {
        "id": agent.id,
        "full_name": agent.full_name,
        "email": agent.email,
        "phone": agent.phone,
        "online": agent.is_online,
        "available": agent.is_available,
        "active_donations": active_count,
        "available_slots": max(
            0,
            MAX_ACTIVE_DONATIONS - active_count
        ),
        "max_active_donations": (
            MAX_ACTIVE_DONATIONS
        ),
        "latitude": agent.latitude,
        "longitude": agent.longitude
    }


# =====================================================
# GET DONATIONS ASSIGNED TO AGENT
# =====================================================

@router.get("/{agent_id}/donations")
def get_agent_donations(
    agent_id: int,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    donations = (
        db.query(Donation)
        .filter(
            Donation.delivery_agent_id == agent_id
        )
        .order_by(
            Donation.created_at.desc()
        )
        .all()
    )

    active_count = (
        get_active_donation_count(
            agent.id,
            db
        )
    )

    result = []

    for donation in donations:

        result.append(
            {
                "id": donation.id,
                "donor_id": donation.donor_id,
                "item_name": donation.item_name,
                "quantity": donation.quantity,
                "condition": donation.condition,
                "status": donation.status,
                "accepted_ngo_id": donation.accepted_ngo_id,
                "accepted_at": donation.accepted_at,
                "pickup_date": donation.pickup_date,
                "pickup_time": donation.pickup_time,
                "collected_at": donation.collected_at,
                "delivered_at": donation.delivered_at,
                "acknowledged_at": donation.acknowledged_at,
                "created_at": donation.created_at,
                "delivery_agent_id": (
                    donation.delivery_agent_id
                )
            }
        )

    return {
        "agent_id": agent.id,
        "agent_name": agent.full_name,
        "online": agent.is_online,
        "available": agent.is_available,
        "active_donations": active_count,
        "available_slots": max(
            0,
            MAX_ACTIVE_DONATIONS - active_count
        ),
        "max_active_donations": (
            MAX_ACTIVE_DONATIONS
        ),
        "donations": result
    }


# =====================================================
# MARK DONATION AS COLLECTED
# =====================================================

@router.put("/{agent_id}/donation/{donation_id}/collected")
def mark_donation_collected(
    agent_id: int,
    donation_id: int,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    donation = (
        db.query(Donation)
        .filter(
            Donation.id == donation_id
        )
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )

    # Verify ownership

    if donation.delivery_agent_id != agent_id:

        raise HTTPException(
            status_code=403,
            detail=(
                "This donation is not assigned "
                "to this agent."
            )
        )

    status = normalize_status(
        donation.status
    )

    # Already collected

    if status == "collected":

        return {
            "message": (
                "Donation is already marked "
                "as collected."
            ),
            "donation_id": donation.id,
            "status": donation.status
        }

    # Only pickup-stage donations can be collected

    allowed_statuses = {
        "pickup scheduled",
        "packaging notified",
        "accepted",
        "matched"
    }

    if status not in allowed_statuses:

        raise HTTPException(
            status_code=400,
            detail=(
                "Donation cannot be collected "
                f"from status: {donation.status}"
            )
        )

    # Update status

    donation.status = "Collected"

    donation.collected_at = datetime.utcnow()

    db.add(donation)

    db.commit()

    db.refresh(donation)

    return {
        "message": "Donation collected successfully",
        "donation_id": donation.id,
        "agent_id": agent.id,
        "status": donation.status,
        "collected_at": donation.collected_at
    }


# =====================================================
# MARK DONATION AS DELIVERED
# =====================================================

@router.put("/{agent_id}/donation/{donation_id}/delivered")
def mark_donation_delivered(
    agent_id: int,
    donation_id: int,
    db: Session = Depends(get_db)
):

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    donation = (
        db.query(Donation)
        .filter(
            Donation.id == donation_id
        )
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )

    # Verify ownership

    if donation.delivery_agent_id != agent_id:

        raise HTTPException(
            status_code=403,
            detail=(
                "This donation is not assigned "
                "to this agent."
            )
        )

    status = normalize_status(
        donation.status
    )

    # Must be collected first

    if status != "collected":

        raise HTTPException(
            status_code=400,
            detail=(
                "Donation must be collected "
                "before it can be delivered."
            )
        )

    # -------------------------------------------------
    # Mark delivered
    # -------------------------------------------------

    donation.status = "Delivered"

    donation.delivered_at = datetime.utcnow()

    db.add(donation)

    db.commit()

    # -------------------------------------------------
    # IMPORTANT:
    #
    # Delivered donation no longer occupies
    # agent capacity.
    # -------------------------------------------------

    synchronize_agent_capacity(
        agent,
        db
    )

    db.commit()

    # -------------------------------------------------
    # AUTOMATICALLY ASSIGN NEXT WAITING DONATIONS
    # -------------------------------------------------

    new_assignments = (
        auto_assign_waiting_donations(
            db
        )
    )

    db.refresh(agent)

    db.refresh(donation)

    active_count = (
        get_active_donation_count(
            agent.id,
            db
        )
    )

    return {
        "message": "Donation delivered successfully",
        "donation_id": donation.id,
        "agent_id": agent.id,
        "status": donation.status,
        "delivered_at": donation.delivered_at,
        "active_donations": active_count,
        "available_slots": max(
            0,
            MAX_ACTIVE_DONATIONS - active_count
        ),
        "new_assignments": new_assignments
    }


# =====================================================
# GET DONOR LOCATION FOR A DONATION
# =====================================================

@router.get(
    "/donation/{donation_id}/donor-location"
)
def get_donor_location(
    donation_id: int,
    db: Session = Depends(get_db)
):

    donation = (
        db.query(Donation)
        .filter(
            Donation.id == donation_id
        )
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )

    donor = (
        db.query(Donor)
        .filter(
            Donor.id == donation.donor_id
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    return {
        "donation_id": donation.id,
        "donor_id": donor.id,
        "donor_name": donor.full_name,
        "phone": donor.phone,
        "address": donor.address,
        "latitude": donor.latitude,
        "longitude": donor.longitude
    }


# =====================================================
# COMPLETE LIVE TRACKING
# =====================================================

@router.get(
    "/{agent_id}/donation/{donation_id}/tracking"
)
def get_donation_tracking(
    agent_id: int,
    donation_id: int,
    db: Session = Depends(get_db)
):

    donation = (
        db.query(Donation)
        .filter(
            Donation.id == donation_id
        )
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )

    if donation.delivery_agent_id != agent_id:

        raise HTTPException(
            status_code=403,
            detail=(
                "This donation is not assigned "
                "to this agent."
            )
        )

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    donor = (
        db.query(Donor)
        .filter(
            Donor.id == donation.donor_id
        )
        .first()
    )

    if not donor:

        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    return {
        "donation_id": donation.id,

        "status": donation.status,

        "pickup_date": donation.pickup_date,

        "pickup_time": donation.pickup_time,

        "collected_at": donation.collected_at,

        "delivered_at": donation.delivered_at,

        "acknowledged_at": donation.acknowledged_at,

        "agent": {
            "id": agent.id,
            "name": agent.full_name,
            "phone": agent.phone,
            "online": agent.is_online,
            "available": agent.is_available,
            "latitude": agent.latitude,
            "longitude": agent.longitude
        },

        "donor": {
            "id": donor.id,
            "name": donor.full_name,
            "phone": donor.phone,
            "address": donor.address,
            "latitude": donor.latitude,
            "longitude": donor.longitude
        }
    }

# =====================================================
# UPDATE AGENT PROFILE
# =====================================================

class AgentProfileUpdateRequest(BaseModel):
    full_name: str
    phone: str


@router.put("/{agent_id}")
def update_agent_profile(
    agent_id: int,
    data: AgentProfileUpdateRequest,
    db: Session = Depends(get_db)
):
    """
    Update Delivery Agent profile information.

    Supported fields:
        - full_name
        - phone

    Email and password are intentionally not changed
    through this endpoint.
    """

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    # ---------------------------------------------
    # Validate input
    # ---------------------------------------------

    full_name = data.full_name.strip()
    phone = data.phone.strip()

    if not full_name:
        raise HTTPException(
            status_code=400,
            detail="Full name cannot be empty"
        )

    if not phone:
        raise HTTPException(
            status_code=400,
            detail="Phone number cannot be empty"
        )

    # ---------------------------------------------
    # Update profile
    # ---------------------------------------------

    agent.full_name = full_name
    agent.phone = phone

    db.add(agent)
    db.commit()
    db.refresh(agent)

    # ---------------------------------------------
    # Get current capacity
    # ---------------------------------------------

    active_count = get_active_donation_count(
        agent.id,
        db
    )

    # Keep availability synchronized
    agent.is_available = (
        agent.is_online
        and active_count < MAX_ACTIVE_DONATIONS
    )

    db.commit()
    db.refresh(agent)

    # ---------------------------------------------
    # Return updated profile
    # ---------------------------------------------

    return {
        "message": "Profile updated successfully",

        "id": agent.id,

        "agent_id": agent.id,

        "full_name": agent.full_name,

        "email": agent.email,

        "phone": agent.phone,

        "online": agent.is_online,

        "available": agent.is_available,

        "active_donations": active_count,

        "available_slots": max(
            0,
            MAX_ACTIVE_DONATIONS - active_count
        ),

        "max_active_donations": (
            MAX_ACTIVE_DONATIONS
        ),

        "latitude": agent.latitude,

        "longitude": agent.longitude
    }

# =====================================================
# GET AGENT NOTIFICATIONS
# =====================================================

@router.get("/{agent_id}/notifications")
def get_agent_notifications(
    agent_id: int,
    db: Session = Depends(get_db)
):
    """
    Get all notifications belonging to a delivery agent.
    """

    # -------------------------------------------------
    # Check agent exists
    # -------------------------------------------------

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    # -------------------------------------------------
    # Import Notification
    # -------------------------------------------------

    from app.models.notification import Notification

    # -------------------------------------------------
    # Get notifications
    # -------------------------------------------------

    notifications = (
        db.query(Notification)
        .filter(
            Notification.agent_id == agent_id
        )
        .order_by(
            Notification.created_at.desc()
        )
        .all()
    )

    # -------------------------------------------------
    # Build response
    # -------------------------------------------------

    result = []

    for notification in notifications:

        result.append(
            {
                "id": notification.id,

                "agent_id": notification.agent_id,

                "donation_id": (
                    notification.donation_id
                ),

                "donor_id": (
                    notification.donor_id
                ),

                "ngo_id": (
                    notification.ngo_id
                ),

                "message": notification.message,

                "item_name": (
                    notification.item_name
                ),

                "quantity": (
                    notification.quantity
                ),

                "priority": (
                    notification.priority
                ),

                "pickup_date": (
                    notification.pickup_date
                ),

                "pickup_time": (
                    notification.pickup_time
                ),

                "is_read": (
                    notification.is_read
                ),

                "created_at": (
                    notification.created_at
                )
            }
        )

    return {
        "agent_id": agent.id,

        "agent_name": agent.full_name,

        "notifications": result,

        "total": len(result),

        "unread": sum(
            1
            for notification in notifications
            if not notification.is_read
        )
    }


# =====================================================
# MARK AGENT NOTIFICATION AS READ
# =====================================================

@router.put(
    "/{agent_id}/notifications/{notification_id}/read"
)
def mark_agent_notification_read(
    agent_id: int,
    notification_id: int,
    db: Session = Depends(get_db)
):
    """
    Mark one agent notification as read.
    """

    from app.models.notification import Notification

    # -------------------------------------------------
    # Check agent
    # -------------------------------------------------

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    # -------------------------------------------------
    # Find notification
    # -------------------------------------------------

    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.agent_id == agent_id
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    # -------------------------------------------------
    # Mark as read
    # -------------------------------------------------

    notification.is_read = True

    db.add(notification)
    db.commit()
    db.refresh(notification)

    return {
        "message": "Notification marked as read",
        "notification_id": notification.id,
        "agent_id": agent_id,
        "is_read": notification.is_read
    }


# =====================================================
# MARK ALL AGENT NOTIFICATIONS AS READ
# =====================================================

@router.put("/{agent_id}/notifications/read-all")
def mark_all_agent_notifications_read(
    agent_id: int,
    db: Session = Depends(get_db)
):
    """
    Mark all notifications for an agent as read.
    """

    from app.models.notification import Notification

    # -------------------------------------------------
    # Check agent
    # -------------------------------------------------

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    # -------------------------------------------------
    # Get unread notifications
    # -------------------------------------------------

    notifications = (
        db.query(Notification)
        .filter(
            Notification.agent_id == agent_id,
            Notification.is_read == False
        )
        .all()
    )

    # -------------------------------------------------
    # Mark all as read
    # -------------------------------------------------

    for notification in notifications:
        notification.is_read = True

    db.commit()

    return {
        "message": "All notifications marked as read",
        "agent_id": agent_id,
        "updated_count": len(notifications)
    }


# =====================================================
# DELETE AGENT NOTIFICATION
# =====================================================

@router.delete(
    "/{agent_id}/notifications/{notification_id}"
)
def delete_agent_notification(
    agent_id: int,
    notification_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete one notification belonging to an agent.
    """

    from app.models.notification import Notification

    # -------------------------------------------------
    # Check agent
    # -------------------------------------------------

    agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == agent_id
        )
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=404,
            detail="Delivery Agent not found"
        )

    # -------------------------------------------------
    # Find notification
    # -------------------------------------------------

    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.agent_id == agent_id
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    # -------------------------------------------------
    # Delete
    # -------------------------------------------------

    db.delete(notification)
    db.commit()

    return {
        "message": "Notification deleted successfully",
        "notification_id": notification_id,
        "agent_id": agent_id
    }


