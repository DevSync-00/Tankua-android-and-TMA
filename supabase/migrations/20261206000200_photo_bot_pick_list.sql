-- Intern photo bot, second step: interns choose from a short random list instead of
-- being handed the next place. Builds on 20261206000000_intern_photo_bot.sql.

-- Ten open places, random within the best priority still open (so Featured and Popular
-- places get photos before the long tail). Claims with no activity for 3 days go back first.
CREATE OR REPLACE FUNCTION public.photo_pick_list(p_limit INT DEFAULT 10)
RETURNS TABLE (destination_id UUID, name TEXT, city TEXT, region TEXT, priority INT, reason TEXT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE photo_claims c SET status = 'released'
  WHERE c.status = 'claimed' AND c.last_activity_at < NOW() - INTERVAL '3 days';

  RETURN QUERY
  SELECT d.id, d.name, d.city, d.region, q.priority, q.reason
  FROM photo_queue q
  JOIN destinations d ON d.id = q.destination_id
  WHERE NOT EXISTS (
    SELECT 1 FROM photo_claims c
    WHERE c.destination_id = q.destination_id
      AND c.status IN ('claimed', 'submitted', 'redo', 'approved', 'no_photo')
  )
  ORDER BY q.priority, random()
  LIMIT p_limit;
END;
$$;

-- Claim one chosen place. Returns no row when someone else got there first.
CREATE OR REPLACE FUNCTION public.claim_place(p_intern BIGINT, p_destination UUID)
RETURNS TABLE (claim_id UUID, destination_id UUID, name TEXT, city TEXT, region TEXT, reason TEXT, priority INT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_claim UUID;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM photo_interns i WHERE i.telegram_id = p_intern AND i.status = 'active') THEN
    RAISE EXCEPTION 'not_active';
  END IF;

  UPDATE photo_claims c SET status = 'released'
  WHERE c.status = 'claimed' AND c.last_activity_at < NOW() - INTERVAL '3 days';

  IF EXISTS (SELECT 1 FROM photo_claims c WHERE c.intern_id = p_intern AND c.status IN ('claimed', 'redo')) THEN
    RAISE EXCEPTION 'already_working';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM photo_queue q WHERE q.destination_id = p_destination) THEN RETURN; END IF;
  IF EXISTS (
    SELECT 1 FROM photo_claims c
    WHERE c.destination_id = p_destination
      AND c.status IN ('claimed', 'submitted', 'redo', 'approved', 'no_photo')
  ) THEN RETURN; END IF;

  BEGIN
    INSERT INTO photo_claims (destination_id, intern_id) VALUES (p_destination, p_intern) RETURNING id INTO v_claim;
  EXCEPTION WHEN unique_violation THEN
    RETURN;
  END;

  RETURN QUERY
  SELECT v_claim, d.id, d.name, d.city, d.region, q.reason, q.priority
  FROM destinations d JOIN photo_queue q ON q.destination_id = d.id
  WHERE d.id = p_destination;
END;
$$;

REVOKE ALL ON FUNCTION public.photo_pick_list(INT), public.claim_place(BIGINT, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.photo_pick_list(INT), public.claim_place(BIGINT, UUID) TO service_role;
