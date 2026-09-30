from datetime import datetime

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.database.database import SessionLocal

from app.models.donation import Donation
from app.models.ngo import NGO

from app.services.matching import (
    find_matching_ngos,
    PRIORITY_RANK
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/match",
    tags=["Matching"]
)


# =========================================================
# DATABASE
# =========================================================

def get_db():

    db = SessionLocal()

    try:

        yield db

    finally:

        db.close()


# =========================================================
# MATCH DONATION
# =========================================================

@router.get("/{donation_id}")
def match_donation(
    donation_id: int,
    db: Session = Depends(get_db)
):

    # =====================================================
    # FIND DONATION
    # =====================================================

    donation = (
        db.query(Donation)
        .filter(
            Donation.id == donation_id
        )
        .first()
    )

    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )


    # =====================================================
    # FIND MATCHING NGOs
    # =====================================================

    try:

        matches = find_matching_ngos(
            db,
            donation
        )

    except Exception as error:

        print(
            "MATCHING ERROR:",
            repr(error)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "NGO matching failed: "
                f"{str(error)}"
            )
        )


    # =====================================================
    # NO MATCH FOUND
    # =====================================================

    if not matches:

        return {

            "donation_id":
                donation.id,

            "item_name":
                donation.item_name,

            "quantity":
                donation.quantity,

            "auto_selected":
                False,

            "selected_ngo":
                None,

            "status":
                donation.status,

            "matches":
                []

        }


    # =====================================================
    # SAFETY SORT
    #
    # The matching service already sorts the results.
    # We sort again here to make absolutely sure the
    # endpoint always follows the correct selection rule.
    # =====================================================

    def sort_key(match):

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


    matches.sort(
        key=sort_key
    )


    # =====================================================
    # ADD / UPDATE PRIORITY RANK
    # =====================================================

    for match in matches:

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

        match["priority_rank"] = (
            PRIORITY_RANK.get(
                priority,
                0
            )
        )


    # =====================================================
    # BEST MATCH
    # =====================================================

    best_match = matches[0]


    # =====================================================
    # GET SELECTED NGO ID
    # =====================================================

    selected_ngo_id = best_match.get(
        "ngo_id"
    )

    if selected_ngo_id is None:

        raise HTTPException(
            status_code=500,
            detail=(
                "Matching result does not "
                "contain NGO ID"
            )
        )


    # =====================================================
    # FIND SELECTED NGO
    # =====================================================

    selected_ngo = (
        db.query(NGO)
        .filter(
            NGO.id == selected_ngo_id
        )
        .first()
    )

    if not selected_ngo:

        raise HTTPException(
            status_code=404,
            detail="Selected NGO not found"
        )


    # =====================================================
    # AUTOMATIC NGO SELECTION
    # =====================================================

    auto_selected = False


    # =====================================================
    # ONLY SELECT IF NO NGO IS CURRENTLY SELECTED
    # =====================================================

    if donation.accepted_ngo_id is None:

        donation.accepted_ngo_id = (
            selected_ngo.id
        )

        donation.accepted_at = (
            datetime.utcnow()
        )

        donation.status = "Matched"

        db.commit()

        db.refresh(
            donation
        )

        auto_selected = True


        # =================================================
        # DEBUG
        # =================================================

        print(
            "\n========== AUTOMATIC NGO SELECTED =========="
        )

        print(
            "Donation ID:",
            donation.id
        )

        print(
            "NGO ID:",
            selected_ngo.id
        )

        print(
            "NGO Name:",
            selected_ngo.ngo_name
        )

        print(
            "Priority:",
            best_match.get(
                "priority"
            )
        )

        print(
            "Priority Rank:",
            best_match.get(
                "priority_rank"
            )
        )

        print(
            "Distance:",
            best_match.get(
                "distance_km"
            ),
            "km"
        )

        print(
            "Match Score:",
            best_match.get(
                "match_score"
            )
        )

        print(
            "============================================\n"
        )


    else:

        # =================================================
        # NGO WAS ALREADY SELECTED
        # =================================================

        auto_selected = False

        print(
            "\n========== NGO ALREADY SELECTED =========="
        )

        print(
            "Donation ID:",
            donation.id
        )

        print(
            "Existing NGO ID:",
            donation.accepted_ngo_id
        )

        print(
            "==========================================\n"
        )


    # =====================================================
    # RETURN RESPONSE
    # =====================================================

    return {

        "donation_id":
            donation.id,

        "item_name":
            donation.item_name,

        "quantity":
            donation.quantity,

        "auto_selected":
            auto_selected,

        "selected_ngo": {

            "ngo_id":
                selected_ngo.id,

            "ngo_name":
                selected_ngo.ngo_name,

            "item_needed":
                best_match.get(
                    "item_needed"
                ),

            "required_quantity":
                best_match.get(
                    "required_quantity"
                ),

            "priority":
                best_match.get(
                    "priority"
                ),

            "priority_rank":
                best_match.get(
                    "priority_rank"
                ),

            "distance_km":
                best_match.get(
                    "distance_km"
                ),

            "match_score":
                best_match.get(
                    "match_score"
                ),

            "reasons":
                best_match.get(
                    "reasons",
                    []
                )

        },

        "status":
            donation.status,

        "matches":
            matches

    }