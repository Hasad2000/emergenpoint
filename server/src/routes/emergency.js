import { Router } from "express";
import { findEmergencyServices } from "../services/aiService.js";

const router = Router();

router.post("/emergency", async (req, res) => {
  try {
    const { location, situation } = req.body;

    if (!location || typeof location !== "string" || location.trim() === "") {
      return res.status(400).json({
        error: "Validation error",
        message: "location is required and must be a non-empty string",
      });
    }

    if (
      !situation ||
      typeof situation !== "string" ||
      situation.trim() === ""
    ) {
      return res.status(400).json({
        error: "Validation error",
        message: "situation is required and must be a non-empty string",
      });
    }

    const result = await findEmergencyServices(
      location.trim(),
      situation.trim()
    );

    res.json(result);
  } catch (err) {
    console.error("Emergency route error:", err);

    if (err.status === 401 || err.message?.includes("authentication")) {
      return res.status(500).json({
        error: "AI service authentication failed",
        message: "The AI service API key is invalid or missing.",
      });
    }

    if (err.status === 429 || err.message?.includes("rate limit")) {
      return res.status(429).json({
        error: "AI service rate limit reached",
        message: "Too many requests. Please wait a moment and try again.",
      });
    }

    res.status(500).json({
      error: "Failed to retrieve emergency services",
      message:
        err.message || "An unexpected error occurred. Please try again.",
    });
  }
});

export default router;
