-- 1. Pin search_path on SECURITY DEFINER quiz question functions
ALTER FUNCTION public.get_quiz_questions() SET search_path = '';
ALTER FUNCTION public.get_quiz_questions(text) SET search_path = '';

-- 2. Restrict quiz_submissions access to admins only (inserts go through the send-quiz-results edge function via service_role)
DROP POLICY IF EXISTS "Anyone can view quiz submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Anyone can submit quiz results" ON public.quiz_submissions;

CREATE POLICY "Admins can view quiz submissions"
ON public.quiz_submissions
FOR SELECT
TO authenticated
USING (public.is_admin(auth.uid()));