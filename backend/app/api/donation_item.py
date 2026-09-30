from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app.database.database import get_db

from app.models.donation import Donation
from app.schemas.donation import DonationCreate

from app.services.matching import find_matching_ngos


router = APIRouter(
    prefix="/donation",
    tags=["Donation"]
)



# ======================================
# CREATE DONATION
# ======================================

@router.post("/create")
def create_donation(
    donation: DonationCreate,
    db: Session = Depends(get_db)
):

    new_donation = Donation(

        donor_id = donation.donor_id,

        item_name = donation.item_name,

        quantity = donation.quantity,

        condition = donation.condition,

        status = "Pending"

    )


    db.add(new_donation)

    db.commit()

    db.refresh(new_donation)



    return {

        "id": new_donation.id,

        "donor_id": new_donation.donor_id,

        "item_name": new_donation.item_name,

        "quantity": new_donation.quantity,

        "condition": new_donation.condition,

        "status": new_donation.status

    }





# ======================================
# GET ALL DONATIONS
# ======================================

@router.get("/all")
def get_all_donations(
    db:Session = Depends(get_db)
):

    donations = db.query(
        Donation
    ).all()


    return donations






# ======================================
# GET MATCHING NGOs
# ======================================

@router.get("/match/{donation_id}")
def match_ngos(
    donation_id:int,
    db:Session = Depends(get_db)
):


    donation = db.query(
        Donation
    ).filter(
        Donation.id == donation_id
    ).first()



    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )



    matches = find_matching_ngos(
        db,
        donation
    )



    return {

        "donation_id": donation_id,

        "matches": matches

    }





# ======================================
# SELECT NGO BY DONOR
# ======================================

@router.put("/update/{donation_id}")
def select_ngo(
    donation_id:int,
    ngo_id:int,
    status:str="Waiting for NGO Approval",
    db:Session = Depends(get_db)
):


    donation = db.query(
        Donation
    ).filter(
        Donation.id == donation_id
    ).first()



    if not donation:

        raise HTTPException(

            status_code=404,

            detail="Donation not found"

        )



    donation.accepted_ngo_id = ngo_id


    donation.status = status



    db.commit()

    db.refresh(donation)



    return {

        "message":
        "NGO selected successfully",


        "donation_id":
        donation.id,


        "ngo_id":
        donation.accepted_ngo_id,


        "status":
        donation.status

    }





# ======================================
# NGO ACCEPT DONATION
# ======================================

@router.put("/{donation_id}/accept")
def accept_donation(
    donation_id:int,
    db:Session = Depends(get_db)
):


    donation=db.query(
        Donation
    ).filter(
        Donation.id==donation_id
    ).first()



    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )



    donation.status="Accepted"

    donation.accepted_at=datetime.utcnow()



    db.commit()


    return {

        "message":
        "Donation accepted",

        "status":
        donation.status

    }





# ======================================
# NGO REJECT DONATION
# ======================================

@router.put("/{donation_id}/reject")
def reject_donation(
    donation_id:int,
    db:Session = Depends(get_db)
):


    donation=db.query(
        Donation
    ).filter(
        Donation.id==donation_id
    ).first()



    if not donation:

        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )



    donation.status="Rejected"



    db.commit()



    return {

        "message":
        "Donation rejected",

        "status":
        donation.status

    }
# ======================================
# GET DONATIONS FOR NGO
# ======================================

@router.get("/ngo/{ngo_id}")
def get_ngo_donations(
    ngo_id:int,
    db:Session = Depends(get_db)
):


    donations = db.query(
        Donation
    ).filter(

        Donation.accepted_ngo_id == ngo_id

    ).all()



    return donations