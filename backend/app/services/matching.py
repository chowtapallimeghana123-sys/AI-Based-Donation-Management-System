from sqlalchemy.orm import Session
import json
import numpy as np

from math import radians, sin, cos, sqrt, atan2

from app.models.ngo import NGO
from app.models.demand import Demand

from app.ai.embeddings import create_embedding


# =========================================================
# PRIORITY RANK
# =========================================================

PRIORITY_RANK = {
    "high": 3,
    "medium": 2,
    "low": 1,
}


# =========================================================
# DISTANCE CALCULATION - HAVERSINE
# =========================================================

def calculate_distance(
    lat1,
    lon1,
    lat2,
    lon2
):
    """
    Calculate distance between two geographical
    coordinates in kilometers.
    """

    R = 6371.0

    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)

    a = (
        sin(dlat / 2) ** 2
        +
        cos(radians(lat1))
        *
        cos(radians(lat2))
        *
        sin(dlon / 2) ** 2
    )

    c = 2 * atan2(
        sqrt(a),
        sqrt(1 - a)
    )

    return round(R * c, 2)


# =========================================================
# VECTOR SIMILARITY
# =========================================================

def vector_similarity(
    vector1,
    vector2
):
    """
    Calculate cosine similarity between two vectors.
    Returns a percentage between 0 and 100.
    """

    try:

        v1 = np.array(
            vector1,
            dtype=float
        )

        v2 = np.array(
            vector2,
            dtype=float
        )

        norm1 = np.linalg.norm(v1)
        norm2 = np.linalg.norm(v2)

        if norm1 == 0 or norm2 == 0:
            return 0

        score = np.dot(v1, v2) / (
            norm1 * norm2
        )

        return round(
            float(score) * 100,
            2
        )

    except Exception as error:

        print(
            "VECTOR SIMILARITY ERROR:",
            error
        )

        return 0


# =========================================================
# MATCH SCORE
# =========================================================

def calculate_match_score(
    donation,
    demand,
    ngo
):
    """
    Calculate the matching score between:
        Donation
        Demand
        NGO

    Priority is included in the score for information,
    but FINAL NGO SELECTION is based on:

        1. Priority
        2. Distance
        3. Match score
    """

    reasons = []

    score = 0

    donation_name = (
        donation.item_name
        .strip()
        .lower()
    )

    demand_name = (
        demand.item_name
        .strip()
        .lower()
    )

    donor = donation.donor


    # =====================================================
    # EXACT ITEM MATCH
    # =====================================================

    if donation_name == demand_name:

        score += 20

        reasons.append(
            "Exact item match"
        )


    # =====================================================
    # SEMANTIC SIMILARITY
    # =====================================================

    donation_vector = create_embedding(
        donation_name
    )

    similarity = 0

    if demand.embedding:

        try:

            demand_vector = json.loads(
                demand.embedding
            )

            similarity = vector_similarity(
                donation_vector,
                demand_vector
            )

        except Exception as error:

            print(
                "EMBEDDING ERROR:",
                error
            )

            similarity = 0


    if similarity >= 80:

        score += 40

        reasons.append(
            f"Strong semantic similarity ({similarity}%)"
        )

    elif similarity >= 60:

        score += 25

        reasons.append(
            f"Partial semantic similarity ({similarity}%)"
        )

    else:

        return 0, [
            "Low semantic similarity"
        ]


    # =====================================================
    # QUANTITY MATCH
    # =====================================================

    if donation.quantity >= demand.quantity:

        score += 15

        reasons.append(
            "Required quantity available"
        )

    else:

        score += 8

        reasons.append(
            "Partial quantity available"
        )


    # =====================================================
    # PRIORITY
    # =====================================================

    priority = (
        str(
            demand.priority
            if demand.priority
            else "low"
        )
        .strip()
        .lower()
    )

    priority_rank = PRIORITY_RANK.get(
        priority,
        1
    )


    if priority == "high":

        score += 15

        reasons.append(
            "High priority NGO"
        )

    elif priority == "medium":

        score += 10

        reasons.append(
            "Medium priority NGO"
        )

    else:

        score += 5

        reasons.append(
            "Low priority NGO"
        )


    # =====================================================
    # GEOGRAPHIC PROXIMITY
    # =====================================================

    distance = None

    if (
        donor is not None
        and donor.latitude is not None
        and donor.longitude is not None
        and ngo.latitude is not None
        and ngo.longitude is not None
    ):

        distance = calculate_distance(
            donor.latitude,
            donor.longitude,
            ngo.latitude,
            ngo.longitude
        )

        if distance <= 5:

            score += 10

            reasons.append(
                f"Very Near NGO ({distance} km)"
            )

        elif distance <= 20:

            score += 7

            reasons.append(
                f"Nearby NGO ({distance} km)"
            )

        elif distance <= 50:

            score += 5

            reasons.append(
                f"Within City ({distance} km)"
            )

        else:

            score += 2

            reasons.append(
                f"Far NGO ({distance} km)"
            )

    else:

        reasons.append(
            "Location unavailable"
        )


    return score, reasons


