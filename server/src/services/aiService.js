import { GoogleGenAI } from "@google/genai";

let client = null;

function getClient() {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "PLACEHOLDER_SET_THIS_IN_RAILWAY_DASHBOARD") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please set your real Gemini API key in the Railway dashboard environment variables."
    );
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: key });
  }
  return client;
}

const PROMPT_TEMPLATE = (location, situation) => `You are an emergency services assistant. Your job is to help people in crisis find the right emergency services and understand exactly how to get help.

Location: ${location}
Emergency Situation: ${situation}

You MUST:
1. Identify ALL relevant emergency services for this location and situation type
2. Include a diverse range of services: emergency services (911/police/fire/ambulance), hospitals and urgent care centers, mental health crisis lines, domestic violence shelters, food banks/homeless shelters (if relevant), poison control, substance abuse hotlines, child protective services, veteran crisis lines, LGBTQ+ crisis services, and any other services relevant to the situation
3. Provide accurate, real contact information where possible. If unsure of exact local numbers, use well-known national numbers (e.g., 988 Suicide & Crisis Lifeline, 1-800-799-7233 for domestic violence)
4. Give clear, actionable step-by-step instructions for each service

Respond with ONLY a valid JSON object — no markdown, no explanation, no code blocks. The JSON must match this exact structure:

{
  "summary": "A brief 2-3 sentence summary of the situation and available help",
  "urgencyLevel": "critical" | "high" | "moderate" | "low",
  "services": [
    {
      "id": "unique-string-id",
      "name": "Service Name",
      "type": "emergency" | "medical" | "mental_health" | "shelter" | "food" | "crisis_line" | "legal" | "other",
      "phone": "Phone number or null",
      "address": "Address or service area or null",
      "availability": "24/7" | "Business hours" | "On-call" | "Varies",
      "availabilityDetail": "More specific availability info",
      "description": "Brief description of what this service does",
      "steps": [
        "Step 1: ...",
        "Step 2: ...",
        "Step 3: ..."
      ],
      "priority": 1
    }
  ]
}

Sort services by priority (1 = most critical for this situation). Include at minimum 5-10 services. Be thorough and compassionate.`;

export async function findEmergencyServices(location, situation) {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: PROMPT_TEMPLATE(location, situation),
  });

  const rawText = response.text.trim();

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    // Attempt to extract JSON from the response if it contains extra text
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        throw new Error(
          "AI returned an invalid response format. Please try again."
        );
      }
    } else {
      throw new Error(
        "AI returned an invalid response format. Please try again."
      );
    }
  }

  // Validate structure
  if (!parsed.services || !Array.isArray(parsed.services)) {
    throw new Error("AI response missing services array.");
  }

  // Ensure each service has required fields with fallbacks
  parsed.services = parsed.services.map((svc, idx) => ({
    id: svc.id || `service-${idx}`,
    name: svc.name || "Unknown Service",
    type: svc.type || "other",
    phone: svc.phone || null,
    address: svc.address || null,
    availability: svc.availability || "Varies",
    availabilityDetail: svc.availabilityDetail || "",
    description: svc.description || "",
    steps: Array.isArray(svc.steps) ? svc.steps : [],
    priority: svc.priority || idx + 1,
  }));

  // Sort by priority
  parsed.services.sort((a, b) => a.priority - b.priority);

  return parsed;
}
