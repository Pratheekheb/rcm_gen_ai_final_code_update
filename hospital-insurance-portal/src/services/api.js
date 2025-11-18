import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";   // FastAPI backend


// ======================================================
// 1) CALL /eligibility_check (nested JSON as backend expects)
// ======================================================
export const checkEligibility = async (request) => {
  console.log("Sending eligibility_check:", request);

  const payload = {
    patient: {
      firstName: request.patient.firstName,
      lastName: request.patient.lastName,
      dob: request.patient.dob,
      memberId: request.patient.memberId,
      insurancePlan: request.patient.insurancePlan,
    },
    clinical: {
      diagnosisCode: request.clinical.diagnosisCode,
      procedureCode: request.clinical.procedureCode,
      procedureName: request.clinical.procedureName,
      procedureDate: request.clinical.procedureDate,
    },
    provider: {
      npi: request.provider.npi,
      facilityName: request.provider.facilityName,
    }
  };

  const response = await axios.post(`${API_BASE}/eligibility_check`, payload);
  return response.data;
};


// ======================================================
// 2) CALL /pre_request (multipart/form-data)
// ======================================================
export const submitPreAuth = async (request) => {
  console.log("Sending pre_request:", request);

  const formData = new FormData();
  formData.append("member_id", request.patient.memberId);

  if (request.documents && request.documents.length > 0) {
    const doc = request.documents[0];

    const blob = await fetch(doc.base64).then((r) => r.blob());
    formData.append("documents", blob, doc.fileName);
  }

  const response = await axios.post(`${API_BASE}/pre_request`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};
export const getAllRequests = async () => {
  const res = await axios.get(`${API_BASE}/request`);
  return res.data; // { requests: [...] }
};

// NEW: get one request by requestId (REQ-xxxxx)
export const getRequestById = async (reqId) => {
  const res = await axios.get(`${API_BASE}/request/${encodeURIComponent(reqId)}`);
  return res.data; // { requestId, memberId, eligibility, documents }
}