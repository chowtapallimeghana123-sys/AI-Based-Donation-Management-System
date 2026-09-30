from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime

from app.database import Base


class Notification(Base):

    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    ngo_id = Column(
        Integer,
        ForeignKey("ngos.id")
    )

    donation_id = Column(
        Integer,
        ForeignKey("donation_items.id")
    )

    message = Column(String)

    is_read = Column(
        Boolean,
        default=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )


    ngo = relationship("NGO")
    donation = relationship("DonationItem")