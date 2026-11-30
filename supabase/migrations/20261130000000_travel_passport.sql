BEGIN;

-- ============================================================================
-- Tankua Travel Passport
--
-- A traveller earns one collectible card per qualifying booking. A booking
-- qualifies when the booking is completed and paid AND its trip was marked
-- completed by the provider or an admin (closeout_provider_trip). Nothing else
-- is assumed: `verification` records that the card rests on booking completion
-- only, so attendance checks can raise it later without reissuing cards.
--
-- Cards belong to a *place* (Lalibela, Gondar, Simien ...). Many destination
-- rows map onto one place, either explicitly (passport_destination_places) or
-- by matching the place's terms against the destination name and city. A
-- destination no place covers still gets a card, designed from its category
-- and region. One stamp is shown per place, however many trips went there.
--
-- Clients read the whole passport through one function, passport_document(),
-- so the mobile app, the Telegram Mini App and a future website all show the
-- same cards, stamps and achievements.
-- ============================================================================

CREATE TABLE public.passport_collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 64),
  title TEXT NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 80),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 600),
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Motif and palette keys are drawn by the shared passport art module
-- (src/passport/art.js, mirrored in the Mini App). Keep both lists in sync.
CREATE TABLE public.passport_places (
  key TEXT PRIMARY KEY CHECK (key ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(key) <= 48 AND key NOT LIKE 'destination-%'),
  title TEXT NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 60),
  native_name TEXT CHECK (native_name IS NULL OR length(native_name) BETWEEN 1 AND 60),
  subtitle TEXT NOT NULL DEFAULT '' CHECK (length(subtitle) <= 120),
  motif TEXT NOT NULL CHECK (motif IN (
    'rock-church', 'castle', 'stelae', 'walled-city', 'cross', 'lake', 'falls', 'highlands',
    'lobelia', 'cliff', 'acacia', 'volcano', 'salt', 'jebena', 'terraces', 'adey'
  )),
  palette TEXT NOT NULL CHECK (palette IN (
    'sandstone', 'royal', 'obsidian', 'harar', 'highland', 'lake', 'salt', 'lava',
    'savanna', 'coffee', 'gold', 'mist'
  )),
  edition TEXT NOT NULL DEFAULT 'classic' CHECK (edition IN ('classic', 'rare', 'legendary')),
  collection_id UUID REFERENCES public.passport_collections(id) ON DELETE SET NULL,
  match_terms TEXT[] NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Explicit destination -> place assignments; they win over term matching.
CREATE TABLE public.passport_destination_places (
  destination_id UUID PRIMARY KEY REFERENCES public.destinations(id) ON DELETE CASCADE,
  place_key TEXT NOT NULL REFERENCES public.passport_places(key) ON UPDATE CASCADE ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Event editions: a trip (Timkat in Gondar, say) can print its own card title
-- and artwork. The stamp still belongs to the place.
CREATE TABLE public.passport_trip_editions (
  trip_id UUID PRIMARY KEY REFERENCES public.trips(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 60),
  subtitle TEXT NOT NULL DEFAULT '' CHECK (length(subtitle) <= 120),
  motif TEXT CHECK (motif IS NULL OR motif IN (
    'rock-church', 'castle', 'stelae', 'walled-city', 'cross', 'lake', 'falls', 'highlands',
    'lobelia', 'cliff', 'acacia', 'volcano', 'salt', 'jebena', 'terraces', 'adey'
  )),
  palette TEXT CHECK (palette IS NULL OR palette IN (
    'sandstone', 'royal', 'obsidian', 'harar', 'highland', 'lake', 'salt', 'lava',
    'savanna', 'coffee', 'gold', 'mist'
  )),
  edition TEXT NOT NULL DEFAULT 'rare' CHECK (edition IN ('classic', 'rare', 'legendary')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.passport_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 64),
  title TEXT NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 60),
  description TEXT NOT NULL CHECK (length(btrim(description)) BETWEEN 1 AND 200),
  rule TEXT NOT NULL CHECK (rule IN ('trips', 'places', 'regions', 'year_trips', 'legendary', 'collection')),
  threshold INTEGER NOT NULL DEFAULT 1 CHECK (threshold BETWEEN 1 AND 1000),
  collection_id UUID REFERENCES public.passport_collections(id) ON DELETE CASCADE,
  motif TEXT NOT NULL DEFAULT 'adey' CHECK (motif IN (
    'rock-church', 'castle', 'stelae', 'walled-city', 'cross', 'lake', 'falls', 'highlands',
    'lobelia', 'cliff', 'acacia', 'volcano', 'salt', 'jebena', 'terraces', 'adey'
  )),
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK ((rule = 'collection') = (collection_id IS NOT NULL))
);

