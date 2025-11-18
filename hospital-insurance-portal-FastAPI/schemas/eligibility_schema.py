from pydantic import BaseModel
from typing import Optional, List


# ---------------- PATIENT ---------------- #
class PatientInfo(BaseModel):
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    dateOfBirth: Optional[str] = None
    gender: Optional[str] = None
    contactNumber: Optional[str] = None
    emailId: Optional[str] = None


# ---------------- INSURANCE ---------------- #
class InsuranceInfo(BaseModel):
    payerName: Optional[str] = None
    memberId: Optional[str] = None
    policyNumber: Optional[str] = None


# ---------------- PROVIDER ---------------- #
class ProviderInfo(BaseModel):
    providerName: Optional[str] = None
    facilityNPI: Optional[str] = None
    renderingPhysician: Optional[str] = None
    physicianNPI: Optional[str] = None


# ---------------- PROCEDURE INFO (UI sends inside serviceDetails) ---------------- #
class ProcedureInfo(BaseModel):
    diagnosisCode: Optional[str] = None
    procedureCode: Optional[str] = None


# ---------------- SERVICE DETAILS ---------------- #
class ServiceDetails(BaseModel):
    dateOfService: Optional[str] = None
    typeOfService: Optional[str] = None
    diagnosisCode: Optional[str] = None
    procedureCode: Optional[str] = None
    procedureInfo: Optional[ProcedureInfo] = None  # ← IMPORTANT, your UI sends this!


# ---------------- CLINICAL ---------------- #
class Vitals(BaseModel):
    bloodPressure: Optional[str] = None
    heartRate: Optional[str] = None
    temperature: Optional[str] = None
    respiratoryRate: Optional[str] = None
    spo2: Optional[str] = None


class DiagnosisItem(BaseModel):
    icdCode: Optional[str] = None
    description: Optional[str] = None
    primary: Optional[bool] = None


class MedicalHistory(BaseModel):
    pastConditions: Optional[List[str]] = None
    pastSurgeries: Optional[List[str]] = None
    currentMedications: Optional[List[str]] = None


class ClinicalInfo(BaseModel):
    vitals: Optional[Vitals] = None
    diagnosisList: Optional[List[DiagnosisItem]] = None
    clinicalNotes: Optional[str] = None
    medicalHistory: Optional[MedicalHistory] = None


# ---------------- MASTER REQUEST ---------------- #
class EligibilityRequest(BaseModel):
    patient: Optional[PatientInfo] = None
    insurance: Optional[InsuranceInfo] = None
    provider: Optional[ProviderInfo] = None
    serviceDetails: Optional[ServiceDetails] = None
    clinical: Optional[ClinicalInfo] = None
