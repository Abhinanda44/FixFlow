# FixFlow — Delivery Outcomes

## Project foundation and constraints
- [x] Build a standard React + Vite project using JavaScript, JSX, regular CSS, React Router, reusable React components, and mock data for all application content. The project must install/run with `npm install` and `npm run dev`.
- [x] Do not add TypeScript/TSX, Tailwind, CSS Modules, Sass/SCSS, Next.js, a backend framework, Supabase, Firebase, a database, real authentication, a real AI API, server-side implementation, or any other explicitly out-of-scope backend/integration feature. Do not create `.ts`, `.tsx`, `.module.css`, or `.scss` files.
- [x] Preserve a clean modular project structure. Each major page has its own JSX and CSS files; reusable components, mock data, context, utility logic, and shared styles are separated. Do not put the whole app in one file or leave placeholder pages containing only a title.

## Shared UI, design, and responsive behavior
- [x] Create a polished, professional, modern, light-theme maintenance SaaS interface with white/light gray backgrounds, deep navy text, blue primary actions, teal/cyan secondary accent, subtle shadows, soft borders, rounded cards/buttons, clear hierarchy, spacious readable layouts, consistent typography, and minimal meaningful animations. Avoid an overly playful or generic AI-dashboard appearance.
- [x] Provide reusable logged-in layouts with FixFlow mark/wordmark, role-consistent sidebar navigation, top bar, profile/avatar, notifications, appropriate search, breadcrumbs/page titles, spacious main content, desktop sidebar collapse where practical, and responsive mobile menu/drawer.
- [x] Use Lucide icons through `lucide-react`, not emoji icons; use icons consistently and sparingly.
- [x] Every page works on desktop, laptop, tablet, and mobile: responsive sidebars/drawers, usable responsive tables, adapting cards, single-column mobile forms, no horizontal overflow, touch-friendly controls, responsive charts, and suitable spacing.
- [x] Implement reusable Sidebar, Top Navigation, Page Header, Stat Card, Status Badge, Priority Badge, Request Card, Request Table, Work-Order Card, Search Bar, Filter Controls, Modal, Confirmation Dialog, Empty State, Loading State, Notification Dropdown, Profile Dropdown, Request Timeline, Technician Recommendation Card, and AI Analysis Panel. Customize with props and avoid duplicated markup.

## Public experience
- [x] `/` landing page includes FixFlow navigation, Home/Features/How It Works/Login links, “Get Started” primary CTA, “Explore Demo” secondary CTA, clear hero, realistic dashboard preview, feature highlights, 3–4 workflow steps, AI-assisted intake explanation, explainable technician recommendation explanation, work-order tracking explanation, requester/manager/technician roles, and footer links. Use realistic claims, not exaggerated AI promises.
- [x] `/login` has FixFlow branding, email/password fields, show/hide password, remember checkbox, forgot password link, login button, signup link, and working mock demo login choices for requester, facility manager, and technician.
- [x] `/signup` has full name, email, password, confirm password, demo role selection, create-account action, login link, and basic validation; it is clearly a mock form, not actual account creation.

## Requester workflow
- [x] `/requester/dashboard` shows a welcome message; total, pending, in-progress, and completed summaries; recent requests; current status overview; quick submit action; recent notifications/updates; and a helpful empty state when there are no requests.
- [x] `/requester/new-request` provides title, description, category, building, floor, room, optional asset/equipment, optional photo, and contact fields. Categories include Electrical, Plumbing, HVAC/Air Conditioning, Furniture, IT/Network, Cleaning, Safety, and Other.
- [x] Complaint intake has a clearly simulated “Analyze with FixFlow AI” action that uses mock/predefined logic only, and displays suggested category, extracted location/asset details, missing information, suggested follow-up questions, and possible urgency indicators as editable suggestions with an explicit demo-AI note. Requesters can review and submit.
- [x] Before final submit, show a mock “Similar requests found” panel when appropriate, including similar title, location, status, and view link; let the requester continue if it is a different issue; never auto-merge or reject.
- [x] `/requester/requests` lists realistic requester-owned complaints and supports search, status filter, category filter, title, location, submission date, priority, status, and view details.
- [x] `/requester/requests/:id` shows title, description, ID, location, category, submitted date, priority, status, assigned technician when available, status timeline, technician updates, completion notes, and photos when available, clearly communicating progress through resolution.

## Manager workflow
- [x] `/manager/dashboard` shows welcome, total/open/high-priority/overdue/completed counts, technician workload, recent activity, request-category chart, and actionable Needs Attention queues for unassigned requests, high-priority requests, overdue work orders, requests awaiting review, and repeated complaints.
- [x] Every Needs Attention item has a clear action; managers can quickly identify what requires attention.
- [x] `/manager/requests` supports search, status/priority/category filters, request table, and a request detail panel or modal. Managers can open/review complaint information, edit suggested category/location, confirm priority, approve/reject, convert an approved request to a work order, assign a technician, and view possible duplicates.
- [x] Request review includes a clearly labeled frontend-demo technician recommendation panel listing multiple candidates, skills, availability, active workload, recommendation score, and reasons such as skill match, availability, and lower workload. The manager can manually select a technician and confirm assignment.
- [x] `/manager/technicians` provides technician list/profile cards or table, skills, availability, active work orders, workload indicator, add/edit modals, search, and filters, all with mock data.
- [x] `/manager/locations` provides simple buildings/floors/rooms/equipment assets, search and filters, location details, asset status, and recent maintenance history; it is not an advanced enterprise asset system.
- [x] `/manager/reports` has responsive, visually consistent basic charts/analytics for requests by status/category, average resolution time, technician workload, monthly request trend, and repeat-issue locations; no complicated predictive analytics.

## Technician workflow
- [x] `/technician/dashboard` is task-focused and shows assigned work orders, new assignments, in-progress jobs, completed jobs, high-priority tasks, due dates, and workload summary without exposing the full manager admin dashboard.
- [x] `/technician/work-orders/:id` shows work-order title, request description, location, priority, due date, requester, relevant asset, assignment details, status timeline, instructions/notes, photo-upload area, and completion notes.
- [x] Technician quick actions Accept, Start Work, Put on Hold, and Mark Completed update mock frontend state; completion notes can be added.

## Mock data, shared state, and interaction completeness
- [x] Keep realistic requesters, managers, technicians, maintenance requests, work orders, buildings, rooms, assets, notifications, dashboard statistics, and activity history in separate mock-data modules. Include examples such as broken ceiling fan, hostel bathroom leak, projector display issue, laboratory AC, network connectivity, and broken classroom furniture.
- [x] A simple React Context or equivalent client-side state provides demo role, data, and actions. Refresh may reset mock changes; no database/backend is used.
- [x] Navigation between all pages works; demo role login and role switching from profile menu work and lead to each correct dashboard; demo behavior is clearly separated from real authentication.
- [x] Search, filters, details opening, modal open/close, mock complaint submission, simulated AI analysis, duplicate suggestions, approve/reject, technician assignment, work-order status updates, and dashboard counts after mock mutations all work.
- [x] Add basic validation, semantic HTML, accessible input labels, and consistent loading, empty, and error states where appropriate. No broken imports, missing components, broken routes, dead links, or major console errors.

## Documentation and delivery
- [x] Include a useful README with local install/run instructions and prototype scope/limitations.
- [x] Before delivery, verify the project uses the required React/Vite/JSX/CSS stack, no prohibited technologies/files, all specified routes work, role demos and mock interactions function, responsive layouts are present, imports resolve, and it runs with `npm install` and `npm run dev`.
- [x] Deliver the complete source folder structure for local download and future development; do not implement backend services.
