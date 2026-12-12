# Architecture
- Render replacement public tests from source-controlled HTML in a shared full-height iframe wrapper, with the existing participant form and back navigation, to preserve the supplied experiences.
- Grade HTML submissions using canonical question data on the server and retain the existing mail endpoints and recipients; never trust client-supplied correctness or totals.
- Use one UUID per HTML attempt for storage and email idempotency, so retries cannot create duplicate submissions or emails.
