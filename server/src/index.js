import app from "./app.js";

// Validate required environment variables at startup
if (!process.env.GEMINI_API_KEY) {
  console.error(
    "ERROR: GEMINI_API_KEY environment variable is not set. Set it before starting the server."
  );
  process.exit(1);
}

if (process.env.GEMINI_API_KEY === "PLACEHOLDER_SET_THIS_IN_RAILWAY_DASHBOARD") {
  console.warn(
    "WARNING: GEMINI_API_KEY is still a placeholder. Set a real key in the Railway dashboard for AI features to work."
  );
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Emergency Locator server running on port ${PORT}`);
});
