DROP TRIGGER IF EXISTS on_auth_user_created_staff ON auth.users;
CREATE OR REPLACE FUNCTION public.handle_new_staff() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Deprecated: new accounts no longer receive staff roles automatically.
  RETURN NEW;
END $$;
COMMENT ON FUNCTION public.handle_new_staff() IS 'DEPRECATED: staff roles are no longer granted automatically on sign-up';
REVOKE EXECUTE ON FUNCTION public.handle_new_staff() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _user_id IS NOT NULL AND _user_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;

DROP POLICY IF EXISTS "public photos" ON public.property_photos;
CREATE POLICY "public photos" ON public.property_photos FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_photos.property_id AND p.published));