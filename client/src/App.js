import React, { useState } from "react";
import "./App.css";
import SearchForm from "./components/SearchForm";
import ResultsSection from "./components/ResultsSection";
import LoadingState from "./components/LoadingState";
import ErrorState from "./components/ErrorState";

const API_BASE =
  process.env.NODE_ENV === "production"
    ? ""
    : "http://localhost:3001";

function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);

  const handleSearch = async ({ location, situation }) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch(`${API_BASE}/api/emergency`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location, situation }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch emergency services.");
      }

      setResults(data);
    } catch (err) {
      setError(
        err.message ||
          "An unexpected error occurred. Please try again or call 911 for immediate emergencies."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-icon" role="img" aria-label="emergency alert">
              🆘
            </span>
            <span className="brand-name">EmergenPoint</span>
          </div>
          <p className="brand-tagline">
            AI-powered emergency services locator — find the right help, right now
          </p>
        </div>
      </header>

      <div className="emergency-banner" role="alert">
        <span className="banner-pulse" aria-hidden="true" />
        If you are in immediate danger, call{" "}
        <a href="tel:911">
          <strong>911</strong>
        </a>{" "}
        now. EmergenPoint supplements — it does not replace — emergency services.
      </div>

      <main className="app-main">
        <SearchForm onSearch={handleSearch} loading={loading} />

        {loading && <LoadingState />}

        {error && !loading && (
          <ErrorState message={error} onRetry={() => setError(null)} />
        )}

        {results && !loading && <ResultsSection results={results} />}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span className="footer-brand">EmergenPoint</span>
          <span className="footer-sep">—</span>
          <span>Powered by Gemini AI to connect people with life-saving help.</span>
          <span className="footer-sep">|</span>
          <span>Always call 911 for life-threatening emergencies.</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
