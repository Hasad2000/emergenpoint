import React from "react";

function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <span className="error-icon" aria-hidden="true">
        ⚠️
      </span>
      <div>
        <h3>Unable to Load Services</h3>
        <p>{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            style={{
              marginTop: "0.75rem",
              padding: "0.5rem 1.25rem",
              background: "var(--color-critical)",
              color: "white",
              border: "none",
              borderRadius: "var(--radius-sm)",
              fontWeight: 600,
              fontSize: "0.875rem",
            }}
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}

export default ErrorState;
