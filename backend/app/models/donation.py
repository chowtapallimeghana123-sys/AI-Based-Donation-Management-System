
from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
    Date,
    Time,
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class Donation(Base):
    __tablename__ = "donations"

    # =====================================================
    # PRIMARY KEY
    # =====================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # =====================================================
    # DONOR
    # =====================================================

    donor_id = Column(
        Integer,
        ForeignKey("donors.id"),
        nullable=False,
        index=True
    )

    # =====================================================
    # DONATION NUMBER
    #
    # This is the ID shown to the donor.
    #
    # Example:
    #
    # Donor 1 -> Donation 1, Donation 2, Donation 3
    # Donor 2 -> Donation 1, Donation 2, Donation 3
    #
    # The database "id" above remains the internal
    # primary key.
    # =====================================================

    donation_number = Column(
        Integer,
        nullable=False
    )

    # =====================================================
    # DONATION DETAILS
    # =====================================================

    item_name = Column(
        String,
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False
    )

    condition = Column(
        String,
        nullable=False
    )

    # =====================================================
    # STATUS
    # =====================================================

    # Possible statuses:
    #
    # Submitted
    # Matched
    # Accepted
    # Packaging Notified
    # Pickup Scheduled
    # Collected
    # Delivered
    # Acknowledged
    # Cancelled
    #

    status = Column(
        String,
        default="Submitted",
        nullable=False,
        index=True
    )

    # =====================================================
    # NGO
    # =====================================================

    accepted_ngo_id = Column(
        Integer,
        ForeignKey("ngos.id"),
        nullable=True
    )

    accepted_at = Column(
        DateTime,
        nullable=True
    )

    # =====================================================
    # DELIVERY AGENT
    # =====================================================

    delivery_agent_id = Column(
        Integer,
        ForeignKey("delivery_agents.id"),
        nullable=True
    )

    # =====================================================
    # PICKUP
    # =====================================================

    pickup_date = Column(
        Date,
        nullable=True
    )

    pickup_time = Column(
        Time,
        nullable=True
    )

    # =====================================================
    # TIMESTAMPS
    # =====================================================

    collected_at = Column(
        DateTime,
        nullable=True
    )

    delivered_at = Column(
        DateTime,
        nullable=True
    )

    acknowledged_at = Column(
        DateTime,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    # =====================================================
    # CANCELLATION
    # =====================================================

    cancelled_at = Column(
        DateTime,
        nullable=True
    )

    cancellation_reason = Column(
        String,
        nullable=True
    )

    # =====================================================
    # RELATIONSHIPS
    # =====================================================

    donor = relationship(
        "Donor",
        back_populates="donations"
    )

    accepted_ngo = relationship(
        "NGO",
        back_populates="accepted_donations",
        foreign_keys=[accepted_ngo_id]
    )

    delivery_agent = relationship(
        "DeliveryAgent",
        back_populates="donations",
        foreign_keys=[delivery_agent_id]
    )

    notifications = relationship(
        "Notification",
        back_populates="donation",
        cascade="all, delete-orphan"
    )
