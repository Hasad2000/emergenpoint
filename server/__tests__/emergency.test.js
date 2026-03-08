import { jest, describe, it, expect, beforeEach } from "@jest/globals";

// Mock @google/genai before importing the app
const mockGenerateContent = jest.fn();

jest.unstable_mockModule("@google/genai", () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
    },
  })),
}));

// Dynamic imports after mocking
const { default: app } = await import("../src/app.js");
const { default: request } = await import("supertest");

const mockServicesResponse = {
  summary: "This is a test emergency situation requiring immediate help.",
  urgencyLevel: "high",
  services: [
    {
      id: "emergency-911",
      name: "Emergency Services (911)",
      type: "emergency",
      phone: "911",
      address: "Citywide",
      availability: "24/7",
      availabilityDetail: "Always available",
      description: "Police, fire, and ambulance emergency dispatch.",
      steps: [
        "Step 1: Call 911",
        "Step 2: State your emergency clearly",
        "Step 3: Give your location",
      ],
      priority: 1,
    },
    {
      id: "hospital-general",
      name: "General Hospital",
      type: "medical",
      phone: "555-0100",
      address: "123 Main St, Test City",
      availability: "24/7",
      availabilityDetail: "Emergency room open 24 hours",
      description: "Full-service hospital with emergency department.",
      steps: [
        "Step 1: Go to the emergency entrance",
        "Step 2: Check in at the front desk",
      ],
      priority: 2,
    },
  ],
};

// Helper: build the mock Gemini response shape ({ text: string })
function geminiResponse(data) {
  return { text: JSON.stringify(data) };
}

describe("POST /api/emergency", () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
    // Reset the cached client between tests so the mock is always picked up
    process.env.GEMINI_API_KEY = "test-key";
  });

  it("returns 200 with services array on valid input", async () => {
    mockGenerateContent.mockResolvedValueOnce(
      geminiResponse(mockServicesResponse)
    );

    const res = await request(app).post("/api/emergency").send({
      location: "New York, NY",
      situation: "I am having a medical emergency",
    });

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.services)).toBe(true);
    expect(res.body.services.length).toBeGreaterThan(0);
    expect(res.body.urgencyLevel).toBe("high");
  });

  it("returns 400 when location is missing", async () => {
    const res = await request(app).post("/api/emergency").send({
      situation: "I need help",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation error");
  });

  it("returns 400 when situation is missing", async () => {
    const res = await request(app).post("/api/emergency").send({
      location: "Chicago, IL",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation error");
  });

  it("returns 400 when location is empty string", async () => {
    const res = await request(app).post("/api/emergency").send({
      location: "   ",
      situation: "I need help",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation error");
  });

  it("returns 400 when situation is empty string", async () => {
    const res = await request(app).post("/api/emergency").send({
      location: "Chicago, IL",
      situation: "",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation error");
  });

  it("returns 500 when AI service throws an error", async () => {
    mockGenerateContent.mockRejectedValueOnce(
      new Error("AI service unavailable")
    );

    const res = await request(app).post("/api/emergency").send({
      location: "Boston, MA",
      situation: "I need emergency help",
    });

    expect(res.status).toBe(500);
    expect(res.body.error).toBeDefined();
  });

  it("handles AI returning extra text around JSON", async () => {
    const jsonWithExtra =
      "Here is the response:\n" +
      JSON.stringify(mockServicesResponse) +
      "\nEnd of response";

    mockGenerateContent.mockResolvedValueOnce({ text: jsonWithExtra });

    const res = await request(app).post("/api/emergency").send({
      location: "Seattle, WA",
      situation: "Mental health crisis",
    });

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.services)).toBe(true);
  });

  it("services are sorted by priority", async () => {
    const unorderedResponse = {
      ...mockServicesResponse,
      services: [
        { ...mockServicesResponse.services[1], priority: 2 },
        { ...mockServicesResponse.services[0], priority: 1 },
      ],
    };

    mockGenerateContent.mockResolvedValueOnce(geminiResponse(unorderedResponse));

    const res = await request(app).post("/api/emergency").send({
      location: "Miami, FL",
      situation: "Fire emergency",
    });

    expect(res.status).toBe(200);
    const priorities = res.body.services.map((s) => s.priority);
    expect(priorities[0]).toBeLessThan(priorities[1]);
  });

  it("returns summary in response", async () => {
    mockGenerateContent.mockResolvedValueOnce(
      geminiResponse(mockServicesResponse)
    );

    const res = await request(app).post("/api/emergency").send({
      location: "Denver, CO",
      situation: "Domestic emergency",
    });

    expect(res.status).toBe(200);
    expect(typeof res.body.summary).toBe("string");
    expect(res.body.summary.length).toBeGreaterThan(0);
  });
});

describe("GET /api/health", () => {
  it("returns 200 with status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
