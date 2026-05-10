# Flight Tracker Improvements

Goal: Harden the application with security fixes, error handling, and code quality improvements.

## Phase 1: Critical Security Fixes
- [x] Switch API endpoint from HTTP to HTTPS
- [x] Create `.env.example` template

## Phase 2: Error Handling
- [x] Add error state to frontend
- [x] Add proper try/catch with error display
- [x] Validate API responses before parsing
- [x] Create error boundary component (`app/error.tsx`)

## Phase 3: Code Quality
- [x] Fix confusing `mock` parameter naming → `useLiveData`
- [x] Update mock data dates to be dynamic

## Phase 4: UX Improvements
- [x] Add loading spinner
- [x] Distinguish "no results" from "error" states

## Open Questions
- None
