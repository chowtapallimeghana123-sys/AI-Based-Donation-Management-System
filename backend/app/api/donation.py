from datetime import datetime, date, time
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.database import SessionLocal

from app.models.donation import Donation
from app.models.ngo import NGO
from app.models.notification import Notification
from app.models.delivery_agent import DeliveryAgent

from app.schemas.donation import (
    DonationCreate,
    DonationResponse,
)

from app.services.email_service import send_email
from app.services.packaging import get_packaging_checklist


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/donation",
    tags=["Donation"],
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
# DONOR-SPECIFIC DONATION NUMBER
# =========================================================

def get_next_donation_number(
    db: Session,
    donor_id: int,
) -> int:

    last_donation = (
        db.query(Donation)
        .filter(
            Donation.donor_id == donor_id
        )
        .order_by(
            Donation.donation_number.desc()
        )
        .first()
    )

    if not last_donation:
        return 1

    return last_donation.donation_number + 1


# =========================================================
# CREATE NOTIFICATION
# =========================================================

def create_notification(
    db: Session,
    donation_id: int,
    message: str,
    ngo_id: Optional[int] = None,
    donor_id: Optional[int] = None,
    agent_id: Optional[int] = None,
    item_name: Optional[str] = None,
    quantity: Optional[int] = None,
    priority: Optional[str] = None,
    pickup_date: Optional[str] = None,
    pickup_time: Optional[str] = None,
):

    existing = (
        db.query(Notification)
        .filter(
            Notification.donation_id == donation_id,
            Notification.message == message,
            Notification.ngo_id == ngo_id,
            Notification.donor_id == donor_id,
            Notification.agent_id == agent_id,
        )
        .first()
    )

    if existing:
        return existing

    notification = Notification(
        donation_id=donation_id,
        ngo_id=ngo_id,
        donor_id=donor_id,
        agent_id=agent_id,
        message=message,
        item_name=item_name,
        quantity=quantity,
        priority=priority,
        pickup_date=pickup_date,
        pickup_time=pickup_time,
        is_read=False,
        created_at=datetime.utcnow(),
    )

    db.add(notification)

    return notification


# =========================================================
# CREATE DONATION
# =========================================================

@router.post(
    "/create",
    response_model=DonationResponse,
)
def create_donation(
    donation: DonationCreate,
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # GENERATE DONOR-SPECIFIC NUMBER
    # -----------------------------------------------------

    donation_number = get_next_donation_number(
        db=db,
        donor_id=donation.donor_id,
    )

    # -----------------------------------------------------
    # CREATE DONATION
    # -----------------------------------------------------

    new_donation = Donation(
        donor_id=donation.donor_id,
        donation_number=donation_number,
        item_name=donation.item_name,
        quantity=donation.quantity,
        condition=donation.condition,
        status="Submitted",
    )

    db.add(new_donation)
    db.commit()
    db.refresh(new_donation)

    # -----------------------------------------------------
    # DONOR NOTIFICATION
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=new_donation.id,
        donor_id=new_donation.donor_id,
        message="Donation submitted successfully",
        item_name=new_donation.item_name,
        quantity=new_donation.quantity,
    )

    db.commit()

    return new_donation


# =========================================================
# GET ALL DONATIONS
# =========================================================

