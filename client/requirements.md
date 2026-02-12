## Packages
(none needed)

## Notes
Uses existing shadcn/ui primitives already in repo (button, card, select, table, tooltip, toaster).
API: POST /api/solar-load/calculate (cookies included via credentials: "include").
All numeric inputs are coerced on the client (HTML inputs return strings).
Tailwind font families already configured via --font-sans/--font-serif/--font-mono; headings use CSS font var directly.
