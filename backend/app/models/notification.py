from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    ForeignKey,
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class Notification(Base):
    __tablename__ = "notification"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    donation_id = Column(
        Integer,
        ForeignKey("donations.id", ondelete="CASCADE"),
        nullable=True
    )

    donor_id = Column(
        Integer,
        ForeignKey("donors.id", ondelete="CASCADE"),
        nullable=True
    )

    ngo_id = Column(
        Integer,
        ForeignKey("ngos.id", ondelete="CASCADE"),
        nullable=True
    )

    agent_id = Column(
        Integer,
        ForeignKey("delivery_agents.id", ondelete="CASCADE"),
        nullable=True
    )

    message = Column(
        String,
        nullable=False
    )

    item_name = Column(
        String,
        nullable=True
    )

    quantity = Column(
        Integer,
        nullable=True
    )

    priority = Column(
        String,
        nullable=True
    )

    pickup_date = Column(
        String,
        nullable=True
    )

    pickup_time = Column(
        String,
        nullable=True
    )

    is_read = Column(
        Boolean,
        default=False,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    # -----------------------------
    # RELATIONSHIPS
    # -----------------------------

    donation = relationship(
        "Donation",
        back_populates="notifications"
    )

    donor = relationship(
        "Donor",
        back_populates="notifications"
    )

    ngo = relationship(
        "NGO",
        back_populates="notifications"
    )

    delivery_agent = relationship(
        "DeliveryAgent",
        back_populates="notifications"
    )