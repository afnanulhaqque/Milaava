-- Four-role RBAC system:
-- 1. platform_admin: Manage the complete platform
-- 2. event_organizer: Create and manage purchased events
-- 3. co_organizer: Manage assigned event features only
-- 4. guest: View event, RSVP, and use permitted tools (no registration required)

CREATE TABLE IF NOT EXISTS public.platform_roles (
  user_id uuid PRIMARY KEY,
  role text NOT NULL CHECK (role IN ('platform_admin', 'event_organizer', 'co_organizer', 'guest')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.event_co_organizers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.event_pages(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  assigned_by uuid NOT NULL,
  assigned_features text[] NOT NULL DEFAULT ARRAY[]::text[],
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, user_id)
);

ALTER TABLE public.platform_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_co_organizers ENABLE ROW LEVEL SECURITY;

-- Primary organizer controls co-organizer assignments for their own events
DROP POLICY IF EXISTS "Organizers manage co-organizers for own events" ON public.event_co_organizers;
CREATE POLICY "Organizers manage co-organizers for own events"
  ON public.event_co_organizers
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.event_pages e
      WHERE e.id = event_co_organizers.event_id
        AND e.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.event_pages e
      WHERE e.id = event_co_organizers.event_id
        AND e.owner_id = auth.uid()
    )
  );

-- Co-organizers can read their own assigned feature permissions
DROP POLICY IF EXISTS "Co-organizers view own assignments" ON public.event_co_organizers;
CREATE POLICY "Co-organizers view own assignments"
  ON public.event_co_organizers
  FOR SELECT
  USING (user_id = auth.uid());

-- Guests do not need to register to view published events or submit an RSVP
DROP POLICY IF EXISTS "Unauthenticated guests can submit RSVPs" ON public.event_rsvps;
CREATE POLICY "Unauthenticated guests can submit RSVPs"
  ON public.event_rsvps
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.event_pages e
      WHERE e.id = event_rsvps.event_id
        AND e.status = 'published'
    )
  );
