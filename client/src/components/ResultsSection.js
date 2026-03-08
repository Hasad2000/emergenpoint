import React from "react";
import ServiceCard from "./ServiceCard";

const URGENCY_LABELS = {
  critical: "Critical",
  high: "High Urgency",
  moderate: "Moderate",
  low: "Low Urgency",
};

function ResultsSection({ results }) {
  const { summary, urgencyLevel, services } = results;
  const urgencyLabel = URGENCY_LABELS[urgencyLevel] || urgencyLevel;

  return (
    <section className="results-section" aria-label="Emergency services results">
      <div className="results-header">
        <div className="urgency-badge-row">
          <span
            className={`urgency-badge ${urgencyLevel}`}
            role="status"
            aria-label={`Urgency level: ${urgencyLabel}`}
          >
            <span aria-hidden="true">
              {urgencyLevel === "critical" ? "🔴" : urgencyLevel === "high" ? "🟠" : urgencyLevel === "moderate" ? "🟡" : "🟢"}
            </span>
            {urgencyLabel}
          </span>
          <span className="results-count">
            {services.length} service{services.length !== 1 ? "s" : ""} found
          </span>
        </div>
      </div>

      {summary && (
        <div className="summary-card" role="region" aria-label="Situation summary">
          <strong>Situation Summary: </strong>
          {summary}
        </div>
      )}

      <div className="services-grid" role="list" aria-label="Available emergency services">
        {services.map((service) => (
          <div key={service.id} role="listitem">
            <ServiceCard service={service} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default ResultsSection;