@router.get("/all")
def get_all_donations(
    db: Session = Depends(get_db),
):

    donations = (
        db.query(Donation)
        .order_by(
            Donation.created_at.desc()
        )
        .all()
    )

    result = []

    for donation in donations:

        agent = donation.delivery_agent

        result.append({

            # -------------------------------------------------
            # INTERNAL DATABASE ID
            # -------------------------------------------------

            "id": donation.id,

            # -------------------------------------------------
            # DONOR-FACING ID
            # -------------------------------------------------

            "donation_id": donation.donation_number,

            "donation_number": donation.donation_number,

            # -------------------------------------------------
            # DONOR
            # -------------------------------------------------

            "donor_id": donation.donor_id,

            # -------------------------------------------------
            # DONATION
            # -------------------------------------------------

            "item_name": donation.item_name,

            "quantity": donation.quantity,

            "condition": donation.condition,

            "status": donation.status,

            # -------------------------------------------------
            # NGO
            # -------------------------------------------------

            "accepted_ngo_id": donation.accepted_ngo_id,

            "accepted_ngo_name": (
                donation.accepted_ngo.ngo_name
                if donation.accepted_ngo
                else None
            ),

            "accepted_at": donation.accepted_at,

            # -------------------------------------------------
            # DELIVERY AGENT
            # -------------------------------------------------

            "delivery_agent_id": (
                donation.delivery_agent_id
            ),

            "delivery_agent_name": (
                agent.full_name
                if agent
                else None
            ),

            "delivery_agent_phone": (
                agent.phone
                if agent
                else None
            ),

            "delivery_agent_email": (
                agent.email
                if agent
                else None
            ),

            # -------------------------------------------------
            # PICKUP
            # -------------------------------------------------

            "pickup_date": donation.pickup_date,

            "pickup_time": donation.pickup_time,

            # -------------------------------------------------
            # TRACKING
            # -------------------------------------------------

            "collected_at": donation.collected_at,

            "delivered_at": donation.delivered_at,

            "acknowledged_at": donation.acknowledged_at,

            "created_at": donation.created_at,

            # -------------------------------------------------
            # CANCELLATION
            # -------------------------------------------------

            "cancelled_at": donation.cancelled_at,

            "cancellation_reason": (
                donation.cancellation_reason
            ),
        })

    return result


# =========================================================
# DONOR HISTORY
#
# GET /donation/donor/{donor_id}
# =========================================================

@router.get("/donor/{donor_id}")
def donor_history(
    donor_id: int,
    db: Session = Depends(get_db),
):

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

        agent = donation.delivery_agent

        result.append({

            # -------------------------------------------------
            # INTERNAL ID
            # -------------------------------------------------

            "id": donation.id,

            # -------------------------------------------------
            # DONOR-FACING ID
            # -------------------------------------------------

            "donation_id": donation.donation_number,

            "donation_number": donation.donation_number,

            # -------------------------------------------------
            # DONOR
            # -------------------------------------------------

            "donor_id": donation.donor_id,

            # -------------------------------------------------
            # DONATION
            # -------------------------------------------------

            "item_name": donation.item_name,

            "quantity": donation.quantity,

            "condition": donation.condition,

            "status": donation.status,

            # -------------------------------------------------
            # NGO
            # -------------------------------------------------

            "accepted_ngo_id": donation.accepted_ngo_id,

            "accepted_ngo_name": (
                donation.accepted_ngo.ngo_name
                if donation.accepted_ngo
                else None
            ),

            "accepted_at": donation.accepted_at,

            # -------------------------------------------------
            # DELIVERY AGENT
            # -------------------------------------------------

            "delivery_agent_id": (
                donation.delivery_agent_id
            ),

            "delivery_agent_name": (
                agent.full_name
                if agent
                else None
            ),

            "delivery_agent_phone": (
                agent.phone
                if agent
                else None
            ),

            "delivery_agent_email": (
                agent.email
                if agent
                else None
            ),

            # -------------------------------------------------
            # PICKUP
            # -------------------------------------------------

            "pickup_date": donation.pickup_date,

            "pickup_time": donation.pickup_time,

            # -------------------------------------------------
            # TRACKING
            # -------------------------------------------------

            "collected_at": donation.collected_at,

            "delivered_at": donation.delivered_at,

            "acknowledged_at": donation.acknowledged_at,

            "created_at": donation.created_at,

            # -------------------------------------------------
            # CANCELLATION
            # -------------------------------------------------

            "cancelled_at": donation.cancelled_at,

            "cancellation_reason": (
                donation.cancellation_reason
            ),
        })

    return result


# =========================================================
# DECLINE REQUEST
# =========================================================

class DonationDeclineRequest(BaseModel):

    reason: Optional[str] = "Donor changed their mind"


# =========================================================
# DECLINE / CANCEL DONATION
#
# PUT /donation/{donation_id}/decline
#
# Allowed:
# Submitted
# Matched
# Accepted
# Packaging Notified
# Pickup Scheduled
#
# Not allowed:
# Collected
# Delivered
# Acknowledged
# =========================================================

