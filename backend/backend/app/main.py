from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.donor import router as donor_router
from app.api.ngo import router as ngo_router
from app.api.donation import router as donation_router
from app.api.ai import router as ai_router
from app.api.demand import router as demand_router
from app.api.notification import router as notification_router

app = FastAPI(
    title="AI Donation Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(donor_router)
app.include_router(ngo_router)
app.include_router(donation_router)
app.include_router(ai_router)
app.include_router(demand_router)
app.include_router(notification_router)

@app.get("/")
def home():
    return {"message": "AI Donation Management System"}

@app.get("/health")
def health():
    return {"status": "running"}