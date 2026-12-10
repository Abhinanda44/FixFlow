# FixFlow — Frontend Prototype Plan

## Scope and technical approach

Build a complete, responsive client-side maintenance-management prototype with React, Vite, JavaScript, JSX, React Router, `lucide-react`, and regular CSS. All data is local mock data and all mutations live in a React context; no backend, database, real authentication, real AI, server implementation, or API keys are part of this phase. The project must remain easy to install and run with `npm install` and `npm run dev`.

Use React Router for public, requester, manager, and technician routes. A `DemoContext` owns the active demo role, profile, mock requests/work orders/technicians, notification state, and actions for request creation, manager decisions, technician assignment, and work-order progression. Seed data is in `src/data`; deterministic local analysis suggestions illustrate AI intake without sending complaint information anywhere. Role switching and demo login are explicitly labeled as prototype behavior.

Each major page is its own `.jsx` module with its own `.css` file. Shared layouts, role navigation, top bar, common controls, request/work-order components, timelines, notifications, recommendation/AI panels, utilities, and shared styles remain separate. Use responsive CSS breakpoints for desktop sidebars, mobile navigation drawers, cards, forms, tables, and charts. Charts use simple accessible CSS/SVG-style visualizations rather than adding an unnecessary analytics dependency.

## Project structure and responsibilities

- `public/`: favicon and the route manifest served at `/manus-routes.json`.
- `src/main.jsx`, `App.jsx`, `App.css`, `routes/AppRoutes.jsx`: Vite entry, global app shell, and route definitions.
- `src/layouts/`: independent public and requester/manager/technician application shells with consistent navigation.
- `src/pages/public/`: landing page, demo login, and demo signup.
- `src/pages/requester/`: requester dashboard, complaint intake/AI demo, request list, and request detail.
- `src/pages/manager/`: manager dashboard, request review and work orders, technician management, locations/assets, and reports.
- `src/pages/technician/`: task-focused technician dashboard and work-order detail/progress actions.
- `src/components/common/`, `requests/`, `workOrders/`, and `dashboard/`: reusable controls, status/priority elements, request and work-order views, recommendation/AI surfaces, timelines, and activity/attention panels.
- `src/data/`: realistic mock requests, work orders, people, locations/assets, notifications, and dashboard/activity data.
- `src/context/`: client-only shared demo state and mock actions.
- `src/utils/`: date and status helpers.
- `src/styles/`: design tokens, global styles, and responsive rules.
- Root `package.json`, `vite.config.js`, `README.md`: standard React/Vite scripts, dependencies, and local run instructions.

## Design direction

Follow the supplied light, premium facilities-SaaS direction: quiet white and mist-gray surfaces, deep navy type, a distinct FixFlow blue as the primary action color, and restrained teal for supporting emphasis. Use spacious but operationally dense layouts, thin soft borders, modest elevation, clear typography hierarchy, rounded controls, and concise functional copy. Distinguish the app from generic templates with a compact geometric flow/repair mark, a left-anchored workspace frame, restrained status color, and connected progress timeline motifs. Interactions should be immediate, legible and reversible in mock state; animations are subtle and respect reduced-motion preferences.

Brand essence: a clear maintenance workflow for the people who report, coordinate, and repair facility issues; practical, calm, accountable. The wordmark pairs a simple linked-flow mark with “FixFlow.” Primary copy should be specific and credible—for example, “Maintenance, with a clear next step.” and “From first report to resolved.”

## Serving and dependencies

Vite serves the static client application on the existing project preview port. Use React, React DOM, React Router DOM, and Lucide React only; avoid chart libraries and backend dependencies. No environment secrets or runtime service configuration is required. Provide the route manifest before first server start and configure the platform development command to run Vite on port 3000 with host `0.0.0.0`.