CREATE TABLE public.passport_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  -- One card per booking, ever. This is the duplicate-issuance guard.
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  trip_id UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  -- The stamp key the card was numbered under: a place key, or
  -- 'destination-<id>' for destinations no place covers.
  issued_place_key TEXT NOT NULL,
  serial_number INTEGER NOT NULL CHECK (serial_number > 0),
  travelled_on TIMESTAMPTZ,
  travelled_until TIMESTAMPTZ,
  -- What the trip looked like when the card was issued, so later catalogue
  -- edits or deletions never rewrite someone's travel history.
  snapshot JSONB NOT NULL DEFAULT '{}'::JSONB,
  verification TEXT NOT NULL DEFAULT 'booking_completed'
    CHECK (verification IN ('booking_completed', 'attendance_verified')),
  issue_source TEXT NOT NULL DEFAULT 'booking_completion'
    CHECK (issue_source IN ('booking_completion', 'admin')),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ,
  revoked_kind TEXT CHECK (revoked_kind IN ('system', 'admin')),
  revoked_reason TEXT CHECK (revoked_reason IS NULL OR length(revoked_reason) <= 300),
  UNIQUE (issued_place_key, serial_number),
  CHECK ((revoked_at IS NULL) = (revoked_kind IS NULL))
);

CREATE INDEX passport_cards_user_idx ON public.passport_cards (user_id) WHERE revoked_at IS NULL;
CREATE INDEX passport_cards_trip_idx ON public.passport_cards (trip_id);
CREATE INDEX passport_places_collection_idx ON public.passport_places (collection_id);

CREATE TRIGGER passport_collections_updated_at BEFORE UPDATE ON public.passport_collections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER passport_places_updated_at BEFORE UPDATE ON public.passport_places
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER passport_trip_editions_updated_at BEFORE UPDATE ON public.passport_trip_editions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER passport_achievements_updated_at BEFORE UPDATE ON public.passport_achievements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ----------------------------------------------------------------------------
-- Design resolution
-- ----------------------------------------------------------------------------

