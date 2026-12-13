-- Security and privacy rules for family event platform
-- 1. Private events must not appear in public search results.
-- 2. Guest contact details must not be exposed to other guests.
-- 3. Album uploads must be permission controlled.
-- 4. Event organizers control access to their event.
-- 5. Payment confirmation must be verified server side.
-- 6. QR tokens must not reveal personal information.
-- 7. Provide event deletion and data export options.
-- 8. Establish a retention policy for photos and guest data after event expiry.

ALTER TABLE IF EXISTS public.event_pages
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'unlisted'
    CHECK (visibility IN ('public', 'unlisted', 'private')),
  ADD COLUMN IF NOT EXISTS access_code_hash text,
  ADD COLUMN IF NOT EXISTS album_upload_policy text NOT NULL DEFAULT 'organizer_only'
    CHECK (album_upload_policy IN ('organizer_only', 'approved_guests', 'all_guests')),
  ADD COLUMN IF NOT EXISTS retention_days_after_expiry integer NOT NULL DEFAULT 30
    CHECK (retention_days_after_expiry >= 0),
  ADD COLUMN IF NOT EXISTS data_purged_at timestamptz;

-- 1. Public search view: strictly excludes private and unlisted events
CREATE OR REPLACE VIEW public.public_event_search AS
SELECT
  id,
  slug,
  category,
  title,
  start_at,
  end_at,
  venue,
  cover_image_url,
  status,
  visibility
FROM public.event_pages
WHERE status = 'published'
  AND visibility = 'public'
  AND data_purged_at IS NULL;

-- 2. Guest contact details protection: public/guest-safe RSVP view strips PII
CREATE OR REPLACE VIEW public.public_event_rsvps AS
SELECT
  id,
  event_id,
  guest_name,
  attending,
  party_size,
  created_at
FROM public.event_rsvps;

-- 5. Server-side payment verification ledger
CREATE TABLE IF NOT EXISTS public.payment_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text NOT NULL,
  event_id uuid REFERENCES public.event_pages(id) ON DELETE CASCADE,
  provider text NOT NULL,
  provider_reference text NOT NULL UNIQUE,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  currency text NOT NULL DEFAULT 'PKR',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'failed', 'refunded')),
  verified_by_server boolean NOT NULL DEFAULT false,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.payment_verifications ENABLE ROW LEVEL SECURITY;

-- Only service_role / server can insert or update verified payment records
DROP POLICY IF EXISTS "Service role manages payment verifications" ON public.payment_verifications;
CREATE POLICY "Service role manages payment verifications"
  ON public.payment_verifications
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- 6. Opaque QR tokens (no PII encoded)
CREATE TABLE IF NOT EXISTS public.event_qr_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.event_pages(id) ON DELETE CASCADE,
  rsvp_id uuid REFERENCES public.event_rsvps(id) ON DELETE CASCADE,
  opaque_token text NOT NULL UNIQUE,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.event_qr_tokens ENABLE ROW LEVEL SECURITY;

-- 7. Event deletion & data export RPCs (organizer-controlled)
CREATE OR REPLACE FUNCTION public.export_event_data(p_event_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'event', to_jsonb(e),
    'rsvps', COALESCE((SELECT jsonb_agg(to_jsonb(r)) FROM public.event_rsvps r WHERE r.event_id = e.id), '[]'::jsonb),
    'photos', COALESCE((SELECT jsonb_agg(to_jsonb(p)) FROM public.event_photos p WHERE p.event_id = e.id), '[]'::jsonb)
  )
  INTO v_result
  FROM public.event_pages e
  WHERE e.id = p_event_id
    AND e.owner_id = auth.uid();

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_event_completely(p_event_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.event_pages
  WHERE id = p_event_id
    AND owner_id = auth.uid();

  RETURN FOUND;
END;
$$;

-- 8. Retention policy purge for photos and guest data after event expiry
CREATE OR REPLACE FUNCTION public.purge_expired_event_data(p_now timestamptz DEFAULT now())
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_purged_count integer := 0;
BEGIN
  WITH expired_events AS (
    SELECT id
    FROM public.event_pages
    WHERE end_at IS NOT NULL
      AND data_purged_at IS NULL
      AND (end_at + make_interval(days => retention_days_after_expiry)) <= p_now
  ),
  deleted_photos AS (
    DELETE FROM public.event_photos
    WHERE event_id IN (SELECT id FROM expired_events)
  ),
  deleted_rsvps AS (
    DELETE FROM public.event_rsvps
    WHERE event_id IN (SELECT id FROM expired_events)
  ),
  marked_events AS (
    UPDATE public.event_pages
    SET data_purged_at = p_now
    WHERE id IN (SELECT id FROM expired_events)
    RETURNING id
  )
  SELECT count(*) INTO v_purged_count FROM marked_events;

  RETURN v_purged_count;
END;
$$;
