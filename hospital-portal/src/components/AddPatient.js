import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AddPatient.css';

const AddPatient = ({ onAddPatient }) => {
  const navigate = useNavigate();
  const [patientDetails, setPatientDetails] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    gender: '',
    contactNumber: '',
    emailId: '',
  });
  const [insuranceDetails, setInsuranceDetails] = useState({
    payerName: '',
    memberId: '',
    policyNumber: '',
  });
  const [providerDetails, setProviderDetails] = useState({
    providerName: 'Care Hospital',
    renderingPhysician: '',
  });

  const handlePatientChange = (e) => {
    setPatientDetails({ ...patientDetails, [e.target.name]: e.target.value });
  };

  const handleInsuranceChange = (e) => {
    setInsuranceDetails({ ...insuranceDetails, [e.target.name]: e.target.value });
  };

  const handleProviderChange = (e) => {
    setProviderDetails({ ...providerDetails, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newPatient = {
      ...patientDetails,
      insurance: insuranceDetails,
      provider: providerDetails,
    };
    onAddPatient(newPatient);
    navigate('/patients');
  };

  return (
    <div className="card form-container">
      <h1 className="page-header">Add New Patient</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Patient Details</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>First Name</label>
              <input type="text" name="firstName" value={patientDetails.firstName} onChange={handlePatientChange} required />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input type="text" name="lastName" value={patientDetails.lastName} onChange={handlePatientChange} required />
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input type="date" name="dob" value={patientDetails.dob} onChange={handlePatientChange} required />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <input type="text" name="gender" value={patientDetails.gender} onChange={handlePatientChange} />
            </div>
            <div className="form-group">
              <label>Contact Number</label>
              <input type="text" name="contactNumber" value={patientDetails.contactNumber} onChange={handlePatientChange} />
            </div>
            <div className="form-group">
              <label>Email ID</label>
              <input type="email" name="emailId" value={patientDetails.emailId} onChange={handlePatientChange} />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Insurance Details</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Payer Name</label>
              <input type="text" name="payerName" value={insuranceDetails.payerName} onChange={handleInsuranceChange} />
            </div>
            <div className="form-group">
              <label>Member ID</label>
              <input type="text" name="memberId" value={insuranceDetails.memberId} onChange={handleInsuranceChange} />
            </div>
            <div className="form-group">
              <label>Policy Number</label>
              <input type="text" name="policyNumber" value={insuranceDetails.policyNumber} onChange={handleInsuranceChange} />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Provider Details</h3>
          <div className="form-grid">
              <div className="form-group">
                  <label>Provider Name</label>
                  <input type="text" name="providerName" value={providerDetails.providerName} readOnly />
              </div>
              <div className="form-group">
                  <label>Physician</label>
                  <select name="renderingPhysician" value={providerDetails.renderingPhysician} onChange={handleProviderChange} required>
                    <option value="">Select a Physician</option>
                    <option value="Dr. John Smith">Dr. John Smith</option>
                    <option value="Dr. Jane Doe">Dr. Jane Doe</option>
                    <option value="Dr. Peter Jones">Dr. Peter Jones</option>
                    <option value="Dr. Emily White">Dr. Emily White</option>
                  </select>
              </div>
          </div>
        </div>
        
        <div className="form-actions">
          <button type="button" className="button cancel" onClick={() => navigate('/patients')}>Cancel</button>
          <button type="submit" className="button">Save Patient</button>
        </div>
      </form>
    </div>
  );
};

export default AddPatient;