import React, { useState, useCallback } from "react";

function SearchForm({ onSearch, loading }) {
  const [location, setLocation] = useState("");
  const [situation, setSituation] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");

  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setGeoLoading(true);
    setGeoError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          // Use a free reverse geocoding API
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await response.json();
          const city =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.county ||
            "";
          const state = data.address?.state || "";
          const country = data.address?.country_code?.toUpperCase() || "";
          const locationStr = [city, state, country]
            .filter(Boolean)
            .join(", ");
          setLocation(locationStr || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        } catch {
          setLocation(`${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === 1) {
          setGeoError("Location access denied. Please enter your location manually.");
        } else {
          setGeoError("Unable to detect location. Please enter it manually.");
        }
      },
      { timeout: 10000 }
    );
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!location.trim() || !situation.trim()) return;
    onSearch({ location: location.trim(), situation: situation.trim() });
  };

  const isValid = location.trim().length > 0 && situation.trim().length > 0;

  return (
    <section className="search-form" aria-label="Emergency search">
      <h2>Describe Your Situation</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="location">Your Location</label>
          <div className="location-input-wrapper">
            <input
              id="location"
              type="text"
              className="form-input"
              placeholder="e.g. Chicago, IL or 60601"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={loading}
              aria-describedby="location-hint"
              autoComplete="off"
            />
            <button
              type="button"
              className="geo-button"
              onClick={handleGeolocate}
              disabled={geoLoading || loading}
              aria-label="Detect my location automatically"
            >
              {geoLoading ? "Detecting..." : "📍 Detect"}
            </button>
          </div>
          {geoError && (
            <p className="form-hint" style={{ color: "var(--color-critical)" }}>
              {geoError}
            </p>
          )}
          {!geoError && (
            <p id="location-hint" className="form-hint">
              Enter a city, zip code, or use auto-detect
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="situation">Describe Your Emergency</label>
          <textarea
            id="situation"
            className="form-input form-textarea"
            placeholder="e.g. I am experiencing chest pains and shortness of breath, or I need help finding food and shelter tonight, or I'm in a dangerous home situation..."
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            disabled={loading}
            aria-describedby="situation-hint"
            rows={4}
          />
          <p id="situation-hint" className="form-hint">
            Be as descriptive as possible — the more detail you provide, the
            better we can match you with the right services.
          </p>
        </div>

        <button
          type="submit"
          className="submit-button"
          disabled={!isValid || loading}
          aria-busy={loading}
        >
          {loading ? "Finding Services..." : "Find Emergency Services"}
        </button>
      </form>
    </section>
  );
}

export default SearchForm;
