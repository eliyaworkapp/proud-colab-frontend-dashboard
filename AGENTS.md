<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

# This project uses tan stack query
You can read this docs to see what patterns you should follow `https://tanstack.com/query/latest/docs/framework/react/overview`

# This project uses shadcn for a component library
Before making anything from scratch check the docs `https://ui.shadcn.com/docs` and see if it exists and if so use that instead

# Colors
Use Tailwind theme utilities in components (`text-proud-navy`, `bg-sidebar`, `text-neutral-600`). Do not use arbitrary hex in class names (e.g. `text-[#213C50]`). Define brand or semantic colors once in `app/globals.css` — either as `@theme` tokens (`--color-proud-yellow`) or as CSS variables (`--sidebar`) — then consume them via Tailwind utilities or shadcn semantic tokens.
<!-- END:nextjs-agent-rules -->
