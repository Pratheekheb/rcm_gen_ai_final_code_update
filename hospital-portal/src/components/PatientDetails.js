import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import '../styles/PatientDetails.css';
import '../styles/AddPatient.css';
import { submitEligibilityCheck, submitPreAuthorization, getRequestDetails } from '../services/apiService';

const PatientDetails = ({ patientsData, onUpdatePatient }) => {
  const { id } = useParams();
  const patient = patientsData.find(p => p.id === parseInt(id));

  const [activeTab, setActiveTab] = useState('overview');
  const [patientData, setPatientData] = useState(patient);
  const [serviceDetails, setServiceDetails] = useState({
    dateOfService: '',
    typeOfService: '',
    diagnosisCode: '',
    procedureCode: ''
  });

  const [documentFile, setDocumentFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [eligibilityResponse, setEligibilityResponse] = useState(null);
  const [preAuthResponse, setPreAuthResponse] = useState(null);
  const [uploadedDocs, setUploadedDocs] = useState([]);   // stored docs list
  const [preAuthDocType, setPreAuthDocType] = useState('ClinicalNotes');
  const [isClinicalInfoSaved, setIsClinicalInfoSaved] = useState(false);

  useEffect(() => {
    const currentPatient = patientsData.find(p => p.id === parseInt(id));
    setPatientData(currentPatient);
  }, [id, patientsData]);

  const handleInputChange = (e, section, field) => {
    const { value } = e.target;
    setPatientData(prevData => {
      const newClinical = { ...(prevData.clinical || {}) };
      const newSection = { ...(newClinical[section] || {}) };
      newSection[field] = value;
      newClinical[section] = newSection;
      return {
        ...prevData,
        clinical: newClinical
      };
    });
  };

  const handleDiagnosisChange = (e, index, field) => {
    const { value } = e.target;
    setPatientData(prevData => {
      const newClinical = { ...(prevData.clinical || {}) };
      const newDiagnosisList = [...(newClinical.diagnosisList || [])];
      if (!newDiagnosisList[index]) {
        newDiagnosisList[index] = {};
      }
      newDiagnosisList[index][field] = value;
      newClinical.diagnosisList = newDiagnosisList;
      return { ...prevData, clinical: newClinical };
    });
  };

  const getAiRecommendation = () => {
    const notes = patientData.clinical?.clinicalNotes?.toLowerCase() || '';
    if (notes.includes('knee')) {
      handleDiagnosisChange({ target: { value: 'M17.1' } }, 0, 'icdCode');
      handleDiagnosisChange({ target: { value: 'Unilateral primary osteoarthritis of knee' } }, 0, 'description');
    }
  };

  const handleNotesChange = (e) => {
    const { value } = e.target;
    setPatientData(prevData => {
      const newClinical = { ...(prevData.clinical || {}), clinicalNotes: value };
      return { ...prevData, clinical: newClinical };
    });
  };

  const handleServiceDetailsChange = (e) => {
    setServiceDetails({ ...serviceDetails, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setDocumentFile(e.target.files[0]);
    }
  };

  const handleEligibilitySubmit = async (e) => {
    e.preventDefault();
    setEligibilityResponse(null);
    setIsSubmitting(true);

    const eligibilityPayload = {
      patient: {
        firstName: patientData.firstName,
        lastName: patientData.lastName,
        dateOfBirth: patientData.dob,
        gender: patientData.gender,
        contactNumber: patientData.contactNumber,
        emailId: patientData.emailId
      },
      insurance: patientData.insurance,
      provider: patientData.provider,
      serviceDetails: {
        ...serviceDetails,
        procedureInfo: {
          diagnosisCode: serviceDetails.diagnosisCode,
          procedureCode: serviceDetails.procedureCode,
        }
      },
      clinical: patientData.clinical
    };

    try {
      const response = await submitEligibilityCheck(eligibilityPayload);
      setEligibilityResponse({
        id: response.data.REQUEST_ID,
        timestamp: new Date()
      });
    } catch (error) {
      console.error("Eligibility check failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveClinical = () => {
    onUpdatePatient(patientData);
    setIsClinicalInfoSaved(true);
    setTimeout(() => setIsClinicalInfoSaved(false), 2000);
  };

  const handlePreAuthSubmit = async (e) => {
    e.preventDefault();

    if (!documentFile) {
      alert("Please select a document to upload.");
      return;
    }

    setIsSubmitting(true);
    setPreAuthResponse(null);

    const preAuthPayload = {
      eligibilityRequestId: eligibilityResponse?.id || "REQ_001",
      memberId: patientData.insurance?.memberId,
      documents: [
        {
          documentType: preAuthDocType,
          fileName: documentFile.name,
          fileUrl: `https://hospital.com/uploads/${eligibilityResponse?.id || "REQ_001"}/${documentFile.name}`
        }
      ]
    };

    try {
      const response = await submitPreAuthorization(preAuthPayload);

      setPreAuthResponse({
        id: response.data.PRE_AUTH_ID,
        timestamp: new Date()
      });

      // ⭐ ADDED: Fetch updated uploaded documents from backend
      if (eligibilityResponse?.id) {
        const details = await getRequestDetails(eligibilityResponse.id);
        setUploadedDocs(details.documents || []);
      }

      setDocumentFile(null);

    } catch (error) {
      console.error("Pre-authorization submission failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="detail-section">
            <div className="detail-block"><h4>Contact Number</h4><p>{patientData?.contactNumber || 'N/A'}</p></div>
            <div className="detail-block"><h4>Email</h4><p>{patientData?.emailId || 'N/A'}</p></div>
            <div className="detail-block"><h4>Payer Name</h4><p>{patientData?.insurance?.payerName || 'N/A'}</p></div>
            <div className="detail-block"><h4>Member ID</h4><p>{patientData?.insurance?.memberId || 'N/A'}</p></div>
          </div>
        );

      case 'clinical':
        return (
          <div className="form-container clinical-info-form">
            <div className="form-section">
              <h3>Vitals</h3>
              <div className="form-grid vitals-grid">
                <div className="form-group">
                  <label>Blood Pressure</label>
                  <input type="text" value={patientData.clinical?.vitals?.bloodPressure || ''} onChange={(e) => handleInputChange(e, 'vitals', 'bloodPressure')} />
                </div>
                <div className="form-group">
                  <label>Heart Rate</label>
                  <input type="text" value={patientData.clinical?.vitals?.heartRate || ''} onChange={(e) => handleInputChange(e, 'vitals', 'heartRate')} />
                </div>
                <div className="form-group">
                  <label>Temperature</label>
                  <input type="text" value={patientData.clinical?.vitals?.temperature || ''} onChange={(e) => handleInputChange(e, 'vitals', 'temperature')} />
                </div>
                <div className="form-group">
                  <label>SpO2</label>
                  <input type="text" value={patientData.clinical?.vitals?.spo2 || ''} onChange={(e) => handleInputChange(e, 'vitals', 'spo2')} />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Clinical Notes</h3>
              <div className="form-group">
                <textarea rows="4" value={patientData.clinical?.clinicalNotes || ''} onChange={handleNotesChange}></textarea>
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-header">
                <h3>Diagnosis</h3>
                <button type="button" className="button-ai" onClick={getAiRecommendation}>Get AI Suggestion</button>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>ICD Code</label>
                  <input type="text" value={patientData.clinical?.diagnosisList?.[0]?.icdCode || ''} onChange={(e) => handleDiagnosisChange(e, 0, 'icdCode')} placeholder="e.g., R52" />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <input type="text" value={patientData.clinical?.diagnosisList?.[0]?.description || ''} onChange={(e) => handleDiagnosisChange(e, 0, 'description')} placeholder="e.g., Generalized body pain" />
                </div>
              </div>
            </div>

            <div className="form-actions" style={{ marginTop: "20px" }}>
              <button className="button" onClick={handleSaveClinical} disabled={isClinicalInfoSaved}>
                {isClinicalInfoSaved ? 'Saved!' : 'Save Clinical Info'}
              </button>
            </div>
          </div>
        );

      case 'treatment':
        return (
          <form className="form-container" onSubmit={handleEligibilitySubmit}>
            <h3>Submit for Eligibility Check</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Date of Service</label>
                <input type="date" name="dateOfService" value={serviceDetails.dateOfService} onChange={handleServiceDetailsChange} required />
              </div>
              <div className="form-group">
                <label>Type of Service</label>
                <input
                  type="text"
                  name="typeOfService"
                  value={serviceDetails.typeOfService}
                  onChange={handleServiceDetailsChange}
                  placeholder="e.g., Inpatient"
                  required
                />
              </div>
              <div className="form-group">
                <label>Diagnosis Code (ICD)</label>
                <input
                  type="text"
                  name="diagnosisCode"
                  value={serviceDetails.diagnosisCode}
                  onChange={handleServiceDetailsChange}
                  placeholder="e.g., R52"
                  required
                />
              </div>
              <div className="form-group">
                <label>Procedure Code (CPT)</label>
                <input type="text" name="procedureCode" value={serviceDetails.procedureCode} onChange={handleServiceDetailsChange} placeholder="e.g., 99213" />
              </div>
            </div>
            <div className="form-actions" style={{ marginTop: "20px" }}>
              <button type="submit" className="button" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit for Check'}
              </button>
            </div>
            {eligibilityResponse && (
              <div className="submission-receipt">
                <h4>Submission Successful</h4>
                <p><strong>Request ID:</strong> {eligibilityResponse.id}</p>
                <p><strong>Time:</strong> {eligibilityResponse.timestamp.toLocaleString()}</p>
              </div>
            )}
          </form>
        );

      case 'preauth':
        return (
          <form className="form-container" onSubmit={handlePreAuthSubmit}>
            <div className="form-section">
              <h3>Upload Pre-authorization Documents</h3>
              <div className="form-grid preauth-grid">
                <div className="form-group">
                  <label>Document Type</label>
                  <select value={preAuthDocType} onChange={(e) => setPreAuthDocType(e.target.value)}>
                    <option value="ClinicalNotes">Clinical Notes</option>
                    <option value="LabReport">Lab Report</option>
                    <option value="Imaging">Imaging</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>File</label>
                  <label htmlFor="file-upload" className="file-upload-label">
                    {documentFile ? `Selected: ${documentFile.name}` : 'Choose a file...'}
                  </label>
                  <input id="file-upload" type="file" onChange={handleFileChange} />
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="button" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit for Pre-auth'}
              </button>
            </div>

            {preAuthResponse && (
              <div className="submission-receipt">
                <h4>Pre-auth Submitted</h4>
                <p><strong>Pre-auth ID:</strong> {preAuthResponse.id}</p>
                <p><strong>Time:</strong> {preAuthResponse.timestamp.toLocaleString()}</p>
              </div>
            )}

            {/* ⭐ SHOW DOCUMENTS AFTER FETCH */}
            {uploadedDocs.length > 0 && (
            <div className="uploaded-docs">
            <h4>Uploaded Documents</h4>
            <ul>
            {uploadedDocs.map((doc, index) => (
            <li key={index}>
            📄 {doc.fileName} — 
            <a href={doc.fileUrl} target="_blank" rel="noreferrer">View</a>
            </li>
            ))}
    </ul>
  </div>
)}


          </form>
        );

      default:
        return null;
    }
  };

  if (!patientData) {
    return <div>Patient not found.</div>;
  }

  return (
    <div className="card">
      <div className="patient-details-header">
        <h1>{patientData?.firstName} {patientData?.lastName}</h1>
        <p>DOB: {patientData?.dob} | Gender: {patientData?.gender || 'N/A'} | Treating: {patientData?.provider?.renderingPhysician || 'N/A'}</p>
      </div>

      <div className="tabs">
        <button className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
        <button className={`tab-button ${activeTab === 'clinical' ? 'active' : ''}`} onClick={() => setActiveTab('clinical')}>Clinical Info</button>
        <button className={`tab-button ${activeTab === 'treatment' ? 'active' : ''}`} onClick={() => setActiveTab('treatment')}>Treatment Details</button>
        <button className={`tab-button ${activeTab === 'preauth' ? 'active' : ''}`} onClick={() => setActiveTab('preauth')}>Pre-auth</button>
      </div>

      <div className="tab-content">
        {renderContent()}
      </div>
    </div>
  );
};

export default PatientDetails;
