from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import ai


app = FastAPI(
    title="AI Based Donation Management System",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(ai.router)


@app.get("/")
def home():
    return {
        "message": "AI Donation Backend Running"
    }


@app.get("/health")
def health():
    return {
        "status": "OK"
    }