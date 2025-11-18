import React from 'react';
import '../styles/Dashboard.css';

const Dashboard = () => {
  return (
    <div>
      <h1 className="page-header">Dashboard</h1>
      <div className="dashboard-cards">
        <div className="count-card">
          <h3>Patients in Treatment</h3>
          <p>128</p>
        </div>
        <div className="count-card">
          <h3>Eligibility Checks</h3>
          <p>342</p>
        </div>
        <div className="count-card">
          <h3>Pre-Auths</h3>
          <p>97</p>
        </div>
        <div className="count-card">
          <h3>Doctors in Service</h3>
          <p>45</p>
        </div>
      </div>
      <div className="card timeline-container">
        <h3>Recent History</h3>
        <div className="timeline-item">
          <div className="timeline-icon">P</div>
          <div className="timeline-content">
            <p>New patient John Doe admitted.</p>
            <span>15 mins ago</span>
          </div>
        </div>
        <div className="timeline-item">
          <div className="timeline-icon">E</div>
          <div className="timeline-content">
            <p>Eligibility check for Jane Smith submitted.</p>
            <span>1 hour ago</span>
          </div>
        </div>
        <div className="timeline-item">
          <div className="timeline-icon">A</div>
          <div className="timeline-content">
            <p>Pre-auth approved for patient Michael B.</p>
            <span>3 hours ago</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;