-- The place a destination belongs to, or NULL. `p_label` is the destination's
-- name and city, taken from the card snapshot when the destination is gone.
CREATE FUNCTION public.passport_place_key(p_destination_id UUID, p_label TEXT)
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT COALESCE(
    (SELECT m.place_key FROM public.passport_destination_places m
      JOIN public.passport_places p ON p.key = m.place_key AND p.is_active
      WHERE m.destination_id = p_destination_id),
    (SELECT p.key FROM public.passport_places p
      WHERE p.is_active AND EXISTS (
        SELECT 1 FROM unnest(p.match_terms) AS term
        -- Whole words only: 'omo' must not match 'Tomoca', nor 'bale' 'Ababa'.
        WHERE length(btrim(term)) > 0
          AND lower(COALESCE(p_label, '')) ~ ('\m' || regexp_replace(lower(btrim(term)), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') || '\M')
      )
      ORDER BY p.sort_order, p.key LIMIT 1)
  );
$$;

CREATE FUNCTION public.passport_default_motif(p_category TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE
    WHEN c ~ '(relig|sacred|monaster|church|pilgrim|spiritual)' THEN 'cross'
    WHEN c ~ '(histor|monument|heritage|ancestr|archae|museum)' THEN 'stelae'
    WHEN c ~ '(wildlife|safari|park|nature|eco|bird)' THEN 'acacia'
    WHEN c ~ '(adventure|trek|hik|mountain|climb)' THEN 'highlands'
    WHEN c ~ '(lake|cruise|water|river|boat|wellness|spa)' THEN 'lake'
    WHEN c ~ '(culinar|coffee|food)' THEN 'jebena'
    WHEN c ~ '(volcan|geolog)' THEN 'volcano'
    ELSE 'adey'
  END FROM (SELECT lower(COALESCE(p_category, '')) AS c) AS input;
$$;

CREATE FUNCTION public.passport_default_palette(p_region TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE
    WHEN r ~ 'amhara' THEN 'highland'
    WHEN r ~ 'tigray' THEN 'sandstone'
    WHEN r ~ 'afar' THEN 'lava'
    WHEN r ~ 'oromia' THEN 'coffee'
    WHEN r ~ 'addis' THEN 'gold'
    WHEN r ~ 'harar' THEN 'harar'
    WHEN r ~ '(snnp|south|sidama|central)' THEN 'savanna'
    WHEN r ~ '(somali|dire dawa)' THEN 'salt'
    WHEN r ~ '(gambel|benishangul)' THEN 'lake'
    ELSE 'gold'
  END FROM (SELECT lower(COALESCE(p_region, '')) AS r) AS input;
$$;

-- ----------------------------------------------------------------------------
-- Issuance
-- ----------------------------------------------------------------------------

-- Bring a booking's card in line with the booking: issue it when the booking
-- qualifies, withdraw it (as a system revocation) when the booking stops
-- qualifying, for example after a refund, and restore a system-withdrawn card
-- if the booking qualifies again. Cards an admin revoked stay revoked.
CREATE FUNCTION public.sync_passport_card(p_booking_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  booking JSONB;
  trip public.trips%ROWTYPE;
  destination public.destinations%ROWTYPE;
  existing public.passport_cards%ROWTYPE;
  qualifies BOOLEAN;
  booking_destination UUID;
  stamp_key TEXT;
  next_serial INTEGER;
  provider_name TEXT;
BEGIN
  SELECT to_jsonb(b) INTO booking FROM public.bookings AS b WHERE b.id = p_booking_id;
  IF booking IS NULL THEN RETURN; END IF;
  SELECT * INTO trip FROM public.trips WHERE id = (booking->>'trip_id')::UUID;

  qualifies := booking->>'user_id' IS NOT NULL
    AND booking->>'status' = 'completed'
    AND booking->>'payment_status' = 'paid'
    AND trip.id IS NOT NULL AND trip.status = 'completed';

  SELECT * INTO existing FROM public.passport_cards WHERE booking_id = p_booking_id FOR UPDATE;
  IF FOUND THEN
    IF NOT qualifies AND existing.revoked_at IS NULL THEN
      UPDATE public.passport_cards
      SET revoked_at = NOW(), revoked_kind = 'system', revoked_reason = 'The booking no longer qualifies.'
      WHERE id = existing.id;
    ELSIF qualifies AND existing.revoked_kind = 'system' THEN
      UPDATE public.passport_cards SET revoked_at = NULL, revoked_kind = NULL, revoked_reason = NULL
      WHERE id = existing.id;
    END IF;
    RETURN;
  END IF;
  IF NOT qualifies THEN RETURN; END IF;

  booking_destination := COALESCE(trip.destination_id, (booking->>'destination_id')::UUID);
  SELECT * INTO destination FROM public.destinations WHERE id = booking_destination;
  SELECT p.name INTO provider_name FROM public.providers AS p WHERE p.id = trip.provider_id;

  stamp_key := COALESCE(
    public.passport_place_key(destination.id, concat_ws(' ', destination.name, destination.city)),
    'destination-' || COALESCE(destination.id::TEXT, trip.id::TEXT)
  );

  -- Serial numbers count up per place across all travellers. The lock keeps
  -- two cards for the same place from taking the same number.
  PERFORM pg_advisory_xact_lock(hashtext('passport-serial:' || stamp_key));
  SELECT COALESCE(max(serial_number), 0) + 1 INTO next_serial
  FROM public.passport_cards WHERE issued_place_key = stamp_key;

  INSERT INTO public.passport_cards (
    user_id, booking_id, trip_id, destination_id, issued_place_key, serial_number,
    travelled_on, travelled_until, snapshot
  ) VALUES (
    (booking->>'user_id')::UUID, p_booking_id, trip.id, destination.id, stamp_key, next_serial,
    trip.departure_date, public.trip_expected_end(trip),
    jsonb_strip_nulls(jsonb_build_object(
      'destination_name', COALESCE(destination.name, booking->>'destination_name', booking->>'church_name'),
      'city', destination.city,
      'region', destination.region,
      'category', destination.category,
      'location', destination.location,
      'image', CASE WHEN jsonb_typeof(to_jsonb(destination.images)) = 'array'
        THEN to_jsonb(destination.images)->0 END,
      'provider_name', provider_name,
      'seats', booking->'seats'
    ))
  )
  ON CONFLICT (booking_id) DO NOTHING;
END;
$$;

CREATE FUNCTION public.passport_sync_booking()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.sync_passport_card(NEW.id);
  RETURN NULL;
END;
$$;

CREATE TRIGGER zz_passport_sync_booking
  AFTER INSERT OR UPDATE OF status, payment_status, trip_id ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.passport_sync_booking();

-- A trip leaving or entering 'completed' re-checks its bookings. The normal
-- closeout path completes the trip first and its bookings next; the booking
-- trigger issues the cards then.
CREATE FUNCTION public.passport_sync_trip()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE target_booking UUID;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND 'completed' IN (NEW.status, OLD.status) THEN
    FOR target_booking IN
      SELECT b.id FROM public.bookings AS b WHERE b.trip_id = NEW.id
        AND (b.status = 'completed' OR EXISTS (SELECT 1 FROM public.passport_cards c WHERE c.booking_id = b.id))
    LOOP
      PERFORM public.sync_passport_card(target_booking);
    END LOOP;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER zz_passport_sync_trip AFTER UPDATE OF status ON public.trips
  FOR EACH ROW EXECUTE FUNCTION public.passport_sync_trip();

-- ----------------------------------------------------------------------------
-- The passport document
-- ----------------------------------------------------------------------------

CREATE FUNCTION public.passport_document(p_user_id UUID)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  holder JSONB;
  result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'name', NULLIF(btrim(u.name), ''),
    'member_since', u.created_at,
    'passport_number', 'TK-' || upper(substr(replace(u.id::TEXT, '-', ''), 1, 4)) || '-'
      || upper(substr(replace(u.id::TEXT, '-', ''), 5, 4))
  ) INTO holder FROM public.users AS u WHERE u.id = p_user_id;
  IF holder IS NULL THEN RETURN NULL; END IF;

  WITH base AS (
    SELECT c.*,
      COALESCE(
        public.passport_place_key(c.destination_id, concat_ws(' ', c.snapshot->>'destination_name', c.snapshot->>'city')),
        CASE WHEN c.issued_place_key LIKE 'destination-%' THEN c.issued_place_key END,
        'destination-' || COALESCE(c.destination_id::TEXT, c.id::TEXT)
      ) AS stamp_key
    FROM public.passport_cards AS c
    WHERE c.user_id = p_user_id AND c.revoked_at IS NULL
  ),
  cards AS (
    SELECT b.*,
      COALESCE(b.travelled_on, b.issued_at) AS at,
      NULLIF(btrim(b.snapshot->>'region'), '') AS region,
      p.key AS place_key,
      COALESCE(p.title, b.snapshot->>'destination_name', 'Tankua journey') AS place_title,
      p.native_name,
      COALESCE(e.title, p.title, b.snapshot->>'destination_name', 'Tankua journey') AS title,
      COALESCE(NULLIF(e.subtitle, ''), NULLIF(p.subtitle, ''),
        NULLIF(concat_ws(', ', NULLIF(b.snapshot->>'city', ''), NULLIF(b.snapshot->>'region', '')), ''), '') AS subtitle,
      COALESCE(e.motif, p.motif, public.passport_default_motif(b.snapshot->>'category')) AS motif,
      COALESCE(e.palette, p.palette, public.passport_default_palette(b.snapshot->>'region')) AS palette,
      COALESCE(e.edition, p.edition, 'classic') AS edition,
      e.trip_id IS NOT NULL AS is_event_edition,
      p.collection_id
    FROM base AS b
    LEFT JOIN public.passport_places AS p ON p.key = b.stamp_key AND p.is_active
    LEFT JOIN public.passport_trip_editions AS e ON e.trip_id = b.trip_id
  ),
  stamps AS (
    SELECT DISTINCT ON (stamp_key) stamp_key, place_key, place_title, native_name,
      COALESCE(place_key_motif, motif) AS motif, COALESCE(place_key_palette, palette) AS palette,
      region, snapshot->'location' AS location, collection_id,
      min(at) OVER (PARTITION BY stamp_key) AS first_visit,
      max(at) OVER (PARTITION BY stamp_key) AS latest_visit,
      count(*) OVER (PARTITION BY stamp_key) AS visits
    FROM (
      SELECT cards.*, p.motif AS place_key_motif, p.palette AS place_key_palette
      FROM cards LEFT JOIN public.passport_places p ON p.key = cards.place_key
    ) AS withplace
    ORDER BY stamp_key, at
  ),
  place_firsts AS (SELECT stamp_key, first_visit AS at FROM stamps),
  region_firsts AS (SELECT region, min(at) AS at FROM cards WHERE region IS NOT NULL GROUP BY region),
  years AS (
    SELECT extract(YEAR FROM at AT TIME ZONE 'Africa/Addis_Ababa')::INTEGER AS year,
      count(*) AS trips, count(DISTINCT stamp_key) AS places
    FROM cards GROUP BY 1
  ),
  collection_members AS (
    SELECT col.id AS collection_id, p.key, p.title, p.native_name, p.motif, p.palette, p.edition, p.sort_order,
      s.first_visit
    FROM public.passport_collections col
    JOIN public.passport_places p ON p.collection_id = col.id AND p.is_active
    LEFT JOIN stamps s ON s.place_key = p.key
    WHERE col.is_published
  ),
  achievement_progress AS (
    SELECT a.*,
      CASE a.rule
        WHEN 'trips' THEN (SELECT count(*) FROM cards)
        WHEN 'places' THEN (SELECT count(*) FROM place_firsts)
        WHEN 'regions' THEN (SELECT count(*) FROM region_firsts)
        WHEN 'year_trips' THEN COALESCE((SELECT max(trips) FROM years), 0)
        WHEN 'legendary' THEN (SELECT count(*) FROM cards WHERE edition = 'legendary')
        WHEN 'collection' THEN (SELECT count(first_visit) FROM collection_members m WHERE m.collection_id = a.collection_id)
      END AS progress,
      CASE WHEN a.rule = 'collection'
        THEN (SELECT count(*) FROM collection_members m WHERE m.collection_id = a.collection_id)
        ELSE a.threshold END AS goal
    FROM public.passport_achievements AS a
    WHERE a.is_published AND (a.rule <> 'collection' OR EXISTS (
      SELECT 1 FROM public.passport_collections col WHERE col.id = a.collection_id AND col.is_published))
  ),
  achievements AS (
    SELECT ap.*,
      CASE WHEN ap.goal > 0 AND ap.progress >= ap.goal THEN
        CASE ap.rule
          WHEN 'trips' THEN (SELECT at FROM cards ORDER BY at OFFSET ap.goal - 1 LIMIT 1)
          WHEN 'places' THEN (SELECT at FROM place_firsts ORDER BY at OFFSET ap.goal - 1 LIMIT 1)
          WHEN 'regions' THEN (SELECT at FROM region_firsts ORDER BY at OFFSET ap.goal - 1 LIMIT 1)
          WHEN 'legendary' THEN (SELECT at FROM cards WHERE edition = 'legendary' ORDER BY at OFFSET ap.goal - 1 LIMIT 1)
          WHEN 'year_trips' THEN (
            SELECT min(nth.at) FROM years y CROSS JOIN LATERAL (
              SELECT c.at FROM cards c
              WHERE extract(YEAR FROM c.at AT TIME ZONE 'Africa/Addis_Ababa')::INTEGER = y.year
              ORDER BY c.at OFFSET ap.goal - 1 LIMIT 1
            ) AS nth WHERE y.trips >= ap.goal)
          WHEN 'collection' THEN (SELECT max(first_visit) FROM collection_members m WHERE m.collection_id = ap.collection_id)
        END
      END AS earned_at
    FROM achievement_progress AS ap
  )
  SELECT jsonb_build_object(
    'version', 1,
    'holder', holder,
    'stats', jsonb_build_object(
      'trips', (SELECT count(*) FROM cards),
      'places', (SELECT count(*) FROM stamps),
      'regions', (SELECT count(*) FROM region_firsts),
      'days_travelled', COALESCE((SELECT sum(GREATEST(1, ceil(extract(EPOCH FROM (
        COALESCE(travelled_until, travelled_on) - travelled_on)) / 86400.0)::INTEGER)) FROM cards WHERE travelled_on IS NOT NULL), 0),
      'first_trip', (SELECT min(at) FROM cards),
      'latest_trip', (SELECT max(at) FROM cards),
      'years', COALESCE((SELECT jsonb_agg(jsonb_build_object('year', year, 'trips', trips, 'places', places) ORDER BY year DESC) FROM years), '[]'::JSONB)
    ),
    'cards', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'id', c.id,
      'booking_id', c.booking_id,
      'trip_id', c.trip_id,
      'destination_id', c.destination_id,
      'stamp_key', c.stamp_key,
      'place_key', c.place_key,
      'title', c.title,
      'native_name', c.native_name,
      'subtitle', c.subtitle,
      'motif', c.motif,
      'palette', c.palette,
      'edition', c.edition,
      'event_edition', c.is_event_edition,
      'serial_number', c.serial_number,
      'travelled_on', c.travelled_on,
      'travelled_until', c.travelled_until,
      'issued_at', c.issued_at,
      'verification', c.verification,
      'destination_name', c.snapshot->>'destination_name',
      'region', c.region,
      'city', c.snapshot->>'city',
      'location', c.snapshot->'location',
      'image', c.snapshot->'image',
      'provider_name', c.snapshot->>'provider_name',
      'seats', c.snapshot->'seats'
    ) ORDER BY c.at DESC, c.issued_at DESC) FROM cards c), '[]'::JSONB),
    'stamps', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'stamp_key', s.stamp_key,
      'place_key', s.place_key,
      'title', s.place_title,
      'native_name', s.native_name,
      'motif', s.motif,
      'palette', s.palette,
      'region', s.region,
      'location', s.location,
      'first_visit', s.first_visit,
      'latest_visit', s.latest_visit,
      'visits', s.visits
    ) ORDER BY s.first_visit) FROM stamps s), '[]'::JSONB),
    'collections', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'slug', col.slug,
      'title', col.title,
      'description', col.description,
      'total', (SELECT count(*) FROM collection_members m WHERE m.collection_id = col.id),
      'collected', (SELECT count(first_visit) FROM collection_members m WHERE m.collection_id = col.id),
      'places', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'place_key', m.key, 'title', m.title, 'native_name', m.native_name, 'motif', m.motif,
        'palette', m.palette, 'edition', m.edition, 'collected', m.first_visit IS NOT NULL,
        'first_visit', m.first_visit
      ) ORDER BY m.sort_order, m.key) FROM collection_members m WHERE m.collection_id = col.id), '[]'::JSONB)
    ) ORDER BY col.sort_order, col.title)
      FROM public.passport_collections col
      WHERE col.is_published AND EXISTS (SELECT 1 FROM collection_members m WHERE m.collection_id = col.id)), '[]'::JSONB),
    'achievements', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'slug', a.slug,
      'title', a.title,
      'description', a.description,
      'motif', a.motif,
      'rule', a.rule,
      'goal', a.goal,
      'progress', LEAST(a.progress, a.goal),
      'earned', a.earned_at IS NOT NULL,
      'earned_at', a.earned_at
    ) ORDER BY (a.earned_at IS NULL), a.sort_order, a.slug) FROM achievements a WHERE a.goal > 0), '[]'::JSONB)
  ) INTO result;

  RETURN result;
