-- Booking prices are set by the server, never by the app.
--
-- The mobile app inserts bookings directly and used to send its own base_price,
-- service_fee and total_price, and chapa-payment charges total_price as stored. A
-- traveller calling the API directly could book any trip for 1 birr and pay 1 birr.
-- This trigger recomputes the price on every booking a traveller writes, using the
-- formula every server path already uses (create_miniapp_booking, booking changes):
--
--   base  = trip price x seats + the pickup point's add-on
--   fee   = 5% of base (whole birr for ETB, cents for USD)
--   total = base + fee, and provider_fee = fee
--
-- Server code (service_role, and SECURITY DEFINER functions such as
-- create_miniapp_booking or the booking-change functions) already computes prices
-- itself and is left alone. The check is on current_user, so the trigger function
-- must stay SECURITY INVOKER: inside a definer function current_user is the owner.

-- Read-only price quote. SECURITY DEFINER so it can read trips and pickup links
-- whatever the caller's row-level access; it returns a price and nothing else.
CREATE OR REPLACE FUNCTION public.booking_price_quote(p_trip_id UUID, p_station_id TEXT, p_seats INTEGER)
RETURNS TABLE (base_price NUMERIC, service_fee NUMERIC, total_price NUMERIC)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_trip public.trips%ROWTYPE;
  v_station_id UUID;
  v_link_found BOOLEAN := FALSE;
  v_extra NUMERIC := 0;
  v_base NUMERIC;
  v_fee NUMERIC;
BEGIN
  IF p_trip_id IS NULL THEN
    RAISE EXCEPTION 'Choose a departure to book.' USING ERRCODE = 'PT409';
  END IF;
  IF p_seats IS NULL OR p_seats < 1 THEN
    RAISE EXCEPTION 'Book at least one seat.' USING ERRCODE = 'PT409';
  END IF;

  SELECT * INTO v_trip FROM public.trips WHERE id = p_trip_id;
  IF v_trip.id IS NULL THEN
    RAISE EXCEPTION 'That departure is no longer available.' USING ERRCODE = 'PT409';
  END IF;
  IF v_trip.price IS NULL OR v_trip.price <= 0 THEN
    RAISE EXCEPTION 'This departure doesn''t have a price yet, so it can''t be booked.' USING ERRCODE = 'PT409';
  END IF;

  IF p_station_id ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' THEN
    v_station_id := p_station_id::UUID;
    -- The trip's own pickup point and add-on, when the operator set one up.
    SELECT TRUE, COALESCE(tps.extra_price, 0) INTO v_link_found, v_extra
    FROM public.trip_pickup_stations tps
    WHERE tps.trip_id = p_trip_id AND tps.station_id = v_station_id;
    -- Otherwise the operator's general station, as the app offers it (birr trips only).
    IF NOT COALESCE(v_link_found, FALSE) THEN
      v_extra := 0;
      IF COALESCE(v_trip.currency, 'ETB') = 'ETB' THEN
        SELECT COALESCE(ps.extra_price, 0) INTO v_extra
        FROM public.pickup_stations ps
        WHERE ps.id = v_station_id AND ps.provider_id = v_trip.provider_id;
        v_extra := COALESCE(v_extra, 0);
      END IF;
    END IF;
  END IF;

  v_base := (v_trip.price * p_seats) + v_extra;
  v_fee := CASE WHEN v_trip.currency = 'USD' THEN round(v_base * 0.05, 2) ELSE round(v_base * 0.05) END;
  RETURN QUERY SELECT v_base, v_fee, v_base + v_fee;
END;
$$;

REVOKE ALL ON FUNCTION public.booking_price_quote(UUID, TEXT, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.booking_price_quote(UUID, TEXT, INTEGER) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.enforce_booking_price()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  q RECORD;
BEGIN
  -- Only writes made directly by travellers (PostgREST as authenticated or anon).
  IF current_user NOT IN ('authenticated', 'anon') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Seats, departure and pickup change only through the booking-change functions,
    -- which reprice. A direct update keeps the stored price untouched.
    IF NEW.trip_id IS DISTINCT FROM OLD.trip_id
       OR NEW.seats IS DISTINCT FROM OLD.seats
       OR (NEW.pickup_station->>'id') IS DISTINCT FROM (OLD.pickup_station->>'id') THEN
      RAISE EXCEPTION 'Change seats, departure or pickup from My Trips.' USING ERRCODE = 'PT409';
    END IF;
    NEW.base_price := OLD.base_price;
    NEW.service_fee := OLD.service_fee;
    NEW.provider_fee := OLD.provider_fee;
    NEW.total_price := OLD.total_price;
    RETURN NEW;
  END IF;

  SELECT * INTO q FROM public.booking_price_quote(NEW.trip_id, NEW.pickup_station->>'id', NEW.seats);
  NEW.base_price := q.base_price;
  NEW.service_fee := q.service_fee;
  NEW.provider_fee := q.service_fee;
  NEW.total_price := q.total_price;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_booking_price ON public.bookings;
CREATE TRIGGER enforce_booking_price
  BEFORE INSERT OR UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_booking_price();
