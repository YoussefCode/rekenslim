# Architecture
- Render replacement public tests from source-controlled HTML in a shared full-height iframe wrapper, with the existing participant form and back navigation, to preserve the supplied experiences.
- Grade HTML submissions using canonical question data on the server and retain the existing mail endpoints and recipients; never trust client-supplied correctness or totals.
- Use one UUID per HTML attempt for storage and email idempotency, so retries cannot create duplicate submissions or emails.

- Public practice entry points offer only administrator-uploaded practice_materials; redirect legacy built-in practice routes to /oefenen so old links cannot expose retired sets.
- Website copy uses stable keys in src/lib/site-texts.ts and the shared useContent query; the admin editor saves content overrides under existing server-enforced admin policies, never modifying HTML question documents.
- Render visible website copy with useContent.renderContent for keyed inline selection; keep getContent for string-only attributes and logic. WebsiteEditingProvider verifies admin status through is_admin and shares the existing content cache, so editing never changes navigation or HTML test documents.
- Keep Bun-only frontend logic tests in tests/ outside the browser TypeScript project, so bun:test imports never enter the app bundle checks.
- Centralize orange pointer-hover styling in src/index.css; shared cards use site-card so nested action buttons stay primary blue while the card turns orange. Keep iframe documents and disabled controls untouched.
- Normalize module attempt durations in src/lib/module-duration.ts for both charts and result cards; prefer explicit unit-labelled HTML durations, then the module's own reported start and end moments, then measured module-open elapsed time, each labelled with its basis, and never derive totals from per-question averages or invented timestamps.
- Capture missing module elapsed time from the loaded student iframe in existing result_data, accepting messages only from that iframe; no timer changes to uploaded documents.

- Show module score and elapsed duration in one attempt trend chart with independent percentage and time axes; keep the duration table for exact times and timing sources.

- Mark admin selection rows with site-list-item to isolate their blue hover from card action-button styling; hovering a list container must never highlight every row.

- Website text formatting uses a shared plain-text parser and React phrasing elements (never raw HTML) so paragraphs, emphasis and lists work safely inside existing labels; both admin editors share the formatting toolbar and preview.
- Scope independent rich text panels and soft orange hover to site-rich-copy on homepage descriptions and editor previews, without site-hover-card on the enclosing column, so hovering one panel never recolors the whole column.
- Keep homepage summaries on separate editable keys and preserve original descriptions inside native details; expand details in editing mode so existing texts stay directly selectable.
- Multi-block website copy renders as one calm panel: small uppercase subheadings, check-marked list items with an optional 'Label:' title, a muted final note, and unpaired ** markers stripped, so admin text never shows stray markup or random emphasis.

- Normalize per-question module details in src/lib/question-details.ts for the admin breakdown; unmade questions are "open" rather than wrong, and answers render as React text (never raw HTML) because modules send arbitrary shapes.