END;
$$;

CREATE FUNCTION public.get_my_passport()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in to view your passport' USING ERRCODE = '42501';
  END IF;
  RETURN public.passport_document(auth.uid());
END;
$$;

-- For trusted servers that authenticate travellers themselves (the Telegram
-- Mini App worker). Granted to service_role only.
CREATE FUNCTION public.get_passport_for_user(p_user_id UUID)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.passport_document(p_user_id);
$$;

-- ----------------------------------------------------------------------------
-- Admin tools
-- ----------------------------------------------------------------------------

CREATE FUNCTION public.passport_require_admin()
RETURNS UUID LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT COALESCE(public.is_admin_user(auth.uid()::TEXT), FALSE) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;
  RETURN COALESCE(public.current_admin_id(), auth.uid());
END;
$$;

CREATE FUNCTION public.admin_passport_overview()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.passport_require_admin();
  RETURN jsonb_build_object(
    'issued', (SELECT count(*) FROM public.passport_cards WHERE revoked_at IS NULL),
    'revoked', (SELECT count(*) FROM public.passport_cards WHERE revoked_at IS NOT NULL),
    'travellers', (SELECT count(DISTINCT user_id) FROM public.passport_cards WHERE revoked_at IS NULL),
    'missing', (SELECT count(*) FROM public.bookings b JOIN public.trips t ON t.id = b.trip_id
      WHERE b.user_id IS NOT NULL AND b.status = 'completed' AND b.payment_status = 'paid' AND t.status = 'completed'
        AND NOT EXISTS (SELECT 1 FROM public.passport_cards c WHERE c.booking_id = b.id))
  );
