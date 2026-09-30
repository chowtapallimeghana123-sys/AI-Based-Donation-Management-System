
from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse

import os
import uuid
import shutil

from app.ai.detector import detect_objects


# =====================================================
# AI ROUTER
# =====================================================

router = APIRouter(
    prefix="/ai",
    tags=["AI Detection"]
)


# =====================================================
# UPLOAD FOLDER
# =====================================================

UPLOAD_FOLDER = "uploads"

os.makedirs(
    UPLOAD_FOLDER,
    exist_ok=True
)


# =====================================================
# AI OBJECT DETECTION
# =====================================================

@router.post("/detect")
async def detect_image(
    file: UploadFile = File(...)
):
    """
    Receive an image from the mobile app,
    save it temporarily,
    run YOLO object detection,
    and return detected donation items.
    """

    file_path = None

    try:

        # =================================================
        # 1. VALIDATE FILE
        # =================================================

        if file is None:
            return JSONResponse(
                status_code=400,
                content={
                    "error": "No image file received",
                    "detections": [],
                    "rejected": []
                }
            )

        if not file.filename:
            return JSONResponse(
                status_code=400,
                content={
                    "error": "Filename is missing",
                    "detections": [],
                    "rejected": []
                }
            )

        if not file.content_type:
            return JSONResponse(
                status_code=400,
                content={
                    "error": "File type could not be determined",
                    "detections": [],
                    "rejected": []
                }
            )

        # Only allow images

        if not file.content_type.startswith("image/"):

            return JSONResponse(
                status_code=400,
                content={
                    "error": "Only image files are allowed",
                    "detections": [],
                    "rejected": []
                }
            )

        # =================================================
        # 2. CREATE UNIQUE FILE NAME
        # =================================================

        original_filename = (
            file.filename
            or "donation.jpg"
        )

        # Remove unsafe path information

        original_filename = os.path.basename(
            original_filename
        )

        filename = (
            str(uuid.uuid4())
            + "_"
            + original_filename
        )

        file_path = os.path.join(
            UPLOAD_FOLDER,
            filename
        )

        # =================================================
        # 3. SAVE IMAGE TEMPORARILY
        # =================================================

        with open(
            file_path,
            "wb"
        ) as buffer:

            shutil.copyfileobj(
                file.file,
                buffer
            )

        print("")
        print("========================================")
        print("AI IMAGE RECEIVED")
        print("========================================")
        print("Filename:", original_filename)
        print("Content Type:", file.content_type)
        print("Saved File:", file_path)
        print("========================================")

        # =================================================
        # 4. CHECK FILE EXISTS
        # =================================================

        if not os.path.exists(file_path):

            raise Exception(
                "Uploaded image could not be saved"
            )

        # =================================================
        # 5. RUN YOLO DETECTION
        # =================================================

        print("")
        print("========================================")
        print("STARTING YOLO DETECTION")
        print("========================================")

        result = detect_objects(
            file_path
        )

        print("")
        print("========================================")
        print("AI DETECTION RESULT")
        print("========================================")
        print(result)
        print("========================================")

        # =================================================
        # 6. VALIDATE DETECTOR RESULT
        # =================================================

        if result is None:

            result = {
                "detections": [],
                "rejected": []
            }

        if not isinstance(
            result,
            dict
        ):

            raise Exception(
                "AI detector returned an invalid response"
            )

        # =================================================
        # 7. GET DETECTIONS
        # =================================================

        detections = result.get(
            "detections",
            []
        )

        rejected = result.get(
            "rejected",
            []
        )

        # Make sure these are lists

        if not isinstance(
            detections,
            list
        ):
            detections = []

        if not isinstance(
            rejected,
            list
        ):
            rejected = []

        # =================================================
        # 8. FINAL RESPONSE
        # =================================================

        response = {
            "detections": detections,
            "rejected": rejected
        }

        print("")
        print("========================================")
        print("SENDING AI RESPONSE")
        print("========================================")
        print(response)
        print("========================================")

        return JSONResponse(
            status_code=200,
            content=response
        )

    # =====================================================
    # HTTP ERROR
    # =====================================================

    except Exception as e:

        print("")
        print("========================================")
        print("AI DETECTION ERROR")
        print("========================================")
        print(repr(e))
        print("========================================")

        return JSONResponse(
            status_code=500,
            content={
                "error": str(e),
                "detections": [],
                "rejected": []
            }
        )

    # =====================================================
    # CLEANUP
    # =====================================================

    finally:

        if (
            file_path
            and os.path.exists(file_path)
        ):

            try:

                os.remove(
                    file_path
                )

                print(
                    "Temporary image deleted:",
                    file_path
                )

            except Exception as cleanup_error:

                print(
                    "UPLOAD CLEANUP ERROR:",
                    repr(cleanup_error)
                )

