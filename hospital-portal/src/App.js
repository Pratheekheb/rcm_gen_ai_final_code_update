import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, NavLink } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Patients from './components/Patients';
import PatientDetails from './components/PatientDetails';
import AddPatient from './components/AddPatient';
import initialPatientsData from './data/patients.json';
import './App.css';

function App() {
  const [patients, setPatients] = useState(initialPatientsData);

  const handleAddPatient = (newPatientData) => {
    const newPatient = {
      ...newPatientData,
      id: patients.length > 0 ? Math.max(...patients.map(p => p.id)) + 1 : 1,
      name: `${newPatientData.firstName} ${newPatientData.lastName}`
    };
    setPatients(prevPatients => [...prevPatients, newPatient]);
  };

  const handleUpdatePatient = (updatedPatient) => {
    setPatients(prevPatients => 
      prevPatients.map(p => p.id === updatedPatient.id ? updatedPatient : p)
    );
  };

  return (
    <Router>
      <div className="app-container">
        <nav className="sidebar">
          <div className="sidebar-header">
            <h2>Hospital Portal</h2>
          </div>
          <ul>
            <li><NavLink to="/" className={({ isActive }) => isActive ? "active-link" : ""}>Dashboard</NavLink></li>
            <li><NavLink to="/patients" className={({ isActive }) => isActive ? "active-link" : ""}>Patients</NavLink></li>
          </ul>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<Patients patientsData={patients} />} />
            <Route path="/patient/:id" element={<PatientDetails patientsData={patients} onUpdatePatient={handleUpdatePatient} />} />
            <Route path="/add-patient" element={<AddPatient onAddPatient={handleAddPatient} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;