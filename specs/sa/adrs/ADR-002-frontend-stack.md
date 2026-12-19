# 2. Frontend Stack

## Status: Accepted

## Context
The MVP needs a responsive, testable administration interface. The stack is fixed to React 18 and Vite.

## Decision
Use React 18 with Vite and TypeScript, Tailwind CSS or an equivalent existing lightweight utility system, React Router if route-level navigation is needed, and native browser form controls where possible. Components use stable `data-testid` hooks.

## Consequences
- Component-based UI supports parallel frontend implementation.
- TypeScript and Vite improve tooling and reproducibility.
- Complex state libraries are unnecessary for MVP.
