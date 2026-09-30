from fastapi import APIRouter, UploadFile, File
import shutil
import os
import uuid

from app.ai.detector import detect_objects


router = APIRouter(
    prefix="/ai",
    tags=["AI"]
)


UPLOAD_DIR = "uploads"

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True
)



@router.post("/detect")
async def detect(
    file: UploadFile = File(...)
):

    file_name = (
        str(uuid.uuid4())
        +
        "_"
        +
        file.filename
    )


    file_path = os.path.join(
        UPLOAD_DIR,
        file_name
    )


    with open(file_path, "wb") as buffer:

        shutil.copyfileobj(
            file.file,
            buffer
        )


    result = detect_objects(
        file_path
    )


    return result