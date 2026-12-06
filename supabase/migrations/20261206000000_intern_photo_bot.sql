-- Intern photo bot: who may claim a destination, what they send, and what the owner approves.
-- Only the photo-bot edge function (service_role) touches these tables.

CREATE TABLE IF NOT EXISTS public.photo_queue (
  destination_id UUID PRIMARY KEY REFERENCES public.destinations(id) ON DELETE CASCADE,
  priority INT NOT NULL,
  rank INT NOT NULL,
  reason TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS photo_queue_rank_idx ON public.photo_queue (rank);

CREATE TABLE IF NOT EXISTS public.photo_interns (
  telegram_id BIGINT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'blocked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.photo_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  intern_id BIGINT NOT NULL REFERENCES public.photo_interns(telegram_id),
  status TEXT NOT NULL DEFAULT 'claimed'
    CHECK (status IN ('claimed', 'submitted', 'redo', 'approved', 'no_photo', 'released')),
  source TEXT,
  source_detail TEXT,
  admin_note TEXT,
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ
);
-- One open claim per place: two interns can never work on the same destination.
CREATE UNIQUE INDEX IF NOT EXISTS photo_claims_one_open_per_place
  ON public.photo_claims (destination_id) WHERE status IN ('claimed', 'submitted', 'redo');
CREATE INDEX IF NOT EXISTS photo_claims_intern_idx ON public.photo_claims (intern_id, status);

CREATE TABLE IF NOT EXISTS public.photo_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID NOT NULL REFERENCES public.photo_claims(id) ON DELETE CASCADE,
  telegram_file_id TEXT NOT NULL,
  telegram_file_unique_id TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  width INT NOT NULL,
  height INT NOT NULL,
  bytes INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (claim_id, telegram_file_unique_id)
);

-- Where each person is in a conversation: which claim is current, what the bot is waiting for.
CREATE TABLE IF NOT EXISTS public.photo_chat_state (
  telegram_id BIGINT PRIMARY KEY,
  state JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.photo_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_interns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_chat_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.photo_queue, public.photo_interns, public.photo_claims, public.photo_files, public.photo_chat_state
  FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.photo_queue, public.photo_interns, public.photo_claims, public.photo_files, public.photo_chat_state
  TO service_role;

-- Claim the next unclaimed place in rank order. Stale claims go back first.
CREATE OR REPLACE FUNCTION public.claim_next_place(p_intern BIGINT)
RETURNS TABLE (claim_id UUID, destination_id UUID, name TEXT, city TEXT, region TEXT, reason TEXT, priority INT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_pick UUID;
  v_claim UUID;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM photo_interns i WHERE i.telegram_id = p_intern AND i.status = 'active') THEN
    RAISE EXCEPTION 'not_active';
  END IF;

  UPDATE photo_claims c SET status = 'released'
  WHERE c.status = 'claimed' AND c.last_activity_at < NOW() - INTERVAL '3 days';

  IF (SELECT COUNT(*) FROM photo_claims c WHERE c.intern_id = p_intern AND c.status IN ('claimed', 'redo')) >= 2 THEN
    RAISE EXCEPTION 'too_many_claims';
  END IF;

  SELECT q.destination_id INTO v_pick
  FROM photo_queue q
  WHERE NOT EXISTS (
    SELECT 1 FROM photo_claims c
    WHERE c.destination_id = q.destination_id
      AND c.status IN ('claimed', 'submitted', 'redo', 'approved', 'no_photo')
  )
  ORDER BY q.rank
  LIMIT 1
  FOR UPDATE OF q SKIP LOCKED;

  IF v_pick IS NULL THEN RETURN; END IF;

  INSERT INTO photo_claims (destination_id, intern_id) VALUES (v_pick, p_intern) RETURNING id INTO v_claim;

  RETURN QUERY
  SELECT v_claim, d.id, d.name, d.city, d.region, q.reason, q.priority
  FROM destinations d JOIN photo_queue q ON q.destination_id = d.id
  WHERE d.id = v_pick;
END;
$$;

-- Publish an approved claim: its photos go first in the destination's images.
CREATE OR REPLACE FUNCTION public.approve_photo_claim(p_claim UUID, p_urls TEXT[])
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_destination UUID;
BEGIN
  SELECT c.destination_id INTO v_destination
  FROM photo_claims c WHERE c.id = p_claim AND c.status = 'submitted' FOR UPDATE;
  IF v_destination IS NULL THEN RAISE EXCEPTION 'not_submitted'; END IF;

  UPDATE destinations d
  SET images = p_urls || ARRAY(
    SELECT u FROM unnest(COALESCE(d.images, '{}'::TEXT[])) AS u WHERE NOT (u = ANY (p_urls))
  )
  WHERE d.id = v_destination;

  UPDATE photo_claims c SET status = 'approved', reviewed_at = NOW() WHERE c.id = p_claim;
END;
$$;

-- Every queued place with its latest state: open (nobody has it) or its claim's status.
CREATE OR REPLACE FUNCTION public.progress_counts()
RETURNS TABLE (priority INT, status TEXT, count BIGINT)
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT q.priority,
         COALESCE((
           SELECT c.status FROM photo_claims c
           WHERE c.destination_id = q.destination_id AND c.status <> 'released'
           ORDER BY c.claimed_at DESC LIMIT 1
         ), 'open') AS status,
         COUNT(*)
  FROM photo_queue q
  GROUP BY 1, 2;
$$;

REVOKE ALL ON FUNCTION public.claim_next_place(BIGINT), public.approve_photo_claim(UUID, TEXT[]),
  public.progress_counts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_next_place(BIGINT), public.approve_photo_claim(UUID, TEXT[]),
  public.progress_counts() TO service_role;

-- Private bucket for photos waiting for review. Skipped where Storage isn't installed (tests).
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('photo-submissions', 'photo-submissions', FALSE, 3145728, ARRAY['image/jpeg'])
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;
