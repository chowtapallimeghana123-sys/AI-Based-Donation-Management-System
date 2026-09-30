from ultralytics import YOLO
import os


BASE_DIR = os.path.dirname(__file__)


DONATION_MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "donation_model.pt"
)


YOLO_MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "yolo11s.pt"
)


print("\n===================================")
print("Loading Donation Model...")
print(DONATION_MODEL_PATH)

print("\nLoading YOLO Model...")
print(YOLO_MODEL_PATH)

print("===================================\n")


donation_model = YOLO(DONATION_MODEL_PATH)
yolo_model = YOLO(YOLO_MODEL_PATH)



MIN_CONFIDENCE = 0.20
YOLO_CONFIDENCE = 0.35
IMAGE_SIZE = 640



IGNORE_CLASSES = {
    "undefined",
    "background"
}



REJECT_CLASSES = {
   "person",
    "dog",
    "cat",
    "bird",
    "horse",
    "cow",
    "sheep",
    "elephant",
    "bear",
    "zebra",
    "giraffe",

    "car",
    "bus",
    "truck",
    "motorcycle",
    "bicycle",
    "train",
    "airplane",
    "boat"

}



CUSTOM_NAME_MAP = {

    "handphone": "Mobile Phone",
    "joystick": "Joystick",
    "laptop": "Laptop",
    "mouse": "Computer Mouse",

    "book": "Books",
    "bookshelf": "Bookshelf",

    "chair": "Chair",
    "table": "Table",
    "couch": "Sofa",
    "bed": "Bed",

    "Bottle": "Bottle",
    "Cup": "Cup",
    "Fork": "Fork",
    "Knife": "Knife",
    "Spoon": "Spoon",
    "Glass": "Glass",

    "Apple": "Apple",
    "Banana": "Banana",
    "plate": "Plate",

    "JacketOn": "Jacket",
    "JacketOff": "Jacket"

}



YOLO_MAP = {

    "cell phone": "Mobile Phone",
    "laptop": "Laptop",
    "mouse": "Computer Mouse",

    "book": "Books",

    "chair": "Chair",
    "dining table": "Table",
    "couch": "Sofa",
    "bed": "Bed",

    "bottle": "Bottle",
    "cup": "Cup",

    "fork": "Fork",
    "knife": "Knife",
    "spoon": "Spoon",

    "banana": "Banana",
    "apple": "Apple"

}




def create_box(box):

    x1,y1,x2,y2 = box

    return [

        int(x1),
        int(y1),
        int(x2),
        int(y2)

    ]





def detect_objects(image_path):


    detections = []

    rejected = []



    print("\nScanning:",image_path)



    # ================================
    # CUSTOM MODEL
    # ================================


    results = donation_model.predict(

        image_path,

        imgsz=IMAGE_SIZE,

        conf=MIN_CONFIDENCE,

        verbose=False

    )



    for result in results:


        for box in result.boxes:


            cls = int(box.cls[0])

            raw = donation_model.names[cls]


            conf = float(box.conf[0])



            if raw in IGNORE_CLASSES:

                continue



            label = CUSTOM_NAME_MAP.get(raw)



            if label:


                detections.append({

                    "item":label,

                    "quantity":1,

                    "confidence":round(conf,2),

                    "box":create_box(
                        box.xyxy[0].tolist()
                    )

                })




    # ================================
    # YOLO MODEL
    # ================================


    results = yolo_model.predict(

        image_path,

        imgsz=IMAGE_SIZE,

        conf=YOLO_CONFIDENCE,

        verbose=False

    )



    for result in results:


        for box in result.boxes:


            cls=int(box.cls[0])


            raw=yolo_model.names[cls]


            conf=float(box.conf[0])



            coordinates=create_box(
                box.xyxy[0].tolist()
            )



            if raw in REJECT_CLASSES:


                rejected.append({

                    "item":raw,

                    "confidence":round(conf,2),

                    "message":
                    f"{raw} cannot be donated",

                    "box":coordinates

                })


                continue




            label=YOLO_MAP.get(raw)



            if label is None:

                continue




            exists=False


            for item in detections:


                if item["item"]==label:

                    exists=True

                    break



            if not exists:


                detections.append({

                    "item":label,

                    "quantity":1,

                    "confidence":round(conf,2),

                    "box":coordinates

                })





    # ================================
    # GROUP QUANTITY
    # ================================


    grouped={}



    for item in detections:


        name=item["item"]


        if name not in grouped:


            grouped[name]=item



        else:


            grouped[name]["quantity"] += 1



    detections=list(grouped.values())




    print("\nGREEN BOX ITEMS")

    for d in detections:

        print(d)



    print("\nRED BOX ITEMS")

    for r in rejected:

        print(r)



    return {


        "detections":detections,


        "rejected":rejected


    }