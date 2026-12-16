# Homepage

## Overview

Replace the placeholder at `/` (`src/app/page.tsx`, currently just an `<h1>`) with the real marketing homepage, built from the mockup in `prototypes/homepage/`.

## Requirements

- Recreate every section of the mockup: navigation, hero (text, chaos icons, arrow, dashboard preview), features, AI section, pricing, CTA and footer
- Match the mockup's look, including its final tweaks:
  - Larger chaos icons that react to the cursor more gently
  - Section labels in the hero dashboard preview ("Pinned", "Recent") plus a search bar
  - Lighter background on the features section
  - Snippet blue (`#3b82f6`) for buttons and gradient text instead of purple
- Page is public: `/` stays outside the proxy matcher
- Buttons and links go to real routes:

| Element | Destination |
|---|---|
| Nav "Sign In" | `/sign-in` |
| Nav "Get Started", hero "Get Started Free", CTA button, Free plan button | `/register` |
| Pro plan button | `/register` (billing doesn't exist yet) |
| Hero "See Features", nav "Features" | `#features` |
| Nav "Pricing" | `#pricing` |
| Footer logo | `/` |

- Footer links only to pages that exist; leave out Changelog, About, Blog, Contact, Privacy and Terms until they exist
- Copyright year is computed on the server, not hardcoded
- Responsive and accessible like the mockup: stacked hero below 900px with the arrow rotated 90°, single-column grids, `prefers-reduced-motion` respected, visible content without JavaScript

## Technical

- Tailwind v4 and shadcn/ui like the rest of the project: use `Button` (with `render={<Link />}` for links) and `Card`; no custom stylesheet and no `tailwind.config`
- Server components by default; `"use client"` only where there is interactivity:
  - `Navbar` scroll opacity (client, or a small `ScrollOpacity` hook wrapper around a server-rendered nav)
  - `ChaosField`: `requestAnimationFrame` loop, wall bounce, cursor repel (client)
  - `PricingToggle`: monthly/yearly state (client)
  - `FadeIn`: `IntersectionObserver` wrapper used by every section (client)
- Static content (feature cards, AI checklist, footer columns, pricing plans) lives in server components and plain data arrays
- Keep it DRY:
  - One data file (for example `src/lib/homepage.ts`) for features, plans, footer links and chaos icons, mapped to components
  - Reuse the existing item type colors instead of repeating hex values
  - Small shared pieces (`SectionHeading`, `CheckList`, `Logo`) instead of repeated markup
- Files go in `src/components/homepage/`, one component per file, named in PascalCase
- Chaos icons: inline SVG components, not the real brand logos; clean up the animation frame and listeners on unmount
- Page metadata: title and description in `src/app/page.tsx`
- Add tests only for pure logic (for example the pricing plan data and any helper functions), not components

## Notes

- Signed-in users: leave `/` as the marketing page for now; a redirect to `/dashboard` can be added separately
- The prototype in `prototypes/homepage/` stays as the design reference and isn't served by the app
