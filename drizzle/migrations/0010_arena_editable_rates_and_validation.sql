ALTER TABLE public.arena_settings ADD COLUMN regular_rate numeric NOT NULL DEFAULT 13000, ADD COLUMN three_days_rate numeric NOT NULL DEFAULT 12000, ADD COLUMN monthly_rate numeric NOT NULL DEFAULT 120000, ADD COLUMN morning_rate numeric NOT NULL DEFAULT 7000, ADD COLUMN evening_rate numeric NOT NULL DEFAULT 7000, ADD COLUMN event_rate numeric NOT NULL DEFAULT 20000;
CREATE FUNCTION public.validate_arena_settings() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF least(NEW.regular_rate,NEW.three_days_rate,NEW.monthly_rate,NEW.morning_rate,NEW.evening_rate,NEW.event_rate)<=0 OR greatest(NEW.regular_rate,NEW.three_days_rate,NEW.monthly_rate,NEW.morning_rate,NEW.evening_rate,NEW.event_rate)>100000000 THEN RAISE EXCEPTION 'Prices must be positive and at most NGN 100,000,000'; END IF;
IF NEW.opening_hour<0 OR NEW.opening_hour>23 OR NEW.closing_hour<=NEW.opening_hour OR NEW.closing_hour>27 OR NEW.monthly_sessions NOT BETWEEN 0 AND 31 OR NEW.monthly_hours NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION 'Invalid operating hours or monthly allowance'; END IF;
IF (NEW.morning_start IS NULL)<>(NEW.morning_end IS NULL) OR (NEW.evening_start IS NULL)<>(NEW.evening_end IS NULL) THEN RAISE EXCEPTION 'Set both start and end of each training window'; END IF;
IF NEW.morning_start<NEW.opening_hour OR NEW.morning_end>NEW.closing_hour OR NEW.morning_end<=NEW.morning_start OR NEW.evening_start<NEW.opening_hour OR NEW.evening_end>NEW.closing_hour OR NEW.evening_end<=NEW.evening_start THEN RAISE EXCEPTION 'Training windows must be within operating hours'; END IF; RETURN NEW; END $$;
CREATE TRIGGER arena_settings_validation BEFORE INSERT OR UPDATE ON public.arena_settings FOR EACH ROW EXECUTE FUNCTION public.validate_arena_settings();
CREATE OR REPLACE FUNCTION public.arena_reserve(_name text, _phone text, _type text, _hours integer, _amount numeric, _proof text, _dates timestamptz[], _referrer text) RETURNS public.arena_bookings LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public.arena_bookings; cfg public.arena_settings; d timestamptz; h integer; expected numeric; st integer; en integer; BEGIN
PERFORM pg_advisory_xact_lock(610204);
SELECT * INTO cfg FROM public.arena_settings WHERE id=1 FOR SHARE;
IF cfg.bank_name='' OR cfg.account_name='' OR cfg.account_number='' THEN RAISE EXCEPTION 'Bank details are not configured'; END IF;
IF _dates IS NULL OR cardinality(_dates)<1 OR cardinality(_dates)>31 OR _hours NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION 'Invalid session selection'; END IF;
expected:=CASE _type WHEN 'regular' THEN cfg.regular_rate WHEN 'three_days' THEN cfg.three_days_rate WHEN 'monthly' THEN cfg.monthly_rate WHEN 'morning' THEN cfg.morning_rate WHEN 'evening' THEN cfg.evening_rate WHEN 'event' THEN cfg.event_rate ELSE NULL END;
IF expected IS NULL THEN RAISE EXCEPTION 'Invalid booking type'; END IF;
IF _type<>'monthly' THEN expected:=expected*_hours*cardinality(_dates); END IF;
IF _amount IS DISTINCT FROM expected THEN RAISE EXCEPTION 'Prices changed. Refresh and check the payment amount'; END IF;
IF (SELECT count(DISTINCT x) FROM unnest(_dates) x)<>cardinality(_dates) THEN RAISE EXCEPTION 'Choose different sessions'; END IF;
IF _type='three_days' AND (cardinality(_dates)<>3 OR (SELECT max(x)-min(x) FROM unnest(_dates) x)>interval '6 days' OR (SELECT count(DISTINCT (x AT TIME ZONE 'Africa/Lagos')::date) FROM unnest(_dates) x)<>3) THEN RAISE EXCEPTION 'Choose three different days within one week'; END IF;
IF _type='monthly' AND (cfg.monthly_sessions=0 OR cardinality(_dates)<>cfg.monthly_sessions OR _hours<>cfg.monthly_hours OR (SELECT max(x)-min(x) FROM unnest(_dates) x)>interval '30 days') THEN RAISE EXCEPTION 'Invalid monthly allowance'; END IF;
IF _type NOT IN ('monthly','three_days') AND cardinality(_dates)<>1 THEN RAISE EXCEPTION 'Choose one session'; END IF;
IF EXISTS(SELECT 1 FROM unnest(_dates) WITH ORDINALITY a(d,i),unnest(_dates) WITH ORDINALITY c(d,i) WHERE a.i<c.i AND a.d<c.d+make_interval(hours=>_hours) AND c.d<a.d+make_interval(hours=>_hours)) THEN RAISE EXCEPTION 'Your sessions overlap'; END IF;
IF (SELECT count(*) FROM public.arena_bookings WHERE phone=_phone AND created_at>now()-interval '1 hour')>=5 THEN RAISE EXCEPTION 'Too many bookings. Please contact the arena.'; END IF;
FOREACH d IN ARRAY _dates LOOP
IF d IS NULL OR d<=now() OR d>now()+interval '180 days' THEN RAISE EXCEPTION 'Choose a future date within six months'; END IF;
h:=extract(hour FROM d AT TIME ZONE 'Africa/Lagos'); IF h<cfg.opening_hour AND cfg.closing_hour>24 THEN h:=h+24; END IF;
IF date_trunc('hour',d)<>d OR h<cfg.opening_hour OR h+_hours>cfg.closing_hour THEN RAISE EXCEPTION 'Choose whole-hour sessions within opening hours'; END IF;
IF _type IN ('morning','evening') THEN st:=CASE WHEN _type='morning' THEN cfg.morning_start ELSE cfg.evening_start END; en:=CASE WHEN _type='morning' THEN cfg.morning_end ELSE cfg.evening_end END; IF st IS NULL OR en IS NULL OR h<st OR h+_hours>en THEN RAISE EXCEPTION 'Choose a session within configured training hours'; END IF; END IF;
IF EXISTS(SELECT 1 FROM public.arena_sessions s JOIN public.arena_bookings x ON x.id=s.booking_id WHERE (x.status='approved' OR (x.status='pending' AND x.hold_until>now())) AND s.starts_at<d+make_interval(hours=>_hours) AND s.ends_at>d) THEN RAISE EXCEPTION 'A selected session is no longer available'; END IF; END LOOP;
INSERT INTO public.arena_bookings(customer_name,phone,booking_type,hours,amount,proof_path,referrer_name) VALUES(_name,_phone,_type,_hours,expected,_proof,_referrer) RETURNING * INTO b;
FOREACH d IN ARRAY _dates LOOP INSERT INTO public.arena_sessions(booking_id,starts_at,ends_at) VALUES(b.id,d,d+make_interval(hours=>_hours)); END LOOP; RETURN b; END $$;