END;
$$;

-- Issue cards for qualifying bookings that have none (for example bookings
-- completed while the passport trigger was disabled). Never issues a card for
-- a booking that does not qualify.
CREATE FUNCTION public.admin_issue_missing_passport_cards()
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  admin_id UUID := public.passport_require_admin();
  target_booking UUID;
  issued INTEGER := 0;
BEGIN
  FOR target_booking IN
    SELECT b.id FROM public.bookings b JOIN public.trips t ON t.id = b.trip_id
    WHERE b.user_id IS NOT NULL AND b.status = 'completed' AND b.payment_status = 'paid' AND t.status = 'completed'
      AND NOT EXISTS (SELECT 1 FROM public.passport_cards c WHERE c.booking_id = b.id)
  LOOP
    PERFORM public.sync_passport_card(target_booking);
    UPDATE public.passport_cards SET issue_source = 'admin' WHERE passport_cards.booking_id = target_booking;
    issued := issued + 1;
  END LOOP;
  IF issued > 0 THEN
    INSERT INTO public.audit_logs (actor_type, actor_id, action, entity_type, new_values)
    VALUES ('admin', admin_id, 'passport.issue_missing', 'passport_card', jsonb_build_object('issued', issued));
  END IF;
  RETURN issued;
END;
$$;

