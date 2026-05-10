# Flight Tracker Architecture

## Overview

Flight Tracker is a Next.js application that allows users to search for flight information by flight number. It supports both live data from the AviationStack API and mock data for development/testing.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16.2 (App Router) |
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| API | Next.js Route Handlers |
| External Data | AviationStack API |

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              Browser                                     │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                     React Client Component                         │  │
│  │                        (app/page.tsx)                              │  │
│  │                                                                    │  │
│  │   ┌──────────┐    ┌──────────────┐    ┌───────────────────────┐  │  │
│  │   │  Search  │───▶│    State     │───▶│    Flight Cards       │  │  │
│  │   │   Form   │    │  Management  │    │    (results UI)       │  │  │
│  │   └──────────┘    └──────────────┘    └───────────────────────┘  │  │
│  │                          │                                        │  │
│  └──────────────────────────┼────────────────────────────────────────┘  │
│                             │ fetch()                                    │
└─────────────────────────────┼───────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         Next.js Server                                   │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                    API Route Handler                               │  │
│  │                  (app/api/flights/route.ts)                        │  │
│  │                                                                    │  │
│  │   ┌─────────────┐      ┌─────────────┐      ┌─────────────────┐  │  │
│  │   │   Parse     │─────▶│  Mock or    │─────▶│   Transform &   │  │  │
│  │   │   Query     │      │  Live?      │      │   Return JSON   │  │  │
│  │   └─────────────┘      └─────────────┘      └─────────────────┘  │  │
│  │                              │                                    │  │
│  └──────────────────────────────┼────────────────────────────────────┘  │
│                                 │ (if live)                              │
└─────────────────────────────────┼───────────────────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │    AviationStack API    │
                    │   (External Service)    │
                    └─────────────────────────┘
```

---

## Request Flow

### Search Flow Diagram

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  User    │     │  React   │     │   API    │     │ Aviation │     │  React   │
│  Input   │     │  State   │     │  Route   │     │  Stack   │     │    UI    │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │                │
     │ Enter flight   │                │                │                │
     │ number         │                │                │                │
     │───────────────▶│                │                │                │
     │                │                │                │                │
     │                │ setLoading(true)               │                │
     │                │ setError(null)                 │                │
     │                │────────────────────────────────────────────────▶│
     │                │                │                │                │
     │                │ GET /api/flights?q=AA101      │                │
     │                │───────────────▶│                │                │
     │                │                │                │                │
     │                │                │ (if useLive)   │                │
     │                │                │───────────────▶│                │
     │                │                │                │                │
     │                │                │◀───────────────│                │
     │                │                │  flight data   │                │
     │                │                │                │                │
     │                │◀───────────────│                │                │
     │                │  { flights: [...] }            │                │
     │                │                │                │                │
     │                │ setFlights(data)               │                │
     │                │ setLoading(false)              │                │
     │                │────────────────────────────────────────────────▶│
     │                │                │                │                │
     │◀───────────────────────────────────────────────────────────────────│
     │                │                │                │   Display      │
     │                │                │                │   FlightCards  │
     ▼                ▼                ▼                ▼                ▼
```

---

## Component Architecture

### Frontend Components

```
app/
├── layout.tsx          # Root layout (fonts, metadata)
├── page.tsx            # Main page component
│   │
│   ├── Home()          # Main client component
│   │   ├── State: query, flights, loading, error, settings
│   │   ├── search()    # Fetches flight data
│   │   └── Renders:
│   │       ├── SettingsPanel   # Slide-out settings
│   │       ├── Search Form     # Input + button
│   │       └── Flight Cards    # Results list
│   │
│   ├── FlightCard()    # Individual flight display
│   ├── SettingsPanel() # Settings UI (data source, theme)
│   └── GearIcon()      # Settings button icon
│
├── error.tsx           # Error boundary (catches runtime errors)
└── globals.css         # Tailwind styles + dark mode
```

### State Management

```
┌────────────────────────────────────────────────────────────────┐
│                        Home Component                          │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐│
│  │   query     │  │   flights   │  │        settings         ││
│  │  (string)   │  │  (Flight[]) │  │  useLive, colorMode     ││
│  └─────────────┘  └─────────────┘  └─────────────────────────┘│
│         │                │                     │               │
│         │                │                     │               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐│
│  │   loading   │  │    error    │  │       searched          ││
│  │  (boolean)  │  │  (string?)  │  │       (boolean)         ││
│  └─────────────┘  └─────────────┘  └─────────────────────────┘│
│                                                                │
│  Persistence: localStorage (useLive, colorMode)               │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## API Route Details

### Endpoint: `GET /api/flights`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | Yes | Flight number to search (case-insensitive) |
| `mock` | string | No | If "true", returns mock data |

**Response Format:**

```typescript
// Success
{ flights: Flight[] }

