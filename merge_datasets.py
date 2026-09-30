import os
import shutil
import yaml

BASE = "training/datasets_raw"
OUTPUT = "training/donation_dataset"

datasets = {
    "clothing": {
        "mapping": {
            0: 0,
            1: 1
        }
    },

    "electronics": {
        "mapping": {
            0: 2,
            1: 3,
            2: 4,
            3: 5
        }
    },

    "furniture": {
        "mapping": {
            0: 6,
            1: 7,
            2: 8,
            3: 9,
            4: 10
        }
    },

    "household": {
        "mapping": {
            0: 11,
            1: 12,
            2: 13
        }
    },

    "kitchen": {
        "mapping": {
            0: 14,
            1: 15,
            2: 16,
            3: 17,
            4: 18,
            5: 19,
            6: 20,
            7: 12,   # Plate duplicate
            8: 21
        }
    }
}


def copy_dataset(dataset, split):

    image_folder = os.path.join(
        BASE,
        dataset,
        split,
        "images"
    )

    label_folder = os.path.join(
        BASE,
        dataset,
        split,
        "labels"
    )

    if not os.path.exists(image_folder):
        return

    out_img = os.path.join(
        OUTPUT,
        "images",
        "train" if split == "train" else "val"
    )

    out_lbl = os.path.join(
        OUTPUT,
        "labels",
        "train" if split == "train" else "val"
    )


    for img in os.listdir(image_folder):

        if not img.endswith((".jpg",".png",".jpeg")):
            continue

        old_label = img.rsplit(".",1)[0]+".txt"

        img_src = os.path.join(image_folder,img)
        lbl_src = os.path.join(label_folder,old_label)

        img_dst = os.path.join(out_img,img)

        lbl_dst = os.path.join(out_lbl,old_label)


        shutil.copy(img_src,img_dst)


        if os.path.exists(lbl_src):

            with open(lbl_src,"r") as f:
                lines=f.readlines()


            new_lines=[]

            for line in lines:

                parts=line.strip().split()

                if len(parts)==5:

                    old_id=int(parts[0])

                    new_id=datasets[dataset]["mapping"][old_id]

                    parts[0]=str(new_id)

                    new_lines.append(
                        " ".join(parts)
                    )


            with open(lbl_dst,"w") as f:
                f.write("\n".join(new_lines))


for dataset in datasets:

    print("Processing:",dataset)

    copy_dataset(dataset,"train")
    copy_dataset(dataset,"valid")


data = {
    "train": "../images/train",
    "val": "../images/val",
    "nc":22,
    "names":[
        "JacketOff",
        "JacketOn",
        "handphone",
        "joystick",
        "laptop",
        "mouse",
        "bed",
        "bookshelf",
        "chair",
        "couch",
        "table",
        "book",
        "plate",
        "undefined",
        "Apple",
        "Banana",
        "Bottle",
        "Cup",
        "Fork",
        "Glass",
        "Knife",
        "Spoon"
    ]
}


with open(
    os.path.join(OUTPUT,"data.yaml"),
    "w"
) as f:

    yaml.dump(
        data,
        f,
        sort_keys=False
    )


print("\nDataset merge completed!")