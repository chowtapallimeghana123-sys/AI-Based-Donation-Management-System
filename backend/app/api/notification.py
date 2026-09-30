
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.notification import Notification


router = APIRouter(
    prefix="/notification",
    tags=["Notification"]
)


# =====================================================
# DONOR NOTIFICATIONS
# =====================================================

@router.get("/donor/{donor_id}")
def get_donor_notifications(
    donor_id: int,
    db: Session = Depends(get_db)
):
    notifications = (
        db.query(Notification)
        .filter(
            Notification.donor_id == donor_id
        )
        .order_by(
            Notification.created_at.desc()
        )
        .all()
    )

    return notifications


# =====================================================
# NGO NOTIFICATIONS
# =====================================================

@router.get("/ngo/{ngo_id}")
def get_ngo_notifications(
    ngo_id: int,
    db: Session = Depends(get_db)
):
    notifications = (
        db.query(Notification)
        .filter(
            Notification.ngo_id == ngo_id
        )
        .order_by(
            Notification.created_at.desc()
        )
        .all()
    )

    return notifications


# =====================================================
# DELIVERY AGENT NOTIFICATIONS
# =====================================================

@router.get("/agent/{agent_id}")
def get_agent_notifications(
    agent_id: int,
    db: Session = Depends(get_db)
):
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

    return notifications


# =====================================================
# MARK NOTIFICATION AS READ
# =====================================================

@router.put("/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db)
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    notification.is_read = True

    db.commit()
    db.refresh(notification)

    return {
        "message": "Notification marked as read",
        "notification_id": notification.id,
        "is_read": notification.is_read
    }


# =====================================================
# DELETE NOTIFICATION
# =====================================================

@router.delete("/{notification_id}")
def delete_notification(
    notification_id: int,
    db: Session = Depends(get_db)
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    db.delete(notification)
    db.commit()

    return {
        "message": "Notification deleted successfully",
        "notification_id": notification_id
    }

