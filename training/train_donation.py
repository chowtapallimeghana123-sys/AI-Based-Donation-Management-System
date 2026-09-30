from ultralytics import YOLO

model = YOLO("yolov8n.pt")

model.train(
    data="donation_dataset/data.yaml",
    epochs=10,
    imgsz=416,
    batch=16,
    name="donation_model",
    project="models",
    patience=5
)

print("Training completed!")