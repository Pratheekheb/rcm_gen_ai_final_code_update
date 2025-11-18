import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getRequestById } from "../services/apiService";
import "./DetailPage.css";

function DetailPage() {
  const { requestId } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // -----------------------------
  // FETCH BACKEND DATA
  // -----------------------------
  useEffect(() => {
    async function load() {
      try {
        const res = await getRequestById(requestId);

        // 🔥 SAFE FIX: Always ensure documents is an array
        const safeRes = {
          ...res,
          documents: Array.isArray(res.documents) ? res.documents : []
        };

        setData(safeRes);
      } catch (err) {
        console.error("Error loading case:", err);
      }
      setLoading(false);
    }
    load();
  }, [requestId]);

  if (loading) return <div className="loading">Loading...</div>;
  if (!data) return <div>Error loading request</div>;

  return (
    <div className="detail-page">
      <Link to="/" className="back-link">← Back to Dashboard</Link>

      <div className="section-card">
        <h2>Request Overview</h2>
        <p><strong>Request ID:</strong> {data.requestId}</p>
        <p><strong>Member ID:</strong> {data.memberId}</p>
      </div>

      <div className="section-card">
        <h2>Eligibility Details</h2>
        {!data.eligibility ? (
          <p>No eligibility data available.</p>
        ) : (
          <pre className="json-box">
            {JSON.stringify(data.eligibility, null, 2)}
          </pre>
        )}
      </div>

      <div className="section-card">
        <h2>Uploaded Documents</h2>

        {data.documents.length === 0 ? (
          <p>No documents uploaded.</p>
        ) : (
          <ul>
            {data.documents.map((doc, index) => (
              <li key={index}>{doc}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default DetailPage;