@router.put("/{donation_id}/decline")
def decline_donation(
    donation_id: int,
    request: DonationDeclineRequest = DonationDeclineRequest(),
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # FIND DONATION
    # -----------------------------------------------------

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
            detail="Donation not found",
        )

    # -----------------------------------------------------
    # ALREADY CANCELLED
    # -----------------------------------------------------

    if donation.status == "Cancelled":

        return {
            "message": "Donation has already been declined",
            "status": donation.status,
            "donation_id": donation.donation_number,
            "internal_id": donation.id,
            "cancelled_at": donation.cancelled_at,
            "cancellation_reason": (
                donation.cancellation_reason
            ),
        }

    # -----------------------------------------------------
    # CANNOT CANCEL AFTER COLLECTION
    # -----------------------------------------------------

    non_cancellable_statuses = [
        "Collected",
        "Delivered",
        "Acknowledged",
    ]

    if donation.status in non_cancellable_statuses:

        raise HTTPException(
            status_code=400,
            detail=(
                "This donation can no longer be declined "
                f"because it is already '{donation.status}'."
            ),
        )

    # -----------------------------------------------------
    # SAVE OLD INFORMATION
    # -----------------------------------------------------

    old_status = donation.status

    assigned_agent = donation.delivery_agent

    assigned_agent_id = donation.delivery_agent_id

    accepted_ngo_id = donation.accepted_ngo_id

    # -----------------------------------------------------
    # REASON
    # -----------------------------------------------------

    if request.reason and request.reason.strip():

        cancellation_reason = request.reason.strip()

    else:

        cancellation_reason = "Donor changed their mind"

    # -----------------------------------------------------
    # CANCEL DONATION
    # -----------------------------------------------------

    donation.status = "Cancelled"

    donation.cancelled_at = datetime.utcnow()

    donation.cancellation_reason = cancellation_reason

    # -----------------------------------------------------
    # RELEASE DELIVERY AGENT
    # -----------------------------------------------------

    if assigned_agent:

        assigned_agent.is_available = True

    # -----------------------------------------------------
    # DONOR NOTIFICATION
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=donation.id,
        donor_id=donation.donor_id,
        message=(
            f"Your donation '{donation.item_name}' "
            "has been declined successfully."
        ),
        item_name=donation.item_name,
        quantity=donation.quantity,
    )

    # -----------------------------------------------------
    # NGO NOTIFICATION
    # -----------------------------------------------------

    if accepted_ngo_id:

        create_notification(
            db=db,
            donation_id=donation.id,
            ngo_id=accepted_ngo_id,
            message=(
                f"Donation #{donation.donation_number} "
                f"for item '{donation.item_name}' "
                "has been cancelled by the donor."
            ),
            item_name=donation.item_name,
            quantity=donation.quantity,
            priority="High",
        )

    # -----------------------------------------------------
    # DELIVERY AGENT NOTIFICATION
    # -----------------------------------------------------

    if assigned_agent_id:

        create_notification(
            db=db,
            donation_id=donation.id,
            agent_id=assigned_agent_id,
            message=(
                f"Pickup for donation "
                f"#{donation.donation_number} "
                "has been cancelled by the donor."
            ),
            item_name=donation.item_name,
            quantity=donation.quantity,
        )

    # -----------------------------------------------------
    # COMMIT
    # -----------------------------------------------------

    db.commit()
    db.refresh(donation)

    # -----------------------------------------------------
    # DONOR EMAIL
    # -----------------------------------------------------

    try:

        if donation.donor:

            send_email(
                donation.donor.email,
                "Donation Declined",
                f"""
Hello {donation.donor.full_name},

Your donation has been successfully declined.

Donation ID:
{donation.donation_number}

Item:
{donation.item_name}

Quantity:
{donation.quantity}

Previous Status:
{old_status}

Final Status:
Cancelled

Reason:
{donation.cancellation_reason}

No further pickup or delivery will be carried out
for this donation.

Thank you.

Regards,
AI Donation Management System
""",
            )

    except Exception as error:

        print(
            "DONOR CANCELLATION EMAIL ERROR:",
            error,
        )

    # -----------------------------------------------------
    # RESPONSE
    # -----------------------------------------------------

    return {

        "message": "Donation declined successfully",

        "status": donation.status,

        "donation_id": donation.donation_number,

        "internal_id": donation.id,

        "previous_status": old_status,

        "cancelled_at": donation.cancelled_at,

        "cancellation_reason": (
            donation.cancellation_reason
        ),

        "delivery_agent_released": (
            assigned_agent_id is not None
        ),

        "ngo_notified": (
            accepted_ngo_id is not None
        ),
    }


