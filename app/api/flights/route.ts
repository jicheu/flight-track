import type { NextRequest } from "next/server";

interface AviationstackFlight {
  flight: { iata: string; icao: string };
  airline: { name: string };
  departure: {
    iata: string;
    airport: string;
    timezone: string;
    scheduled: string;
    actual: string | null;
  };
  arrival: {
    iata: string;
    airport: string;
    timezone: string;
    scheduled: string;
    estimated: string | null;
    actual: string | null;
  };
  flight_status: string;
}

function getTodayISO(): string {
  return new Date().toISOString().split("T")[0];
}

function getMockFlights() {
  const today = getTodayISO();
  return [
    {
      flightNumber: "AA101",
      airline: "American Airlines",
      departureAirport: "JFK",
      departureCity: "New York",
      departureTimezone: "America/New_York",
      departureTime: `${today}T08:00:00`,
      arrivalAirport: "LAX",
      arrivalCity: "Los Angeles",
      arrivalTimezone: "America/Los_Angeles",
      arrivalTime: `${today}T11:30:00`,
      status: "On Time",
    },
    {
      flightNumber: "AA102",
      airline: "American Airlines",
      departureAirport: "LAX",
      departureCity: "Los Angeles",
      departureTimezone: "America/Los_Angeles",
      departureTime: `${today}T14:00:00`,
      arrivalAirport: "JFK",
      arrivalCity: "New York",
      arrivalTimezone: "America/New_York",
      arrivalTime: `${today}T22:15:00`,
      status: "On Time",
    },
    {
      flightNumber: "UA200",
      airline: "United Airlines",
      departureAirport: "ORD",
      departureCity: "Chicago",
      departureTimezone: "America/Chicago",
      departureTime: `${today}T09:30:00`,
      arrivalAirport: "SFO",
      arrivalCity: "San Francisco",
      arrivalTimezone: "America/Los_Angeles",
      arrivalTime: `${today}T12:45:00`,
      status: "Delayed",
    },
    {
      flightNumber: "DL300",
      airline: "Delta Airlines",
      departureAirport: "ATL",
      departureCity: "Atlanta",
      departureTimezone: "America/New_York",
      departureTime: `${today}T07:15:00`,
      arrivalAirport: "LHR",
      arrivalCity: "London",
      arrivalTimezone: "Europe/London",
      arrivalTime: `${today}T19:45:00`,
      status: "On Time",
    },
    {
      flightNumber: "BA400",
      airline: "British Airways",
      departureAirport: "LHR",
      departureCity: "London",
      departureTimezone: "Europe/London",
      departureTime: `${today}T10:30:00`,
      arrivalAirport: "CDG",
      arrivalCity: "Paris",
      arrivalTimezone: "Europe/Paris",
      arrivalTime: `${today}T12:45:00`,
      status: "On Time",
    },
  ];
}

function mapStatus(raw: string): string {
  switch (raw) {
    case "scheduled": return "Scheduled";
    case "active": return "In Air";
    case "landed": return "Landed";
    case "cancelled": return "Cancelled";
    case "diverted": return "Diverted";
    case "incident": return "Incident";
    default: return raw;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get("q")?.toUpperCase().trim() ?? "";
  const mock = searchParams.get("mock") === "true";

  if (!query) {
    return Response.json({ flights: [] });
  }

  if (mock) {
    const results = getMockFlights().filter((f) =>
      f.flightNumber.toUpperCase().includes(query)
    );
    return Response.json({ flights: results });
  }

  const apiKey = process.env.AVIATIONSTACK_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "API key not configured" }, { status: 500 });
  }

  const url = `https://api.aviationstack.com/v1/flights?access_key=${apiKey}&flight_iata=${encodeURIComponent(query)}&limit=10`;

  const res = await fetch(url);
  if (!res.ok) {
    return Response.json({ error: "Failed to fetch flight data" }, { status: 502 });
  }

  const data = await res.json();

  if (data.error) {
    return Response.json({ error: data.error.message ?? "API error" }, { status: 502 });
  }

  const flights = Array.isArray(data?.data)
    ? (data.data as AviationstackFlight[]).map((f) => ({
        flightNumber: f.flight.iata ?? f.flight.icao,
        airline: f.airline.name,
        departureAirport: f.departure.iata,
        departureCity: f.departure.airport,
        departureTimezone: f.departure.timezone,
        departureTime: f.departure.actual ?? f.departure.scheduled,
        arrivalAirport: f.arrival.iata,
        arrivalCity: f.arrival.airport,
        arrivalTimezone: f.arrival.timezone,
        arrivalTime: f.arrival.actual ?? f.arrival.estimated ?? f.arrival.scheduled,
        status: mapStatus(f.flight_status),
      }))
    : [];

  return Response.json({ flights });
}
