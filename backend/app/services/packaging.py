def get_packaging_checklist(item_name: str):

    item = item_name.lower()

    checklist = {

        "mobile phone": [
            "Wrap the phone with bubble wrap.",
            "Include charger if available.",
            "Pack in a small sturdy box."
        ],

        "laptop": [
            "Wrap laptop with bubble wrap.",
            "Include charger.",
            "Use a padded cardboard box."
        ],

        "books": [
            "Stack books neatly.",
            "Pack in a cardboard box.",
            "Seal with tape."
        ],

        "clothes": [
            "Wash clothes before donating.",
            "Fold neatly.",
            "Pack in a clean bag."
        ],

        "spoon": [
            "Wash thoroughly.",
            "Dry completely.",
            "Pack in a sealed bag."
        ],

        "fork": [
            "Wash thoroughly.",
            "Dry completely.",
            "Pack in a sealed bag."
        ],

        "glass": [
            "Wrap each glass separately.",
            "Use bubble wrap.",
            "Label the box as FRAGILE."
        ]

    }

    return checklist.get(

        item,

        [
            "Clean the item.",
            "Pack securely.",
            "Seal the package properly."
        ]

    )