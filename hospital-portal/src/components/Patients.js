import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Patients.css';

const Patients = ({ patientsData }) => {
  const [view, setView] = useState('table'); // 'table' or 'card'
  const navigate = useNavigate();
  const handlePatientClick = (id) => {
    navigate(`/patient/${id}`);
  };
  
  const handleAddPatient = () => {
    navigate('/add-patient');
  };

  return (
    <div>
      <div className="patients-header">
        <h1 className="page-header">Patients</h1>
        <div>
            <div className="view-toggle">
                <button onClick={() => setView('table')} className={view === 'table' ? 'active' : ''}>Table</button>
                <button onClick={() => setView('card')} className={view === 'card' ? 'active' : ''}>Card</button>
            </div>
            <button onClick={handleAddPatient} className="button" style={{marginLeft: "10px"}}>Add Patient</button>
        </div>
      </div>

      {view === 'table' ? (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Date of Birth</th>
                <th>Doctor</th>
              </tr>
            </thead>
            <tbody>
              {patientsData.map(patient => (
                <tr key={patient.id} onClick={() => handlePatientClick(patient.id)} style={{cursor: 'pointer'}}>
                  <td>{patient.name}</td>
                  <td>{patient.dob}</td>
                  <td>{patient.provider?.renderingPhysician || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="patient-cards-view">
            {patientsData.map(patient => (
                <div key={patient.id} className="patient-card" onClick={() => handlePatientClick(patient.id)}>
                    <h3>{patient.name}</h3>
                    <p><strong>DOB:</strong> {patient.dob}</p>
                    <p><strong>Treating Doctor:</strong> {patient.provider?.renderingPhysician || 'N/A'}</p>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default Patients;