
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    Float,
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class DeliveryAgent(Base):

    __tablename__ = "delivery_agents"

    # =====================================================
    # PRIMARY KEY
    # =====================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # =====================================================
    # BASIC DETAILS
    # =====================================================

    full_name = Column(
        String,
        nullable=False
    )

    email = Column(
        String,
        unique=True,
        nullable=False,
        index=True
    )

    phone = Column(
        String,
        nullable=False
    )

    password = Column(
        String,
        nullable=False
    )

    # =====================================================
    # ONLINE / OFFLINE STATUS
    # =====================================================
    #
    # Controlled by the delivery agent.
    #
    # True  -> Agent is online and can receive donations
    # False -> Agent is offline and cannot receive new
    #          donations
    #
    # =====================================================

    is_online = Column(
        Boolean,
        default=True,
        nullable=False
    )

    # =====================================================
    # CAPACITY / AVAILABILITY
    # =====================================================
    #
    # Controlled by the automatic assignment system.
    #
    # True  -> Agent has room for more donations
    # False -> Agent has reached 10 active donations
    #
    # =====================================================

    is_available = Column(
        Boolean,
        default=True,
        nullable=False
    )

    # =====================================================
    # LIVE LOCATION
    # =====================================================

    latitude = Column(
        Float,
        nullable=True
    )

    longitude = Column(
        Float,
        nullable=True
    )

    # =====================================================
    # DONATIONS
    # =====================================================

    donations = relationship(
        "Donation",
        back_populates="delivery_agent",
        foreign_keys="Donation.delivery_agent_id"
    )

    # =====================================================
    # NOTIFICATIONS
    # =====================================================

    notifications = relationship(
        "Notification",
        back_populates="delivery_agent",
        cascade="all, delete-orphan"
    )

