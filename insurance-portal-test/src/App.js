import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import DetailPage from './pages/DetailPage';
import { getAllRequests } from "./services/apiService";
import './App.css';
function App() {
  const [cases, setCases] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await getAllRequests();   // CALL BACKEND
        setCases(res.requests);               // SET LIST IN STATE
      } catch (err) {
        console.error("Error loading requests:", err);
      }
    }
    loadData();
  }, []);

  return (
    <Router>
      <div className="App">
        <header className="app-header">
          <h1>Insurance Prior Authorization Portal</h1>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Dashboard cases={cases} />} />
            <Route path="/case/:requestId" element={<DetailPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
