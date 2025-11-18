from fastapi import APIRouter
from schemas.eligibility_schema import EligibilityRequest
import os, json

router = APIRouter()
BASE_DIR = "requests"


# ----------------- ELIGIBILITY CHECK ----------------- #
@router.post("/eligibility_check")
async def eligibility_check(payload: EligibilityRequest):

    member_id = payload.insurance.memberId if payload.insurance else None
    if not member_id:
        return {"status": "Failed", "message": "Missing insurance.memberId"}

    member_id = member_id.strip()

    folder_path = os.path.join(BASE_DIR, member_id)
    os.makedirs(folder_path, exist_ok=True)

    with open(os.path.join(folder_path, "eligibility.json"), "w") as f:
        json.dump(payload.dict(), f, indent=4)

    return {
        "status": "Success",
        "data": {
            "REQUEST_ID": f"REQ_{member_id}"
        }
    }


# ----------------- PRE-AUTH REQUEST ----------------- #
@router.post("/pre_auth")
async def pre_auth(payload: dict):

    RequestId = payload.get("RequestId")
    if not RequestId:
        return {"status": "Failed", "message": "Missing RequestId"}

    member_id = RequestId.replace("REQ_", "") if RequestId.startswith("REQ_") else RequestId

    folder_path = os.path.join(BASE_DIR, member_id)
    if not os.path.exists(folder_path):
        return {"status": "Failed", "message": "Eligibility not found"}

    with open(os.path.join(folder_path, "preauth.json"), "w") as f:
        json.dump(payload, f, indent=4)

    return {
        "status": "Success",
        "data": {
            "PRE_AUTH_ID": f"PA_{member_id}"
        }
    }


# ----------------- GET SINGLE REQUEST DETAILS ----------------- #
@router.get("/request/{request_id}")
async def get_request_details(request_id: str):

    member_id = request_id.replace("REQ_", "") if request_id.startswith("REQ_") else request_id
    folder_path = os.path.join(BASE_DIR, member_id)

    if not os.path.exists(folder_path):
        return {"status": "Failed", "message": "Request folder not found"}

    eligibility = None
    elig_path = os.path.join(folder_path, "eligibility.json")
    if os.path.exists(elig_path):
        with open(elig_path, "r") as f:
            eligibility = json.load(f)

    documents = []
    preauth_path = os.path.join(folder_path, "preauth.json")
    if os.path.exists(preauth_path):
        with open(preauth_path, "r") as f:
            preauth_json = json.load(f)
            documents = preauth_json.get("documents", [])

    return {
        "status": "Success",
        "RequestId": request_id,
        "eligibility": eligibility,
        "documents": documents
    }


# ----------------- GET ALL REQUESTS (INSURANCE UI LIST VIEW) ----------------- #
@router.get("/request")
async def list_all_requests():

    if not os.path.exists(BASE_DIR):
        return {"status": "Success", "requests": []}

    response_list = []

    for member_id in os.listdir(BASE_DIR):
        folder_path = os.path.join(BASE_DIR, member_id)
        if not os.path.isdir(folder_path):
            continue

        req_id = f"REQ_{member_id}"

        # Default values
        patient_name = "N/A"
        dob = "N/A"
        procedure = "N/A"
        payer = "N/A"
        documents_count = 0

        # ---- Read eligibility.json ----
        elig_path = os.path.join(folder_path, "eligibility.json")
        if os.path.exists(elig_path):
            with open(elig_path, "r") as f:
                elig = json.load(f)

                patient = elig.get("patient", {})
                insurance = elig.get("insurance", {})
                service_details = elig.get("serviceDetails", {})

                patient_name = f"{patient.get('firstName', '')} {patient.get('lastName', '')}".strip()
                dob = patient.get("dateOfBirth", "N/A")
                payer = insurance.get("payerName", "N/A")
                procedure = service_details.get("typeOfService", "N/A")

        # ---- Read preauth.json ----
        preauth_path = os.path.join(folder_path, "preauth.json")
        if os.path.exists(preauth_path):
            with open(preauth_path, "r") as f:
                preauth = json.load(f)
                documents = preauth.get("documents", [])
                documents_count = len(documents)

        # ---- Build insurance UI case object ----
        response_list.append({
            "requestId": req_id,
            "procedure": procedure,
            "patient": {
                "name": patient_name,
                "DOB": dob
            },
            "insurance": {
                "payer": payer,
                "policyname": "N/A",       # dummy
                "memberId": member_id
            },
            "status": "In Progress",        # dummy
            "priority": "Routine",          # dummy
            "confidence": 94,               # dummy
            "metrics": {
                "processingTime": "N/A",    # dummy
                "documents": documents_count,
                "agents": 0                 # dummy
            }
        })

    return {
        "status": "Success",
        "requests": response_list
    }
