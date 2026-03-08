import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

// Mock fetch globally
global.fetch = jest.fn();

const mockSuccessResponse = {
  summary: "You need immediate medical attention. Multiple services are available.",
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
      steps: ["Call 911", "State your emergency"],
      priority: 1,
    },
    {
      id: "hospital-general",
      name: "City General Hospital",
      type: "medical",
      phone: "555-0100",
      address: "123 Main St",
      availability: "24/7",
      availabilityDetail: "ER open 24/7",
      description: "Full service hospital with ER.",
      steps: ["Go to emergency entrance", "Check in at front desk"],
      priority: 2,
    },
  ],
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("App", () => {
  it("renders the EmergenPoint brand name in the header", () => {
    render(<App />);
    // EmergenPoint appears in header brand span and footer — use class selector
    const brandEl = document.querySelector(".brand-name");
    expect(brandEl).toHaveTextContent("EmergenPoint");
  });

  it("renders the 911 emergency banner", () => {
    render(<App />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    // Use getAllByText since 911 appears in both banner and footer
    const elements = screen.getAllByText(/911/);
    expect(elements.length).toBeGreaterThan(0);
  });

  it("renders the search form", () => {
    render(<App />);
    expect(screen.getByLabelText(/Your Location/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Describe Your Emergency/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Find Emergency Services/i })
    ).toBeInTheDocument();
  });

  it("submit button is disabled when fields are empty", () => {
    render(<App />);
    const button = screen.getByRole("button", {
      name: /Find Emergency Services/i,
    });
    expect(button).toBeDisabled();
  });

  it("submit button is enabled when both fields are filled", () => {
    render(<App />);
    const locationInput = screen.getByLabelText(/Your Location/i);
    const situationInput = screen.getByLabelText(/Describe Your Emergency/i);

    fireEvent.change(locationInput, { target: { value: "Chicago, IL" } });
    fireEvent.change(situationInput, {
      target: { value: "I am having a medical emergency" },
    });

    const button = screen.getByRole("button", {
      name: /Find Emergency Services/i,
    });
    expect(button).not.toBeDisabled();
  });

  it("shows loading state while fetching", async () => {
    global.fetch.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                json: () => Promise.resolve(mockSuccessResponse),
              }),
            200
          )
        )
    );

    render(<App />);
    fireEvent.change(screen.getByLabelText(/Your Location/i), {
      target: { value: "Chicago, IL" },
    });
    fireEvent.change(screen.getByLabelText(/Describe Your Emergency/i), {
      target: { value: "Medical emergency" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Find Emergency Services/i })
    );

    expect(
      screen.getByText(/Locating Emergency Services/i)
    ).toBeInTheDocument();
  });

  it("displays services after successful fetch", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockSuccessResponse),
    });

    render(<App />);
    fireEvent.change(screen.getByLabelText(/Your Location/i), {
      target: { value: "Chicago, IL" },
    });
    fireEvent.change(screen.getByLabelText(/Describe Your Emergency/i), {
      target: { value: "Medical emergency" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Find Emergency Services/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText("Emergency Services (911)")
      ).toBeInTheDocument();
    });

    expect(screen.getByText("City General Hospital")).toBeInTheDocument();
    expect(screen.getByText(/2 services found/i)).toBeInTheDocument();
  });

  it("displays error message on API failure", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ message: "Service unavailable" }),
    });

    render(<App />);
    fireEvent.change(screen.getByLabelText(/Your Location/i), {
      target: { value: "Chicago, IL" },
    });
    fireEvent.change(screen.getByLabelText(/Describe Your Emergency/i), {
      target: { value: "I need help" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Find Emergency Services/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Unable to Load Services/i)
      ).toBeInTheDocument();
    });
  });

  it("displays the situation summary", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockSuccessResponse),
    });

    render(<App />);
    fireEvent.change(screen.getByLabelText(/Your Location/i), {
      target: { value: "Chicago, IL" },
    });
    fireEvent.change(screen.getByLabelText(/Describe Your Emergency/i), {
      target: { value: "Medical emergency" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Find Emergency Services/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Situation Summary/i)
      ).toBeInTheDocument();
    });
  });
});
