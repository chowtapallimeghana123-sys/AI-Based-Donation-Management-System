from ultralytics import YOLO
import os


model = YOLO("app/ai/models/donation_model.pt")

folder = "uploads"


for file in os.listdir(folder):

    if file.endswith("_donation.jpg"):

        path = os.path.join(folder, file)

        results = model(
            path,
            conf=0.05,
            verbose=False
        )

        detections = []

        for r in results:

            for box in r.boxes:

                label = model.names[int(box.cls[0])]
                confidence = float(box.conf[0])

                if label != "undefined":
                    detections.append(
                        f"{label}:{confidence:.2f}"
                    )


        if detections:
            print("\n" + file)
            print(detections)