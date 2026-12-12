# Architecture
- Render replacement public tests from source-controlled HTML in a shared full-height iframe wrapper, with the existing participant form and back navigation, to preserve the supplied experiences.
- Grade HTML submissions using canonical question data on the server and retain the existing mail endpoints and recipients; never trust client-supplied correctness or totals.
- Use one UUID per HTML attempt for storage and email idempotency, so retries cannot create duplicate submissions or emails.

- Public practice entry points offer only administrator-uploaded practice_materials; redirect legacy built-in practice routes to /oefenen so old links cannot expose retired sets.
- Website copy uses stable keys in src/lib/site-texts.ts and the shared useContent query; the admin editor saves content overrides under existing server-enforced admin policies, never modifying HTML question documents.
- Keep Bun-only frontend logic tests in tests/ outside the browser TypeScript project, so bun:test imports never enter the app bundle checks.
