from ultralytics import YOLO
import os


MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "models",
    "donation_model.pt"
)

model = YOLO(MODEL_PATH)


def detect_objects(image_path):

    results = model(image_path)

    detections = []

    for result in results:
        boxes = result.boxes

        for box in boxes:

            class_id = int(box.cls[0])
            confidence = float(box.conf[0])

            name = model.names[class_id]
        detections.append({

"name": name,

"confidence": float(confidence),

"x1": int(box[0]),

"y1": int(box[1]),

"x2": int(box[2]),

"y2": int(box[3])

})

    return detections