CREATE FUNCTION public.admin_revoke_passport_card(p_card_id UUID, p_reason TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  admin_id UUID := public.passport_require_admin();
  reason TEXT := btrim(COALESCE(p_reason, ''));
BEGIN
  IF length(reason) NOT BETWEEN 1 AND 300 THEN
    RAISE EXCEPTION 'Enter a reason of up to 300 characters';
  END IF;
  UPDATE public.passport_cards SET revoked_at = NOW(), revoked_kind = 'admin', revoked_reason = reason
  WHERE id = p_card_id AND revoked_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Card is unavailable'; END IF;
  INSERT INTO public.audit_logs (actor_type, actor_id, action, entity_type, entity_id, new_values)
  VALUES ('admin', admin_id, 'passport.revoke', 'passport_card', p_card_id, jsonb_build_object('reason', reason));
END;
$$;

CREATE FUNCTION public.admin_restore_passport_card(p_card_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  admin_id UUID := public.passport_require_admin();
  card public.passport_cards%ROWTYPE;
BEGIN
  SELECT * INTO card FROM public.passport_cards WHERE id = p_card_id AND revoked_at IS NOT NULL FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Card is unavailable'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.bookings b JOIN public.trips t ON t.id = b.trip_id
    WHERE b.id = card.booking_id AND b.status = 'completed' AND b.payment_status = 'paid' AND t.status = 'completed'
  ) THEN
    RAISE EXCEPTION 'The booking no longer qualifies for a passport card';
  END IF;
  UPDATE public.passport_cards SET revoked_at = NULL, revoked_kind = NULL, revoked_reason = NULL WHERE id = p_card_id;
  INSERT INTO public.audit_logs (actor_type, actor_id, action, entity_type, entity_id)
  VALUES ('admin', admin_id, 'passport.restore', 'passport_card', p_card_id);
END;
$$;

-- ----------------------------------------------------------------------------
-- Access
-- ----------------------------------------------------------------------------

ALTER TABLE public.passport_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passport_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passport_destination_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passport_trip_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passport_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passport_cards ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.passport_collections, public.passport_places, public.passport_destination_places,
  public.passport_trip_editions, public.passport_achievements, public.passport_cards
  FROM PUBLIC, anon, authenticated;

-- The catalogue is edited from the admin portal; travellers read it through
-- passport_document().
GRANT SELECT, INSERT, UPDATE, DELETE ON public.passport_collections, public.passport_places,
  public.passport_destination_places, public.passport_trip_editions, public.passport_achievements TO authenticated;

CREATE POLICY passport_collections_admin ON public.passport_collections FOR ALL TO authenticated
  USING ((SELECT public.is_admin_user(auth.uid()::TEXT))) WITH CHECK ((SELECT public.is_admin_user(auth.uid()::TEXT)));
CREATE POLICY passport_places_admin ON public.passport_places FOR ALL TO authenticated
  USING ((SELECT public.is_admin_user(auth.uid()::TEXT))) WITH CHECK ((SELECT public.is_admin_user(auth.uid()::TEXT)));
CREATE POLICY passport_destination_places_admin ON public.passport_destination_places FOR ALL TO authenticated
  USING ((SELECT public.is_admin_user(auth.uid()::TEXT))) WITH CHECK ((SELECT public.is_admin_user(auth.uid()::TEXT)));
CREATE POLICY passport_trip_editions_admin ON public.passport_trip_editions FOR ALL TO authenticated
  USING ((SELECT public.is_admin_user(auth.uid()::TEXT))) WITH CHECK ((SELECT public.is_admin_user(auth.uid()::TEXT)));
CREATE POLICY passport_achievements_admin ON public.passport_achievements FOR ALL TO authenticated
  USING ((SELECT public.is_admin_user(auth.uid()::TEXT))) WITH CHECK ((SELECT public.is_admin_user(auth.uid()::TEXT)));

-- Cards are written only by the functions above.
GRANT SELECT ON public.passport_cards TO authenticated;
CREATE POLICY passport_cards_own ON public.passport_cards FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY passport_cards_admin ON public.passport_cards FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_user(auth.uid()::TEXT)));

