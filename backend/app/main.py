from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import Base, engine

# =====================================================
# IMPORT ALL MODELS
# =====================================================

from app.models.donor import Donor
from app.models.donation import Donation
from app.models.ngo import NGO
from app.models.delivery_agent import DeliveryAgent
from app.models.notification import Notification
from app.models.demand import Demand

# =====================================================
# IMPORT ROUTERS
# =====================================================

from app.api.donation import router as donation_router
from app.api.notification import router as notification_router
from app.api.match import router as match_router
from app.api.ai import router as ai_router

# NGO
from app.api.ngo import router as ngo_router

# Donor
from app.api.donor import router as donor_router

# Delivery Agent
from app.api.delivery_agent import router as agent_router

# Admin
from app.api.admin import router as admin_router

# Demand
from app.api.demand import router as demand_router


# =====================================================
# CREATE FASTAPI APP
# =====================================================

app = FastAPI(
    title="AI Donation Management System",
    description="AI Based Donation Management System API",
    version="1.0.0",
)


# =====================================================
# CREATE DATABASE TABLES
# =====================================================

Base.metadata.create_all(bind=engine)


# =====================================================
# CORS
# =====================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=["*"],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# =====================================================
# REGISTER ROUTERS
# =====================================================

# Donation
app.include_router(donation_router)

# Notifications
app.include_router(notification_router)

# AI Object Detection
app.include_router(ai_router)

# Matching
app.include_router(match_router)

# NGO
app.include_router(ngo_router)

# Donor
app.include_router(donor_router)

# Delivery Agent
app.include_router(agent_router)

# Admin
app.include_router(admin_router)

# Demand
app.include_router(demand_router)


# =====================================================
# HEALTH CHECK
# =====================================================

@app.get("/health")
def health():
    return {
        "status": "ok",
        "message": "AI Donation Management System backend is running"
    }


# =====================================================
# ROOT
# =====================================================

@app.get("/")
def root():
    return {
        "message": "AI Donation Management System API",
        "status": "running"
    }