# =========================================================
# ACCEPT / SELECT NGO
#
# PUT /donation/{donation_id}/accept?ngo_id=1
#
# NGO selection does NOT assign an agent.
#
# Flow:
#
# Donation
#     ↓
# NGO Selected
#     ↓
# Matched
#     ↓
# Pickup Scheduled
#     ↓
# Agent Assigned
# =========================================================

@router.put("/{donation_id}/accept")
def accept_donation(
    donation_id: int,
    ngo_id: int = Query(...),
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # FIND DONATION
    # -----------------------------------------------------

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
            detail="Donation not found",
        )

    # -----------------------------------------------------
    # CANCELLED DONATION
    # -----------------------------------------------------

    if donation.status == "Cancelled":

        raise HTTPException(
            status_code=400,
            detail=(
                "This donation has already been declined."
            ),
        )

    # -----------------------------------------------------
    # FIND NGO
    # -----------------------------------------------------

    ngo = (
        db.query(NGO)
        .filter(
            NGO.id == ngo_id
        )
        .first()
    )

    if not ngo:

        raise HTTPException(
            status_code=404,
            detail="NGO not found",
        )

    # -----------------------------------------------------
    # SAME NGO ALREADY ACCEPTED
    # -----------------------------------------------------

    if (
        donation.accepted_ngo_id == ngo.id
        and donation.status in [
            "Matched",
            "Accepted",
            "Packaging Notified",
            "Pickup Scheduled",
            "Collected",
            "Delivered",
            "Acknowledged",
        ]
    ):

        return {

            "message": (
                "Donation already confirmed "
                "with this NGO"
            ),

            "status": donation.status,

            "donation_id": (
                donation.donation_number
            ),

            "internal_id": donation.id,

            "ngo_id": ngo.id,

            "ngo_name": ngo.ngo_name,

            "delivery_agent_id": (
                donation.delivery_agent_id
            ),

            "pickup_date": donation.pickup_date,

            "pickup_time": donation.pickup_time,
        }

    # -----------------------------------------------------
    # ANOTHER NGO ALREADY SELECTED
    # -----------------------------------------------------

    if (
        donation.accepted_ngo_id is not None
        and donation.accepted_ngo_id != ngo.id
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                "Donation has already been selected "
                "by another NGO."
            ),
        )

    # -----------------------------------------------------
    # SELECT NGO
    # -----------------------------------------------------

    donation.accepted_ngo_id = ngo.id

    donation.accepted_at = datetime.utcnow()

    donation.status = "Matched"

    # -----------------------------------------------------
    # DONOR NOTIFICATION
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=donation.id,
        donor_id=donation.donor_id,
        message=(
            f"Your donation '{donation.item_name}' "
            f"has been confirmed with "
            f"{ngo.ngo_name}."
        ),
        item_name=donation.item_name,
        quantity=donation.quantity,
    )

    # -----------------------------------------------------
    # NGO NOTIFICATION
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=donation.id,
        ngo_id=ngo.id,
        message=(
            f"Donation selected for {ngo.ngo_name}. "
            f"Item: {donation.item_name}. "
            f"Quantity: {donation.quantity}."
        ),
        item_name=donation.item_name,
        quantity=donation.quantity,
        priority="High",
    )

    db.commit()
    db.refresh(donation)

    # -----------------------------------------------------
    # DONOR EMAIL
    # -----------------------------------------------------

    try:

        if donation.donor:

            send_email(
                donation.donor.email,
                "Donation Confirmed",
                f"""
Hello {donation.donor.full_name},

Your donation has been successfully confirmed.

Donation ID:
{donation.donation_number}

Item:
{donation.item_name}

Quantity:
{donation.quantity}

NGO:
{ngo.ngo_name}

Status:
Donation Confirmed

The delivery agent and pickup will be arranged
separately by the NGO/management system.

Please keep your donation ready.

Regards,
AI Donation Management System
""",
            )

    except Exception as error:

        print(
            "DONOR EMAIL ERROR:",
            error,
        )

    # -----------------------------------------------------
    # RESPONSE
    # -----------------------------------------------------

    return {

        "message": (
            "Donation confirmed with NGO successfully"
        ),

        "status": donation.status,

        "donation_id": donation.donation_number,

        "internal_id": donation.id,

        "ngo_id": ngo.id,

        "ngo_name": ngo.ngo_name,

        "delivery_agent_assigned": False,

        "pickup_scheduled": False,
    }


