ALTER TABLE public.arena_settings
  ADD COLUMN IF NOT EXISTS night_rate numeric NOT NULL DEFAULT 7000,
  ADD COLUMN IF NOT EXISTS night_start integer,
  ADD COLUMN IF NOT EXISTS night_end integer;

CREATE OR REPLACE FUNCTION public.validate_arena_settings()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF least(NEW.regular_rate, NEW.three_days_rate, NEW.monthly_rate, NEW.morning_rate, NEW.evening_rate, NEW.night_rate, NEW.event_rate) <= 0
     OR greatest(NEW.regular_rate, NEW.three_days_rate, NEW.monthly_rate, NEW.morning_rate, NEW.evening_rate, NEW.night_rate, NEW.event_rate) > 100000000 THEN
    RAISE EXCEPTION 'Prices must be positive and at most NGN 100,000,000';
  END IF;

  IF NEW.opening_hour < 0 OR NEW.opening_hour > 23
     OR NEW.closing_hour <= NEW.opening_hour OR NEW.closing_hour > 27
     OR NEW.monthly_sessions NOT BETWEEN 0 AND 31 OR NEW.monthly_hours NOT BETWEEN 1 AND 6 THEN
    RAISE EXCEPTION 'Invalid operating hours or monthly allowance';
  END IF;

  IF (NEW.morning_start IS NULL) <> (NEW.morning_end IS NULL)
     OR (NEW.evening_start IS NULL) <> (NEW.evening_end IS NULL)
     OR (NEW.night_start IS NULL) <> (NEW.night_end IS NULL) THEN
    RAISE EXCEPTION 'Set both start and end of each training season';
  END IF;

  IF (NEW.morning_start IS NOT NULL AND (NEW.morning_start < NEW.opening_hour OR NEW.morning_end > NEW.closing_hour OR NEW.morning_end <= NEW.morning_start))
     OR (NEW.evening_start IS NOT NULL AND (NEW.evening_start < NEW.opening_hour OR NEW.evening_end > NEW.closing_hour OR NEW.evening_end <= NEW.evening_start))
     OR (NEW.night_start IS NOT NULL AND (NEW.night_start < NEW.opening_hour OR NEW.night_end > NEW.closing_hour OR NEW.night_end <= NEW.night_start)) THEN
    RAISE EXCEPTION 'Training seasons must be within operating hours and end after they start';
  END IF;

  RETURN NEW;
END
$function$;