import React from "react";

const TYPE_LABELS = {
  emergency: "Emergency",
  medical: "Medical",
  mental_health: "Mental Health",
  shelter: "Shelter",
  food: "Food & Resources",
  crisis_line: "Crisis Line",
  legal: "Legal Aid",
  other: "Other",
};

const TYPE_ICONS = {
  emergency: "🚨",
  medical: "🏥",
  mental_health: "💙",
  shelter: "🏠",
  food: "🍲",
  crisis_line: "📞",
  legal: "⚖️",
  other: "ℹ️",
};

function ServiceCard({ service }) {
  const typeLabel = TYPE_LABELS[service.type] || TYPE_LABELS.other;
  const typeIcon = TYPE_ICONS[service.type] || TYPE_ICONS.other;

  // Clean step text — remove leading "Step N: " prefix if present since we show numbered circles
  const cleanStep = (step) => step.replace(/^Step\s+\d+:\s*/i, "").trim();

  return (
    <article className="service-card" data-type={service.type} aria-label={service.name}>
      <div className="service-card-header">
        <div className="service-name-group">
          <span
            className="service-type-icon"
            role="img"
            aria-label={typeLabel}
          >
            {typeIcon}
          </span>
          <h3 className="service-name">{service.name}</h3>
          <span className="service-type-badge">{typeLabel}</span>
        </div>

        <div className="service-availability">
          <div className="availability-text">
            <span className="availability-dot" aria-hidden="true" />
            {service.availability}
          </div>
          {service.availabilityDetail && (
            <div className="availability-detail">
              {service.availabilityDetail}
            </div>
          )}
        </div>
      </div>

      <div className="service-card-body">
        {service.description && (
          <p className="service-description">{service.description}</p>
        )}

        <div className="service-contact">
          {service.phone && (
            <div className="contact-item">
              <span className="contact-icon" aria-hidden="true">
                📞
              </span>
              <a
                href={`tel:${service.phone.replace(/[^0-9+]/g, "")}`}
                className="contact-phone-link"
                aria-label={`Call ${service.name} at ${service.phone}`}
              >
                {service.phone}
              </a>
            </div>
          )}

          {service.address && (
            <div className="contact-item">
              <span className="contact-icon" aria-hidden="true">
                📍
              </span>
              <span>{service.address}</span>
            </div>
          )}
        </div>

        {service.steps && service.steps.length > 0 && (
          <div className="steps-section">
            <div className="steps-title">How to Get Help</div>
            <ol className="steps-list" aria-label="Steps to get help">
              {service.steps.map((step, idx) => (
                <li key={idx} className="step-item">
                  <span
                    className="step-number"
                    aria-hidden="true"
                  >
                    {idx + 1}
                  </span>
                  <span>{cleanStep(step)}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </article>
  );
}

export default ServiceCard;
