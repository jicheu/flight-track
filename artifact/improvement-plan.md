# Flight Tracker Improvement Plan

## Context

This plan addresses security vulnerabilities, missing error handling, and code quality issues discovered in the flight tracking application. The app is functional but needs hardening before production deployment.

---

## Phase 1: Critical Security Fixes

### 1.1 Switch API calls from HTTP to HTTPS
**File:** `app/api/flights/route.ts:125`

Change:
```typescript
const url = `http://api.aviationstack.com/...`
```
To:
```typescript
const url = `https://api.aviationstack.com/...`
```

### 1.2 Add `.env.example` template
**New file:** `.env.example`

```
AVIATIONSTACK_API_KEY=your_api_key_here
```

This documents required env vars without exposing real keys.

---

## Phase 2: Error Handling

### 2.1 Add error state to frontend
**File:** `app/page.tsx`

- Add `error` state alongside existing `flights`, `loading` states
- Wrap fetch in proper try/catch with error state updates
- Display error message to users when API fails

### 2.2 Validate API responses before parsing
**File:** `app/api/flights/route.ts:138`

Add type guard or optional chaining:
```typescript
const flights = Array.isArray(data?.data) 
  ? (data.data as AviationstackFlight[]).map(...)
  : [];
```

### 2.3 Add error boundary component
**New file:** `app/error.tsx`

Standard Next.js error boundary with fallback UI and reset button.

---

## Phase 3: Code Quality

### 3.1 Fix confusing parameter naming
**File:** `app/page.tsx:227`

Rename `mock` parameter to `useLive` to match its actual semantics:
```typescript
const search = useCallback(async (value: string, useLive: boolean) => {
  // ...
  if (!useLive) params.set("mock", "true");
```

### 3.2 Update mock data dates to be dynamic
**File:** `app/api/flights/route.ts:24-90`

Replace hardcoded "2024-04-06" with dynamic dates relative to today.

---

## Phase 4: UX Improvements

### 4.1 Add loading spinner
**File:** `app/page.tsx`

Replace "..." text with a simple animated spinner during search.

### 4.2 Distinguish "no results" from "error"
**File:** `app/page.tsx`

Show different messages:
- "No flights found for [query]" when `flights.length === 0` and no error
- "Failed to fetch flights: [reason]" when error state is set

---

## Files to Modify

| File | Changes |
|------|---------|
| `app/api/flights/route.ts` | HTTPS, response validation, dynamic mock dates |
| `app/page.tsx` | Error state, parameter rename, loading spinner, error display |
| `app/error.tsx` (new) | Error boundary component |
| `.env.example` (new) | Environment template |

---

## Verification

1. **Test mock mode:** Search for "AA101" with live toggle OFF → should return mock flight with today's date
2. **Test live mode:** Search for real flight with live toggle ON → should hit HTTPS endpoint
3. **Test error handling:** Disconnect network or use invalid API key → should show error message (not empty results)
4. **Test error boundary:** Introduce runtime error → should show fallback UI with reset option
5. **Check .env.example:** File should exist and document required variables

---

## Out of Scope (future work)

- Rate limiting / caching (would need additional infrastructure decisions)
- API key rotation (user action required)
- Logging/monitoring setup
