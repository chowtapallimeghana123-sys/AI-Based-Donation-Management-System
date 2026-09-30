from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class NGO(Base):

    __tablename__ = "ngos"

    # =====================================================
    # PRIMARY KEY
    # =====================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # =====================================================
    # NGO DETAILS
    # =====================================================

    ngo_name = Column(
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

    address = Column(
        String,
        nullable=False
    )

    # =====================================================
    # LOCATION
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
    # PASSWORD
    # =====================================================

    password = Column(
        String,
        nullable=False
    )

    # =====================================================
    # LANGUAGE
    # =====================================================

    preferred_language = Column(
        String,
        nullable=False,
        default="en"
    )

    # =====================================================
    # RELATIONSHIPS
    # =====================================================

    demands = relationship(
        "Demand",
        back_populates="ngo",
        cascade="all, delete-orphan"
    )

    accepted_donations = relationship(
        "Donation",
        back_populates="accepted_ngo",
        foreign_keys="Donation.accepted_ngo_id"
    )

    notifications = relationship(
        "Notification",
        back_populates="ngo",
        cascade="all, delete-orphan"
    )