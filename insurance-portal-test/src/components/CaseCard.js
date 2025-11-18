import React from "react";
import { Link } from "react-router-dom";
import "./CaseCard.css";

function CaseCard({ caseInfo }) {
  return (
    <Link to={`/case/${caseInfo.requestId}`} className="case-card-link">
      <div className="case-card">
        <div className="card-header">
          <h3 className="request-id">{caseInfo.requestId}</h3>
        </div>

        <div className="card-body">
          <p><strong>Member ID:</strong> {caseInfo.memberId}</p>
          <p>
            <strong>Eligibility:</strong>{" "}
            {caseInfo.eligibilityPresent ? "Available" : "Missing"}
          </p>
        </div>

        <div className="card-footer">
          <span>
            <strong>Documents:</strong> {caseInfo.documents.length}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default CaseCard;
