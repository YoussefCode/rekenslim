CREATE TABLE public.practice_materials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  html_file_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.practice_materials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.practice_materials TO authenticated;
GRANT ALL ON public.practice_materials TO service_role;

ALTER TABLE public.practice_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view practice materials"
  ON public.practice_materials FOR SELECT
  USING (true);

CREATE POLICY "Admins full access practice_materials"
  ON public.practice_materials FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER update_practice_materials_updated_at
  BEFORE UPDATE ON public.practice_materials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();