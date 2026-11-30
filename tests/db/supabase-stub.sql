-- The slice of the production schema the passport migration builds on, so the
-- migration can run against an in-process Postgres (PGlite) in tests.
-- Column sets follow database/*.sql and supabase/migrations/*.sql.

CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;

CREATE SCHEMA auth;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

CREATE FUNCTION auth.uid() RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', TRUE), '')::UUID;
$$;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;

CREATE TABLE auth.users (id UUID PRIMARY KEY, email TEXT, email_confirmed_at TIMESTAMPTZ);

CREATE TABLE public.users (
  id UUID PRIMARY KEY, phone_number TEXT, name TEXT DEFAULT '', created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE public.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, city TEXT, region TEXT, category TEXT,
  location JSONB, images JSONB DEFAULT '[]'::JSONB
);
CREATE TABLE public.providers (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL);
CREATE TABLE public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID REFERENCES public.destinations(id),
  provider_id UUID REFERENCES public.providers(id),
  status TEXT DEFAULT 'active',
  departure_date TIMESTAMPTZ, return_date TIMESTAMPTZ, duration_minutes INTEGER, revised_end_at TIMESTAMPTZ
);
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  trip_id UUID REFERENCES public.trips(id),
  destination_id UUID,
  destination_name TEXT,
  seats INTEGER NOT NULL DEFAULT 1,
  status TEXT DEFAULT 'confirmed', payment_status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE public.admin_users (id UUID PRIMARY KEY, email TEXT, is_active BOOLEAN DEFAULT TRUE);
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), actor_type TEXT NOT NULL, actor_id UUID, action TEXT NOT NULL,
  entity_type TEXT NOT NULL, entity_id UUID, old_values JSONB, new_values JSONB, created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE FUNCTION public.update_updated_at_column() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;

CREATE FUNCTION public.current_admin_id() RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT a.id FROM public.admin_users a WHERE COALESCE(a.is_active, TRUE) AND a.id = auth.uid() LIMIT 1;
$$;
CREATE FUNCTION public.is_admin_user(user_id TEXT) RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users a WHERE a.id::TEXT = user_id);
$$;
GRANT EXECUTE ON FUNCTION public.is_admin_user(TEXT), public.current_admin_id() TO authenticated;

CREATE FUNCTION public.trip_expected_end(trip public.trips) RETURNS TIMESTAMPTZ LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT COALESCE(trip.revised_end_at,
    CASE WHEN trip.return_date > trip.departure_date THEN trip.return_date END,
    trip.departure_date + (trip.duration_minutes * INTERVAL '1 minute'),
    trip.departure_date);
$$;

GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;
