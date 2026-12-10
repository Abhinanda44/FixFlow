# FixFlow

FixFlow is a React + Vite maintenance-management frontend backed by Supabase
authentication and Postgres. The interface is shared by four database roles:

| Role | Workspace |
| --- | --- |
| `requester` | Report issues, follow their own requests and updates |
| `manager` | Review requests, approve/reject, assign technicians, manage facilities |
| `technician` | Work assigned work orders through accept/progress/complete actions |
| `admin` | Read-only system-wide visibility of users, requests, work orders, and facilities |

Roles are read from `public.profiles.role` after sign-in. The frontend never
derives a role from an email address, user metadata, local state, or a role picker.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev
```

Vite starts at `http://localhost:3000`. Build the production bundle with:

```bash
npm run build
```

## Environment

Create `.env` in the project root:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
# Optional: public site URL used in password-reset emails
VITE_SITE_URL=https://your-production-domain.example
```

Only the anon/publishable key belongs in the browser. Never place a
`service_role` or secret key in this project.

## Authentication flow

1. `src/lib/supabase.js` creates the Supabase client with session persistence and
   automatic token refresh.
2. `/login` calls `signInWithPassword`, loads the matching `public.profiles` row
   by auth user ID, validates the role, and routes to that role's home.
3. `/signup` is public and requester-only. It sends `full_name` in user metadata
   and lets the database trigger create the profile with the `requester` role. It
   does not create profiles manually.
4. `/reset-password` receives Supabase recovery links, lets the user set a new
   password with `auth.updateUser`, then routes to their role home.
5. Missing profiles and invalid roles are rejected with a clear message and the
   session is signed out.
6. `ProtectedRoute` guards every workspace route by database role. Logout uses
   `supabase.auth.signOut()`.

The Supabase project must allow both `http://localhost:3000/reset-password`
(and the production equivalent) in **Authentication → URL Configuration →
Redirect URLs** for password reset emails to work.

Staff accounts (`admin@gmail.com`, `manager@gmail.com`,
`technician@gmail.com`) sign in through the same `/login` form. Passwords are
never hardcoded in the frontend and authorization is never decided by email
comparison.

## Database objects used

Tables: `profiles`, `buildings`, `rooms`, `assets`, `technician_profiles`,
`technician_skills`, `maintenance_requests`, `work_orders`,
`work_order_assignments`, `request_activity`, `notifications`.

RPCs used for workflow transitions:

- `review_maintenance_request(p_request_id, p_approved, p_message)`
- `assign_technician(p_request_id, p_technician_id, p_instructions, p_due_date)`
- `accept_work_order(p_work_order_id)`
- `update_work_order_progress(p_work_order_id, p_new_status, p_message)`
- `complete_work_order(p_work_order_id, p_completion_notes)`

The frontend does not directly update protected request/work-order statuses and
does not create work orders itself. Non-workflow management (buildings, rooms,
assets, technician profile fields, skills, availability, capacity) uses direct
table writes subject to the existing RLS policies.

## Manual verification

Without live staff credentials, real authentication and RPC flows cannot be
exercised automatically. Perform these checks in the browser:

### Requester

1. Open `/signup`, create an account, confirm the email if required, then sign in.
2. Confirm the app lands on `/requester/dashboard` and the profile name appears.
3. Submit a request from `/requester/new-request`; confirm it appears in
   `/requester/requests` with status **Awaiting review**.
4. Open the request and confirm the timeline, location, and notification states.
5. Try opening `/manager/dashboard`, `/technician/dashboard`, or
   `/admin/dashboard`; each should redirect back to the requester workspace.

### Manager

1. Sign in as a manager and confirm `/manager/dashboard` loads real counts.
2. Open `/manager/requests`, approve a request, then assign a technician with
   instructions and an optional due date. The work order should be created by RPC.
3. Reject a request and confirm its status becomes **Rejected** and activity is
   recorded.
4. Open `/manager/technicians`, edit skills, availability, and capacity.
5. Open `/manager/locations`, add/edit a building, room, and asset.
6. Confirm `/manager/reports` reflects the live records.

### Technician

1. Sign in as a technician and confirm only assigned work orders are visible.
2. Open a work order, accept it, start work, put it on hold, resume, and complete
   it with completion notes.
3. Confirm status changes appear on the manager and requester views.
4. Confirm another technician's work order is not exposed.

### Administrator

1. Sign in as an admin and confirm `/admin/dashboard` loads system counts.
2. Verify `/admin/users` lists profiles and database roles.
3. Verify `/admin/requests`, `/admin/work-orders`, `/admin/technicians`,
   `/admin/locations`, and `/admin/activity` all show live data.
4. Confirm a requester cannot reach any `/admin/*` route.

### Session behavior

1. Refresh while signed in; the session should persist.
2. Sign out from the profile menu; protected routes should return to `/login`.
3. Sign in as each role and confirm there is no redirect loop.

## Known limitations and database requirements

- Photo upload is intentionally disabled. The `maintenance-photos` storage
  bucket needs storage policies before browser uploads or private photo display
  can be enabled; the existing photo UI is a placeholder only.
- The public signup trigger must create `public.profiles` with `full_name` from
  metadata and assign `requester`. If it does not, signup will correctly fail
  with a "no profile" message.
- RLS must allow authenticated users to read the profiles needed for joined
  request/technician names. Otherwise names fall back to safe labels.
- Requesters can only see their own requests. To show the technician's
  completion report and completion timestamp, requesters also need read access
  to the work order attached to their own request. Apply
  `supabase/migrations/20261210_requesters_read_own_request_work_orders.sql`.
  It adds a SELECT policy scoped to
  `maintenance_requests.requester_id = auth.uid()` and grants no write access.
  Until it is applied, a completed request still opens, but its completion
  report reads "could not be loaded right now" instead of showing notes.
- Admin views are intentionally read-only. Role changes and staff account
  creation are performed through Supabase administration, not the frontend.
- Technician navigation keeps the original single-dashboard structure; the
  dashboard itself lists assigned work orders.