# =========================================================
# UPDATE / SELECT NGO
#
# PUT /donation/update/{donation_id}?ngo_id=1
# =========================================================

@router.put("/update/{donation_id}")
def update_donation(
    donation_id: int,
    ngo_id: int = Query(...),
    db: Session = Depends(get_db),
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
            detail="Donation not found",
        )

    if donation.status == "Cancelled":

        raise HTTPException(
            status_code=400,
            detail=(
                "This donation has already been declined."
            ),
        )

    ngo = (
        db.query(NGO)
        .filter(
            NGO.id == ngo_id
        )
        .first()
    )

    if not ngo:

        raise HTTPException(
            status_code=404,
            detail="NGO not found",
        )

    if (
        donation.accepted_ngo_id is not None
        and donation.accepted_ngo_id != ngo.id
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                "Donation has already been selected "
                "by another NGO."
            ),
        )

    donation.accepted_ngo_id = ngo.id

    donation.accepted_at = datetime.utcnow()

    donation.status = "Matched"

    create_notification(
        db=db,
        donation_id=donation.id,
        ngo_id=ngo.id,
        message="newDonationAvailable",
        item_name=donation.item_name,
        quantity=donation.quantity,
        priority="High",
    )

    create_notification(
        db=db,
        donation_id=donation.id,
        donor_id=donation.donor_id,
        message=(
            f"Your donation '{donation.item_name}' "
            f"has been confirmed for "
            f"{ngo.ngo_name}."
        ),
        item_name=donation.item_name,
        quantity=donation.quantity,
    )

    db.commit()
    db.refresh(donation)

    return {

        "message": "NGO selected successfully",

        "donation_id": donation.donation_number,

        "internal_id": donation.id,

        "ngo_id": ngo.id,

        "ngo_name": ngo.ngo_name,

        "status": donation.status,
    }


# =========================================================
# MANUAL PICKUP SCHEDULE
#
# Agent is assigned here.
# =========================================================

