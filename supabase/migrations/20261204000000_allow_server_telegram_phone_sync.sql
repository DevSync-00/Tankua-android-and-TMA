-- The phone lock (20260818000000) exists so travelers can't edit a Telegram-linked
-- phone number from the app. It also blocked link_telegram_oidc_user, which the
-- telegram-oidc edge function calls with the service_role key to store the phone
-- Telegram has verified, retire legacy placeholders, and merge old accounts. Every
-- such login failed with "Phone numbers linked to Telegram accounts cannot be
-- modified or removed." Keep the lock for app requests; let service_role through.
CREATE OR REPLACE FUNCTION public.prevent_telegram_phone_number_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF OLD.phone_number IS DISTINCT FROM NEW.phone_number
     AND (OLD.phone_number LIKE 'telegram:%' OR OLD.email LIKE 'telegram-%@auth.tankua.app')
     AND COALESCE(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'Phone numbers linked to Telegram accounts cannot be modified or removed.';
  END IF;
  RETURN NEW;
END;
$$;
