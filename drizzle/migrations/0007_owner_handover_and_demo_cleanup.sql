ALTER TABLE public.properties ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
UPDATE public.properties SET is_demo=true WHERE id IN ('4e0a00ea-019b-43b9-8c9c-33277c910c50','9e299db8-850b-434c-b397-3041a07121c3','418a98d0-2216-4d15-a43b-56f4cdb8ae48','4d63f85e-fd66-488f-ab4e-eb2b18efc834','0cededb7-af91-48e6-b57f-01d6e252c5e6','506f13ad-56ee-4480-b888-b88fd3f0a492','616dbebd-0ccc-4d82-abc7-10bef969734a') AND created_at=updated_at;
CREATE TABLE public.owner_handovers (id integer PRIMARY KEY DEFAULT 1 CHECK(id=1), previous_user_id uuid NOT NULL, owner_user_id uuid NOT NULL, completed boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), CHECK(previous_user_id<>owner_user_id));
GRANT SELECT,UPDATE ON public.owner_handovers TO authenticated;
GRANT ALL ON public.owner_handovers TO service_role;
ALTER TABLE public.owner_handovers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "participants read handover" ON public.owner_handovers FOR SELECT TO authenticated USING ((previous_user_id=auth.uid() OR owner_user_id=auth.uid()) AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "owner completes handover" ON public.owner_handovers FOR UPDATE TO authenticated USING (owner_user_id=auth.uid() AND public.has_role(auth.uid(),'admin')) WITH CHECK (owner_user_id=auth.uid() AND public.has_role(auth.uid(),'admin'));
REVOKE UPDATE ON public.owner_handovers FROM authenticated;
GRANT UPDATE(completed) ON public.owner_handovers TO authenticated;
CREATE FUNCTION public.approve_owner_handover(_owner_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  PERFORM pg_advisory_xact_lock(913407);
  IF EXISTS(SELECT 1 FROM public.owner_handovers) THEN RAISE EXCEPTION 'A handover already exists'; END IF;
  IF _owner_id=auth.uid() OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=_owner_id AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'Owner must register and confirm their email first'; END IF;
  INSERT INTO public.user_roles(user_id,role) VALUES(_owner_id,'admin'),(_owner_id,'staff') ON CONFLICT DO NOTHING;
  INSERT INTO public.owner_handovers(previous_user_id,owner_user_id) VALUES(auth.uid(),_owner_id);
END $$;
REVOKE ALL ON FUNCTION public.approve_owner_handover(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.approve_owner_handover(uuid) TO authenticated;
CREATE FUNCTION public.delete_demo_properties() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  DELETE FROM public.properties p WHERE p.is_demo AND NOT EXISTS(SELECT 1 FROM public.sales s WHERE s.property_id=p.id) AND NOT EXISTS(SELECT 1 FROM public.inquiries i WHERE i.property_id=p.id) AND NOT EXISTS(SELECT 1 FROM public.property_photos ph WHERE ph.property_id=p.id);
  GET DIAGNOSTICS n=ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.delete_demo_properties() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.delete_demo_properties() TO authenticated;