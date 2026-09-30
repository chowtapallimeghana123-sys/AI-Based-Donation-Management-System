from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    Text,
    Date
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class Demand(Base):

    __tablename__ = "demands"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    ngo_id = Column(
        Integer,
        ForeignKey("ngos.id"),
        nullable=False
    )

    item_name = Column(
        String,
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False
    )

    priority = Column(
        String,
        default="Medium",
        nullable=False
    )

    expiry_date = Column(
        Date,
        nullable=True
    )

    embedding = Column(
        Text,
        nullable=True
    )

    # Relationship
    ngo = relationship(
        "NGO",
        back_populates="demands"
    )