@router.put("/schedule/{donation_id}")
def schedule_pickup(
    donation_id: int,
    pickup_date: date = Query(...),
    pickup_time: time = Query(...),
    delivery_agent_id: int = Query(...),
    db: Session = Depends(get_db),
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
            detail="Donation not found",
        )

    if donation.status == "Cancelled":

        raise HTTPException(
            status_code=400,
            detail=(
                "This donation has already been declined."
            ),
        )

    # -----------------------------------------------------
    # NGO REQUIRED
    # -----------------------------------------------------

    if not donation.accepted_ngo_id:

        raise HTTPException(
            status_code=400,
            detail=(
                "Please select an NGO before "
                "scheduling pickup."
            ),
        )

    # -----------------------------------------------------
    # FIND AGENT
    # -----------------------------------------------------

    delivery_agent = (
        db.query(DeliveryAgent)
        .filter(
            DeliveryAgent.id == delivery_agent_id
        )
        .first()
    )

    if not delivery_agent:

        raise HTTPException(
            status_code=404,
            detail="Delivery agent not found",
        )

    # -----------------------------------------------------
    # AGENT AVAILABILITY
    # -----------------------------------------------------

    if (
        not delivery_agent.is_available
        and donation.delivery_agent_id
        != delivery_agent.id
    ):

        raise HTTPException(
            status_code=409,
            detail=(
                "Selected delivery agent is "
                "currently unavailable."
            ),
        )

    # -----------------------------------------------------
    # RELEASE OLD AGENT
    # -----------------------------------------------------

    old_agent = None

    if (
        donation.delivery_agent_id
        and donation.delivery_agent_id
        != delivery_agent.id
    ):

        old_agent = (
            db.query(DeliveryAgent)
            .filter(
                DeliveryAgent.id
                == donation.delivery_agent_id
            )
            .first()
        )

        if old_agent:

            old_agent.is_available = True

    # -----------------------------------------------------
    # ASSIGN AGENT
    # -----------------------------------------------------

    donation.pickup_date = pickup_date

    donation.pickup_time = pickup_time

    donation.delivery_agent_id = delivery_agent.id

    donation.status = "Pickup Scheduled"

    delivery_agent.is_available = False

    # -----------------------------------------------------
    # DONOR NOTIFICATION
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=donation.id,
        donor_id=donation.donor_id,
        message=(
            f"Pickup scheduled for "
            f"{pickup_date.strftime('%d-%m-%Y')} "
            f"at "
            f"{pickup_time.strftime('%I:%M %p')}."
        ),
        item_name=donation.item_name,
        quantity=donation.quantity,
        pickup_date=str(pickup_date),
        pickup_time=str(pickup_time),
    )

    # -----------------------------------------------------
    # NGO NOTIFICATION
    # -----------------------------------------------------

    if donation.accepted_ngo_id:

        create_notification(
            db=db,
            donation_id=donation.id,
            ngo_id=donation.accepted_ngo_id,
            message=(
                f"Pickup scheduled for "
                f"{pickup_date.strftime('%d-%m-%Y')} "
                f"at "
                f"{pickup_time.strftime('%I:%M %p')}. "
                f"Delivery Agent: "
                f"{delivery_agent.full_name}."
            ),
            item_name=donation.item_name,
            quantity=donation.quantity,
            pickup_date=str(pickup_date),
            pickup_time=str(pickup_time),
        )

    # -----------------------------------------------------
    # AGENT NOTIFICATION
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=donation.id,
        agent_id=delivery_agent.id,
        message="newPickupAssigned",
        item_name=donation.item_name,
        quantity=donation.quantity,
        pickup_date=str(pickup_date),
        pickup_time=str(pickup_time),
    )

    db.commit()
    db.refresh(donation)

    return {

        "message": "Pickup scheduled successfully",

        "status": donation.status,

        "donation_id": donation.donation_number,

        "internal_id": donation.id,

        "delivery_agent": {

            "id": delivery_agent.id,

            "full_name": delivery_agent.full_name,

            "phone": delivery_agent.phone,

            "email": delivery_agent.email,
        },

        "pickup": {

            "date": str(pickup_date),

            "time": pickup_time.strftime(
                "%H:%M:%S"
            ),
        },
    }


# =========================================================
# PACKAGING NOTIFICATION
# =========================================================

@router.put("/{donation_id}/packaging")
def packaging_notify(
    donation_id: int,
    db: Session = Depends(get_db),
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
            detail="Donation not found",
        )

    if donation.status == "Cancelled":

        raise HTTPException(
            status_code=400,
            detail=(
                "This donation has already been declined."
            ),
        )

    if donation.status == "Packaging Notified":

        return {

            "message": (
                "Packaging notification "
                "already sent"
            ),

            "status": donation.status,

            "donation_id": donation.donation_number,
        }

    donation.status = "Packaging Notified"

    create_notification(
        db=db,
        donation_id=donation.id,
        donor_id=donation.donor_id,
        message="packagingNotification",
        item_name=donation.item_name,
        quantity=donation.quantity,
    )

    db.commit()

    return {

        "message": "Packaging notification sent",

        "status": donation.status,

        "donation_id": donation.donation_number,
    }


# =========================================================
# COLLECT DONATION
# =========================================================

