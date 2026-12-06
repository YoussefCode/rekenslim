DROP POLICY "Admins full access practice_materials" ON public.practice_materials;

CREATE POLICY "Admins can insert practice materials"
  ON public.practice_materials FOR INSERT TO authenticated
  WITH CHECK ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Admins can update practice materials"
  ON public.practice_materials FOR UPDATE TO authenticated
  USING ((select public.is_admin((select auth.uid()))))
  WITH CHECK ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Admins can delete practice materials"
  ON public.practice_materials FOR DELETE TO authenticated
  USING ((select public.is_admin((select auth.uid()))));