REVOKE ALL ON FUNCTION
  public.passport_place_key(UUID, TEXT), public.passport_default_motif(TEXT), public.passport_default_palette(TEXT),
  public.sync_passport_card(UUID), public.passport_sync_booking(), public.passport_sync_trip(),
  public.passport_document(UUID), public.get_my_passport(), public.get_passport_for_user(UUID),
  public.passport_require_admin(), public.admin_passport_overview(), public.admin_issue_missing_passport_cards(),
  public.admin_revoke_passport_card(UUID, TEXT), public.admin_restore_passport_card(UUID)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_my_passport() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_passport_for_user(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_passport_overview(), public.admin_issue_missing_passport_cards(),
  public.admin_revoke_passport_card(UUID, TEXT), public.admin_restore_passport_card(UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- Starting catalogue. Admins can edit all of it.
-- ----------------------------------------------------------------------------

INSERT INTO public.passport_collections (slug, title, description, sort_order, is_published) VALUES
  ('historic-route', 'The Historic Route', 'Rock-hewn churches, royal castles and the stelae of an ancient kingdom.', 10, TRUE),
  ('lakes-and-falls', 'Lakes & Falls', 'Island monasteries, crater lakes and the smoke of the Blue Nile.', 20, TRUE),
  ('mountains-and-wild', 'Mountains & Wild Places', 'Escarpments, afro-alpine plateaus and the parks of the highlands.', 30, TRUE),
  ('fire-and-salt', 'Fire & Salt', 'The Danakil: a lava lake, salt flats and the hottest ground on earth.', 40, TRUE),
  ('southern-cultures', 'Southern Cultures', 'Stone terraces, megaliths and the peoples of the Omo valley.', 50, TRUE);

INSERT INTO public.passport_places (key, title, native_name, subtitle, motif, palette, edition, collection_id, match_terms, sort_order)
SELECT v.key, v.title, v.native_name, v.subtitle, v.motif, v.palette, v.edition, col.id, v.terms, v.sort_order
FROM (VALUES
  ('lalibela', 'Lalibela', 'ላሊበላ', 'Rock-hewn churches', 'rock-church', 'sandstone', 'legendary', 'historic-route', ARRAY['lalibela', 'bete giyorgis', 'bete medhane'], 10),
  ('gondar', 'Gondar', 'ጎንደር', 'Royal enclosure of Fasil Ghebbi', 'castle', 'royal', 'rare', 'historic-route', ARRAY['gondar', 'gonder', 'fasil', 'fasilides', 'azezo', 'qusquam'], 20),
  ('axum', 'Axum', 'አክሱም', 'Stelae of an ancient kingdom', 'stelae', 'obsidian', 'rare', 'historic-route', ARRAY['axum', 'aksum'], 30),
  ('harar', 'Harar', 'ሐረር', 'The walled city of Jugol', 'walled-city', 'harar', 'rare', 'historic-route', ARRAY['harar', 'jugol', 'jegol'], 40),
  ('yeha', 'Yeha', 'የሐ', 'The Great Temple', 'stelae', 'sandstone', 'classic', 'historic-route', ARRAY['yeha'], 50),
  ('debre-damo', 'Debre Damo', 'ደብረ ዳሞ', 'Clifftop monastery', 'cross', 'obsidian', 'rare', 'historic-route', ARRAY['debre damo'], 60),
  ('blue-nile-falls', 'Blue Nile Falls', 'ጢስ ዓባይ', 'Smoke of the Nile', 'falls', 'lake', 'rare', 'lakes-and-falls', ARRAY['blue nile falls', 'tis abay', 'tis issat'], 15),
  ('lake-tana', 'Lake Tana', 'ጣና ሐይቅ', 'Island monasteries', 'lake', 'lake', 'classic', 'lakes-and-falls', ARRAY['lake tana', 'tana qirqos', 'zege', 'gorgora', 'bahir dar'], 25),
  ('wenchi', 'Wenchi', 'ወንጪ', 'Crater lake', 'lake', 'mist', 'classic', 'lakes-and-falls', ARRAY['wenchi'], 35),
  ('langano', 'Langano', 'ላንጋኖ', 'Rift Valley lake', 'lake', 'savanna', 'classic', 'lakes-and-falls', ARRAY['langano'], 45),
  ('simien', 'Simien Mountains', 'ሰሜን ተራሮች', 'Roof of Africa', 'highlands', 'highland', 'legendary', 'mountains-and-wild', ARRAY['simien', 'semien', 'ras dashen'], 12),
  ('bale', 'Bale Mountains', 'ባሌ ተራሮች', 'Afro-alpine plateau', 'lobelia', 'mist', 'rare', 'mountains-and-wild', ARRAY['bale', 'sanetti', 'harenna', 'tullu dimtu'], 22),
  ('gheralta', 'Gheralta', NULL, 'Cliff churches of Tigray', 'cliff', 'sandstone', 'rare', 'mountains-and-wild', ARRAY['gheralta', 'abuna yemata'], 32),
  ('awash', 'Awash', 'አዋሽ', 'Gorge and plains', 'acacia', 'savanna', 'classic', 'mountains-and-wild', ARRAY['awash', 'fantale'], 42),
  ('erta-ale', 'Erta Ale', 'ኤርታ አሌ', 'The smoking mountain', 'volcano', 'lava', 'legendary', 'fire-and-salt', ARRAY['erta ale'], 11),
  ('dallol', 'Dallol', 'ዳሎል', 'Salt flats of the Danakil', 'salt', 'salt', 'rare', 'fire-and-salt', ARRAY['dallol', 'danakil', 'lake asale', 'hamed ela'], 21),
  ('omo', 'Omo Valley', 'ኦሞ', 'Peoples of the lower Omo', 'acacia', 'savanna', 'rare', 'southern-cultures', ARRAY['omo', 'jinka', 'mursi', 'hamer', 'turmi'], 14),
  ('konso', 'Konso', 'ኮንሶ', 'Stone terraces and walled villages', 'terraces', 'savanna', 'rare', 'southern-cultures', ARRAY['konso'], 24),
  ('tiya', 'Tiya', 'ጥያ', 'Megalithic stelae field', 'stelae', 'coffee', 'classic', 'southern-cultures', ARRAY['tiya'], 34),
  ('addis-ababa', 'Addis Ababa', 'አዲስ አበባ', 'The new flower', 'adey', 'gold', 'classic', NULL, ARRAY['entoto'], 90)
) AS v(key, title, native_name, subtitle, motif, palette, edition, collection_slug, terms, sort_order)
LEFT JOIN public.passport_collections col ON col.slug = v.collection_slug;

INSERT INTO public.passport_achievements (slug, title, description, rule, threshold, motif, sort_order) VALUES
  ('first-stamp', 'First stamp', 'Complete your first trip with Tankua.', 'trips', 1, 'adey', 10),
  ('three-places', 'Trailblazer', 'Collect stamps from three different places.', 'places', 3, 'highlands', 20),
  ('three-regions', 'Across the regions', 'Travel in three regions of Ethiopia.', 'regions', 3, 'acacia', 30),
  ('year-of-the-road', 'A year on the road', 'Complete four trips in a single year.', 'year_trips', 4, 'lake', 40),
  ('legendary-card', 'Legend', 'Collect a legendary card.', 'legendary', 1, 'rock-church', 50),
  ('ten-places', 'Seasoned traveller', 'Collect stamps from ten different places.', 'places', 10, 'stelae', 60),
  ('ten-trips', 'Ten journeys', 'Complete ten trips with Tankua.', 'trips', 10, 'jebena', 70),
  ('five-regions', 'Many Ethiopias', 'Travel in five regions of Ethiopia.', 'regions', 5, 'falls', 80);

INSERT INTO public.passport_achievements (slug, title, description, rule, threshold, collection_id, motif, sort_order)
SELECT 'collection-' || col.slug, col.title, 'Collect every stamp in ' || col.title || '.', 'collection', 1, col.id,
  CASE col.slug WHEN 'historic-route' THEN 'rock-church' WHEN 'lakes-and-falls' THEN 'falls'
    WHEN 'mountains-and-wild' THEN 'highlands' WHEN 'fire-and-salt' THEN 'volcano' ELSE 'terraces' END,
  100 + col.sort_order
FROM public.passport_collections col;

-- Issue cards for trips already completed before the passport existed.
DO $$
DECLARE target_booking UUID;
BEGIN
  FOR target_booking IN
    SELECT b.id FROM public.bookings b JOIN public.trips t ON t.id = b.trip_id
    WHERE b.user_id IS NOT NULL AND b.status = 'completed' AND b.payment_status = 'paid' AND t.status = 'completed'
    ORDER BY t.departure_date NULLS LAST, b.created_at
  LOOP
    PERFORM public.sync_passport_card(target_booking);
  END LOOP;
END;
$$;

COMMIT;
