import React from "react";

function LoadingState() {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <h3>Locating Emergency Services</h3>
      <p>
        AI is analyzing your situation and finding all relevant services in your
        area. This may take a few seconds...
      </p>
    </div>
  );
}

export default LoadingState;
