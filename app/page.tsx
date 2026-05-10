"use client";

import { useState, useCallback, useEffect } from "react";

type ColorMode = "light" | "dark" | "auto";

interface Flight {
  flightNumber: string;
  airline: string;
  departureAirport: string;
  departureCity: string;
  departureTimezone: string;
  departureTime: string;
  arrivalAirport: string;
  arrivalCity: string;
  arrivalTimezone: string;
  arrivalTime: string;
  status: string;
}

function formatDateTime(isoString: string, timezone: string) {
  return new Date(isoString).toLocaleString("en-US", {
    timeZone: timezone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

function statusColor(status: string) {
  if (status === "On Time" || status === "Scheduled")
    return "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/30";
  if (status === "Delayed" || status === "In Air")
    return "text-yellow-700 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-900/30";
  return "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/30";
}

function FlightCard({ flight }: { flight: Flight }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-gray-900 dark:text-white">
            {flight.flightNumber}
          </span>
          <span className="ml-3 text-gray-500 dark:text-gray-400 text-sm">
            {flight.airline}
          </span>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor(flight.status)}`}>
          {flight.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
            Departure
          </p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {flight.departureAirport}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">{flight.departureCity}</p>
          <p className="text-sm text-gray-800 dark:text-gray-200 mt-1">
            {formatDateTime(flight.departureTime, flight.departureTimezone)}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{flight.departureTimezone}</p>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
            Arrival
          </p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {flight.arrivalAirport}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">{flight.arrivalCity}</p>
          <p className="text-sm text-gray-800 dark:text-gray-200 mt-1">
            {formatDateTime(flight.arrivalTime, flight.arrivalTimezone)}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{flight.arrivalTimezone}</p>
        </div>
      </div>
    </div>
  );
}

function GearIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  useLive: boolean;
  onToggleLive: (v: boolean) => void;
  colorMode: ColorMode;
  onColorMode: (m: ColorMode) => void;
}

function SettingsPanel({ open, onClose, useLive, onToggleLive, colorMode, onColorMode }: SettingsPanelProps) {
  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      {/* Panel */}
      <div className={`fixed top-0 right-0 z-50 h-full w-72 bg-white dark:bg-gray-900 shadow-xl flex flex-col transition-transform duration-200 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Close settings"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-6 px-5 py-6">
          {/* Data source toggle */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Data Source</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {useLive ? "Live data" : "Mock data"}
              </span>
              <button
                role="switch"
                aria-checked={useLive}
                onClick={() => onToggleLive(!useLive)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${useLive ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${useLive ? "translate-x-6" : "translate-x-1"}`} />
              </button>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {useLive ? "Using Aviationstack live API." : "Using hardcoded sample flights."}
            </p>
          </div>

          {/* Color mode */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Appearance</p>
            <div className="flex rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {(["light", "auto", "dark"] as ColorMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => onColorMode(mode)}
                  className={`flex-1 py-2 text-sm font-medium capitalize transition-colors
                    ${colorMode === mode
                      ? "bg-blue-600 text-white"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [useLive, setUseLive] = useState(false);
  const [colorMode, setColorMode] = useState<ColorMode>("auto");

  // Load persisted settings on mount
  useEffect(() => {
    const savedLive = localStorage.getItem("useLive");
    const savedMode = localStorage.getItem("colorMode") as ColorMode | null;
    if (savedLive !== null) setUseLive(savedLive === "true");
    if (savedMode) setColorMode(savedMode);
  }, []);

  // Apply color mode to <html> via JS — covers auto (system listener), light, and dark
  useEffect(() => {
    const html = document.documentElement;

    const applyDark = (dark: boolean) => html.classList.toggle("dark", dark);

    if (colorMode === "light") {
      applyDark(false);
      localStorage.setItem("colorMode", colorMode);
      return;
    }
    if (colorMode === "dark") {
      applyDark(true);
      localStorage.setItem("colorMode", colorMode);
      return;
    }
    // auto — follow system preference and keep listening for changes
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    applyDark(mq.matches);
    const listener = (e: MediaQueryListEvent) => applyDark(e.matches);
    mq.addEventListener("change", listener);
    localStorage.setItem("colorMode", colorMode);
    return () => mq.removeEventListener("change", listener);
  }, [colorMode]);

  const handleToggleLive = (val: boolean) => {
    setUseLive(val);
    localStorage.setItem("useLive", String(val));
  };

  const search = useCallback(async (value: string, useLiveData: boolean) => {
    if (!value.trim()) {
      setFlights([]);
      setSearched(false);
      setError(null);
      return;
    }
    setLoading(true);
    setSearched(true);
    setError(null);
    try {
      const params = new URLSearchParams({ q: value.trim() });
      if (!useLiveData) params.set("mock", "true");
      const res = await fetch(`/api/flights?${params}`);
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        setFlights([]);
      } else {
        setFlights(data.flights ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch flights");
      setFlights([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    search(query, useLive);
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center px-4 py-16 transition-colors">
      {/* Settings button */}
      <button
        onClick={() => setSettingsOpen(true)}
        className="fixed top-4 right-4 z-30 p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white shadow-sm transition-colors"
        aria-label="Open settings"
      >
        <GearIcon />
      </button>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        useLive={useLive}
        onToggleLive={handleToggleLive}
        colorMode={colorMode}
        onColorMode={setColorMode}
      />

      <div className="w-full max-w-xl">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 text-center">
          Flight Tracker
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-center mb-8">
          Enter a flight number to see departure and arrival details.
        </p>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. AA101, UA200, DL300"
            className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="rounded-xl bg-blue-600 px-6 py-3 text-white font-semibold shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Searching
              </>
            ) : "Search"}
          </button>
        </form>

        {!useLive && (
          <p className="mt-3 text-center text-xs text-yellow-600 dark:text-yellow-400">
            Mock data enabled — results are sample flights only.
          </p>
        )}

        <div className="mt-8 flex flex-col gap-4">
          {loading && (
            <p className="text-center text-gray-400 text-sm">Searching…</p>
          )}

          {!loading && error && (
            <div className="text-center p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <p className="text-red-600 dark:text-red-400 text-sm font-medium">
                Failed to fetch flights
              </p>
              <p className="text-red-500 dark:text-red-500 text-xs mt-1">{error}</p>
            </div>
          )}

          {!loading && !error && searched && flights.length === 0 && (
            <p className="text-center text-gray-400 text-sm">
              No flights found for &ldquo;{query}&rdquo;.
            </p>
          )}

          {!loading &&
            flights.map((flight) => (
              <FlightCard
                key={`${flight.flightNumber}-${flight.departureTime}`}
                flight={flight}
              />
            ))}
        </div>
      </div>
    </main>
  );
}
