from fastapi import APIRouter, UploadFile, File
from app.ai.detector import detect_objects
import shutil
import os


router = APIRouter(
    prefix="/ai",
    tags=["AI Detection"]
)


UPLOAD_FOLDER = "uploads"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@router.post("/detect")
async def detect(file: UploadFile = File(...)):

    file_path = f"{UPLOAD_FOLDER}/{file.filename}"


    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)


    result = detect_objects(file_path)


    return {
        "filename": file.filename,
        "detections": result
    }