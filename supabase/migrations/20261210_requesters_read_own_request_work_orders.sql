-- FixFlow: let requesters read the work order for their own maintenance request.
--
-- Why: the requester request-detail page shows completion notes and the
-- completion timestamp, which live in public.work_orders. Without a SELECT
-- policy for requesters, the hydration query silently returns no work order
-- and the completion report cannot be shown.
--
-- Scope: a requester can only read work orders whose parent request has
-- requester_id = auth.uid(). Other users' work orders remain hidden. This
-- adds no INSERT/UPDATE/DELETE rights and does not disable RLS.
--
-- Safe to re-run: it drops only the policy created here.

drop policy if exists "requesters_read_own_request_work_orders"
  on public.work_orders;

create policy "requesters_read_own_request_work_orders"
  on public.work_orders
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.maintenance_requests as mr
      where mr.id = work_orders.request_id
        and mr.requester_id = auth.uid()
    )
  );