@router.put("/{donation_id}/collect")
def collect(
    donation_id: int,
    db: Session = Depends(get_db),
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
            detail="Donation not found",
        )

    if donation.status == "Cancelled":

        raise HTTPException(
            status_code=400,
            detail="Donation has been cancelled.",
        )

    if donation.status == "Collected":

        return {

            "message":
                "Donation already collected",

            "status":
                donation.status,

            "donation_id":
                donation.donation_number,
        }

    if donation.status != "Pickup Scheduled":

        raise HTTPException(
            status_code=400,
            detail=(
                "Donation cannot be collected. "
                f"Current status is "
                f"'{donation.status}'."
            ),
        )

    donation.status = "Collected"

    donation.collected_at = datetime.utcnow()

    # -----------------------------------------------------
    # DONOR
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=donation.id,
        donor_id=donation.donor_id,
        message="donationCollected",
        item_name=donation.item_name,
        quantity=donation.quantity,
    )

    # -----------------------------------------------------
    # NGO
    # -----------------------------------------------------

    if donation.accepted_ngo_id:

        create_notification(
            db=db,
            donation_id=donation.id,
            ngo_id=donation.accepted_ngo_id,
            message="donationCollected",
            item_name=donation.item_name,
            quantity=donation.quantity,
        )

    # -----------------------------------------------------
    # AGENT
    # -----------------------------------------------------

    if donation.delivery_agent_id:

        create_notification(
            db=db,
            donation_id=donation.id,
            agent_id=donation.delivery_agent_id,
            message="donationCollected",
            item_name=donation.item_name,
            quantity=donation.quantity,
        )

    # -----------------------------------------------------
    # EMAIL
    # -----------------------------------------------------

    try:

        if donation.donor:

            send_email(
                donation.donor.email,
                "Donation Collected",
                f"""
Hello {donation.donor.full_name},

Your donation "{donation.item_name}"
has been collected successfully.

Donation ID:
{donation.donation_number}

Thank you for your valuable contribution.

Regards,
AI Donation Management System
""",
            )

    except Exception as error:

        print(
            "EMAIL ERROR:",
            error,
        )

    db.commit()
    db.refresh(donation)

    return {

        "message":
            "Donation collected successfully",

        "status":
            donation.status,

        "donation_id":
            donation.donation_number,
    }


# =========================================================
# DELIVER DONATION
# =========================================================

@router.put("/{donation_id}/deliver")
def deliver(
    donation_id: int,
    db: Session = Depends(get_db),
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
            detail="Donation not found",
        )

    if donation.status == "Cancelled":

        raise HTTPException(
            status_code=400,
            detail="Donation has been cancelled.",
        )

    if donation.status == "Delivered":

        return {

            "message":
                "Donation already delivered",

            "status":
                donation.status,

            "donation_id":
                donation.donation_number,
        }

    if donation.status != "Collected":

        raise HTTPException(
            status_code=400,
            detail=(
                "Donation cannot be marked "
                "as delivered. "
                f"Current status is "
                f"'{donation.status}'."
            ),
        )

    donation.status = "Delivered"

    donation.delivered_at = datetime.utcnow()

    # -----------------------------------------------------
    # DONOR
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=donation.id,
        donor_id=donation.donor_id,
        message="donationDelivered",
        item_name=donation.item_name,
        quantity=donation.quantity,
    )

    # -----------------------------------------------------
    # NGO
    # -----------------------------------------------------

    if donation.accepted_ngo_id:

        create_notification(
            db=db,
            donation_id=donation.id,
            ngo_id=donation.accepted_ngo_id,
            message="donationDelivered",
            item_name=donation.item_name,
            quantity=donation.quantity,
        )

    # -----------------------------------------------------
    # AGENT
    # -----------------------------------------------------

    if donation.delivery_agent_id:

        create_notification(
            db=db,
            donation_id=donation.id,
            agent_id=donation.delivery_agent_id,
            message="donationDelivered",
            item_name=donation.item_name,
            quantity=donation.quantity,
        )

    # -----------------------------------------------------
    # EMAIL
    # -----------------------------------------------------

    try:

        if donation.donor:

            send_email(
                donation.donor.email,
                "Donation Delivered",
                f"""
Hello {donation.donor.full_name},

Your donation "{donation.item_name}"
has reached the NGO successfully.

Donation ID:
{donation.donation_number}

Thank you for helping people in need.

Regards,
AI Donation Management System
""",
            )

    except Exception as error:

        print(
            "EMAIL ERROR:",
            error,
        )

    db.commit()
    db.refresh(donation)

    return {

        "message":
            "Donation delivered successfully",

        "status":
            donation.status,

        "donation_id":
            donation.donation_number,
    }


# =========================================================
# ACKNOWLEDGE DONATION
# =========================================================