# =========================================================
# FINAL SORTING KEY
# =========================================================

def matching_sort_key(match):
    """
    FINAL NGO SELECTION RULE:

    1. Highest priority first
    2. Nearest NGO for same priority
    3. Highest match score for same priority + distance

    Example:

        NGO A -> High -> 20 km
        NGO B -> High -> 5 km
        NGO C -> Medium -> 1 km

    Result:

        NGO B selected
    """

    priority = (
        str(
            match.get(
                "priority",
                "low"
            )
        )
        .strip()
        .lower()
    )

    priority_rank = PRIORITY_RANK.get(
        priority,
        0
    )

    distance = match.get(
        "distance_km"
    )

    # NGOs without location should come last
    if distance is None:

        distance = float("inf")


    match_score = match.get(
        "match_score",
        0
    )

    return (
        -priority_rank,
        distance,
        -match_score
    )


# =========================================================
# FIND MATCHING NGOs
# =========================================================

def find_matching_ngos(
    db: Session,
    donation
):
    """
    Find all NGOs that can satisfy the donation.

    FINAL ORDER:

        High priority
            ↓
        Medium priority
            ↓
        Low priority

    Within same priority:

        Nearest NGO first

    If same priority + same distance:

        Highest match score first
    """

    demands = (
        db.query(Demand)
        .all()
    )

    results = []


    # =====================================================
    # LOOP THROUGH ALL DEMANDS
    # =====================================================

    for demand in demands:

        ngo = (
            db.query(NGO)
            .filter(
                NGO.id == demand.ngo_id
            )
            .first()
        )

        if not ngo:
            continue


        # =================================================
        # CALCULATE SCORE
        # =================================================

        score, reasons = calculate_match_score(
            donation,
            demand,
            ngo
        )

        if score == 0:
            continue


        # =================================================
        # PRIORITY
        # =================================================

        priority = (
            str(
                demand.priority
                if demand.priority
                else "low"
            )
            .strip()
            .lower()
        )

        priority_rank = PRIORITY_RANK.get(
            priority,
            1
        )


        # =================================================
        # DISTANCE
        # =================================================

        distance = None

        if (
            donation.donor is not None
            and donation.donor.latitude is not None
            and donation.donor.longitude is not None
            and ngo.latitude is not None
            and ngo.longitude is not None
        ):

            distance = calculate_distance(
                donation.donor.latitude,
                donation.donor.longitude,
                ngo.latitude,
                ngo.longitude
            )


        # =================================================
        # ADD RESULT
        # =================================================

        results.append({

            "ngo_id":
                ngo.id,

            "ngo_name":
                ngo.ngo_name,

            "item_needed":
                demand.item_name,

            "required_quantity":
                demand.quantity,

            "priority":
                demand.priority,

            "priority_rank":
                priority_rank,

            "distance_km":
                distance,

            "match_score":
                score,

            "reasons":
                reasons

        })


    # =====================================================
    # FINAL SORT
    #
    # HIGH PRIORITY
    #       ↓
    # NEAREST
    #       ↓
    # HIGHEST SCORE
    # =====================================================

    results.sort(
        key=matching_sort_key
    )


    # =====================================================
    # DEBUG OUTPUT
    # =====================================================

    print(
        "\n========== FINAL MATCH RESULTS =========="
    )

    if not results:

        print(
            "No matching NGOs found."
        )

    else:

        for index, result in enumerate(
            results,
            start=1
        ):

            print(
                f"{index}. "
                f"NGO: {result['ngo_name']} | "
                f"Priority: {result['priority']} | "
                f"Priority Rank: {result['priority_rank']} | "
                f"Distance: {result['distance_km']} km | "
                f"Score: {result['match_score']}"
            )

    print(
        "==========================================\n"
    )


    return results