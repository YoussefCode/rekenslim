DROP POLICY IF EXISTS "Admins can view quiz submissions" ON public.quiz_submissions;

CREATE POLICY "Admins can view quiz submissions"
ON public.quiz_submissions
FOR SELECT
TO authenticated
USING (public.is_admin((select auth.uid())));