@router.put("/{donation_id}/acknowledge")
def acknowledge(
    donation_id: int,
    db: Session = Depends(get_db),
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
            detail="Donation not found",
        )

    # -----------------------------------------------------
    # ALREADY ACKNOWLEDGED
    # -----------------------------------------------------

    if donation.status == "Acknowledged":

        return {

            "message":
                "Donation already acknowledged",

            "status":
                donation.status,

            "donation_id":
                donation.donation_number,

            "delivery_agent_id":
                donation.delivery_agent_id,
        }

    # -----------------------------------------------------
    # MUST BE DELIVERED
    # -----------------------------------------------------

    if donation.status != "Delivered":

        raise HTTPException(
            status_code=400,
            detail=(
                "Donation cannot be acknowledged. "
                f"Current status is "
                f"'{donation.status}'. "
                "The donation must be delivered first."
            ),
        )

    # -----------------------------------------------------
    # AGENT
    # -----------------------------------------------------

    delivery_agent = donation.delivery_agent

    agent_id = donation.delivery_agent_id

    # -----------------------------------------------------
    # STATUS
    # -----------------------------------------------------

    donation.status = "Acknowledged"

    donation.acknowledged_at = datetime.utcnow()

    # -----------------------------------------------------
    # MAKE AGENT AVAILABLE
    # -----------------------------------------------------

    if delivery_agent:

        delivery_agent.is_available = True

    # -----------------------------------------------------
    # DONOR NOTIFICATION
    # -----------------------------------------------------

    create_notification(
        db=db,
        donation_id=donation.id,
        donor_id=donation.donor_id,
        message="donationCompleted",
        item_name=donation.item_name,
        quantity=donation.quantity,
    )

    # -----------------------------------------------------
    # AGENT NOTIFICATION
    # -----------------------------------------------------

    if agent_id:

        create_notification(
            db=db,
            donation_id=donation.id,
            agent_id=agent_id,
            message="donationReceivedAcknowledged",
            item_name=donation.item_name,
            quantity=donation.quantity,
        )

    # -----------------------------------------------------
    # EMAIL TO DONOR
    # -----------------------------------------------------

    try:

        if donation.donor:

            send_email(
                donation.donor.email,
                "Donation Completed",
                f"""
Hello {donation.donor.full_name},

Your donation process has been completed successfully.

Donation ID:
{donation.donation_number}

Item:
{donation.item_name}

Final Status:
Acknowledged

Thank you for making a difference.

Regards,
AI Donation Management System
""",
            )

    except Exception as error:

        print(
            "DONOR EMAIL ERROR:",
            error,
        )

    # -----------------------------------------------------
    # EMAIL TO AGENT
    # -----------------------------------------------------

    if delivery_agent:

        try:

            send_email(
                delivery_agent.email,
                "Donation Received and Acknowledged",
                f"""
Hello {delivery_agent.full_name},

The NGO has received and acknowledged
the donation you delivered.

Donation ID:
{donation.donation_number}

Item:
{donation.item_name}

Quantity:
{donation.quantity}

Final Status:
Acknowledged

Your delivery assignment is now completed.

You are now available for a new delivery assignment.

Thank you for your service.

Regards,
AI Donation Management System
""",
            )

        except Exception as error:

            print(
                "AGENT EMAIL ERROR:",
                error,
            )

    # -----------------------------------------------------
    # COMMIT
    # -----------------------------------------------------

    db.commit()
    db.refresh(donation)

    return {

        "message": (
            "Donation acknowledged successfully. "
            "Delivery agent has been notified."
        ),

        "status": donation.status,

        "donation_id": donation.donation_number,

        "internal_id": donation.id,

        "acknowledged_at": donation.acknowledged_at,

        "delivery_agent": {

            "id": (
                delivery_agent.id
                if delivery_agent
                else None
            ),

            "full_name": (
                delivery_agent.full_name
                if delivery_agent
                else None
            ),

            "phone": (
                delivery_agent.phone
                if delivery_agent
                else None
            ),

            "email": (
                delivery_agent.email
                if delivery_agent
                else None
            ),

            "available": (
                delivery_agent.is_available
                if delivery_agent
                else None
            ),
        },

        "notification":
            "donationReceivedAcknowledged",
    }


# =========================================================
# PACKAGING CHECKLIST
# =========================================================

@router.get("/packaging/{donation_id}")
def packaging(
    donation_id: int,
    db: Session = Depends(get_db),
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
            detail="Donation not found",
        )

    return {

        "donation_id":
            donation.donation_number,

        "internal_id":
            donation.id,

        "item_name":
            donation.item_name,

        "checklist":
            get_packaging_checklist(
                donation.item_name
            ),
    }