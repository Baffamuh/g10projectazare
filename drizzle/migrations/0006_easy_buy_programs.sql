CREATE TABLE public.easy_buy_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  min_down_pct integer NOT NULL DEFAULT 20,
  max_months integer NOT NULL DEFAULT 12,
  active boolean NOT NULL DEFAULT true,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.easy_buy_programs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.easy_buy_programs TO authenticated;
GRANT ALL ON public.easy_buy_programs TO service_role;
ALTER TABLE public.easy_buy_programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public active programs" ON public.easy_buy_programs FOR SELECT USING (active OR public.is_staff(auth.uid()));
CREATE POLICY "staff programs" ON public.easy_buy_programs FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
INSERT INTO public.easy_buy_programs (name, description, min_down_pct, max_months, sort) VALUES ('G10 Easy Buy', 'Tsarin biyan kudi a hankali — zero interest installment plan.', 20, 24, 1);