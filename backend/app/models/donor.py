
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class Donor(Base):

    __tablename__ = "donors"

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

    address = Column(
        String,
        nullable=True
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

    donations = relationship(
        "Donation",
        back_populates="donor",
        cascade="all, delete-orphan"
    )

    notifications = relationship(
        "Notification",
        back_populates="donor",
        cascade="all, delete-orphan"
    )