// Error
{ error: string }
```

### Data Flow in API Route

```
                    ┌─────────────────────┐
                    │   GET /api/flights  │
                    │    ?q=AA101&mock=   │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │  Parse & Validate   │
                    │  query parameters   │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Empty query?      │───Yes───▶ { flights: [] }
                    └──────────┬──────────┘
                               │ No
                               ▼
                    ┌─────────────────────┐
                    │   mock === "true"?  │───Yes───▶ Return filtered
                    └──────────┬──────────┘           mock flights
                               │ No
                               ▼
                    ┌─────────────────────┐
                    │  API key exists?    │───No────▶ { error: "API key
                    └──────────┬──────────┘              not configured" }
                               │ Yes
                               ▼
                    ┌─────────────────────┐
                    │  Fetch from         │
                    │  AviationStack API  │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │  Response OK?       │───No────▶ { error: "Failed to
                    └──────────┬──────────┘              fetch flight data" }
                               │ Yes
                               ▼
                    ┌─────────────────────┐
                    │  API returned       │───Yes───▶ { error: API message }
                    │  error object?      │
                    └──────────┬──────────┘
                               │ No
                               ▼
                    ┌─────────────────────┐
                    │  Transform data     │
                    │  to Flight format   │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │  { flights: [...] } │
                    └─────────────────────┘
```

---

## Error Handling

### Error Boundaries

```
┌──────────────────────────────────────────────────────────────┐
│                      app/layout.tsx                          │
│  ┌────────────────────────────────────────────────────────┐  │
│  │                    app/error.tsx                        │  │
│  │            (catches runtime errors)                     │  │
│  │  ┌──────────────────────────────────────────────────┐  │  │
│  │  │                 app/page.tsx                      │  │  │
│  │  │                                                   │  │  │
│  │  │   ┌─────────────────────────────────────────┐    │  │  │
│  │  │   │  try/catch in search()                  │    │  │  │
│  │  │   │  - Handles fetch failures               │    │  │  │
│  │  │   │  - Handles API error responses          │    │  │  │
│  │  │   │  - Sets error state for UI display      │    │  │  │
│  │  │   └─────────────────────────────────────────┘    │  │  │
│  │  │                                                   │  │  │
│  │  └──────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### Error Types

| Error Type | Handler | User Experience |
|------------|---------|-----------------|
| Network failure | try/catch in `search()` | Red error box with message |
| API returns error | Check `data.error` | Red error box with API message |
| Runtime exception | `app/error.tsx` | Full-page error with retry button |
| No results | State check | "No flights found" message |

---

## Data Models

### Flight Interface

```typescript
interface Flight {
  flightNumber: string;      // "AA101"
  airline: string;           // "American Airlines"
  departureAirport: string;  // "JFK"
  departureCity: string;     // "New York"
  departureTimezone: string; // "America/New_York"
  departureTime: string;     // ISO 8601 datetime
  arrivalAirport: string;    // "LAX"
  arrivalCity: string;       // "Los Angeles"
  arrivalTimezone: string;   // "America/Los_Angeles"
  arrivalTime: string;       // ISO 8601 datetime
  status: string;            // "On Time", "Delayed", "Cancelled"
}
```

### AviationStack Response Mapping

```
AviationStack API                    Flight Interface
─────────────────                    ────────────────
flight.iata              ──────▶     flightNumber
airline.name             ──────▶     airline
departure.iata           ──────▶     departureAirport
departure.airport        ──────▶     departureCity
departure.timezone       ──────▶     departureTimezone
departure.actual/scheduled ────▶     departureTime
arrival.iata             ──────▶     arrivalAirport
arrival.airport          ──────▶     arrivalCity
arrival.timezone         ──────▶     arrivalTimezone
arrival.actual/estimated/scheduled ─▶ arrivalTime
flight_status            ──────▶     status (mapped)
```

---

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `AVIATIONSTACK_API_KEY` | Yes (for live mode) | API key for AviationStack |

### Settings (localStorage)

| Key | Values | Default | Description |
|-----|--------|---------|-------------|
| `useLive` | "true"/"false" | "false" | Use live API or mock data |
| `colorMode` | "light"/"dark"/"auto" | "auto" | Theme preference |

---

## File Structure

```
flight-track/
├── app/
│   ├── api/
│   │   └── flights/
│   │       └── route.ts      # API endpoint
│   ├── error.tsx             # Error boundary
│   ├── globals.css           # Styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main UI
├── docs/
│   └── ARCHITECTURE.md       # This document
├── artifact/
│   └── improvement-plan.md   # Implementation plan
├── .env.example              # Env template
├── .env.local                # Actual env (not committed)
├── TASKS.md                  # Task tracking
└── package.json
```
