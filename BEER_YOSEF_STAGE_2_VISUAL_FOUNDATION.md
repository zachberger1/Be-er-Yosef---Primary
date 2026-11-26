# Be'er Yosef — Stage 2: Visual Foundation

## Visual direction
A modern, established charitable initiative. Clean, trustworthy, inspiring, community-oriented, water-inspired, and polished without feeling corporate or like a generic AI landing page.

## Color palette
- Deep Blue: #164A87 — primary buttons, key links, major accents
- Water Blue: #287DC1 — interactive accents, highlights
- Sky Blue: #69BCE7 — water graphics, secondary accents
- Ice: #EAF4FB — alternate section backgrounds
- Off-white: #F7F9FC — subtle backgrounds
- White: #FFFFFF — primary backgrounds
- Navy: #14283E — headings and body text

Section backgrounds alternate between white and very light cool off-white/ice. Use gradients sparingly and only if they improve the visual hierarchy.

## Typography
- Headings: Manrope, bold/semibold, clear scale, confident but not oversized everywhere.
- Body: Inter, comfortable line-height, readable lengths.
- Use restrained letter spacing and strong typographic hierarchy.

## Layout
- Content max-width: approximately 1280px.
- Mobile-first responsive layouts.
- Generous but purposeful whitespace.
- Wide, edge-to-edge photography for key sections.
- Rounded corners selectively; avoid over-rounding every card and control.
- Thin borders preferred over excessive shadows.
- Alternate white and ice/off-white section backgrounds.
- Use consistent spacing tokens and grid alignment.

## Navigation
- Shared responsive navigation on all public pages.
- Be'er Yosef logo/wordmark on the left.
- Links: Home, About Us, Our Locations, Donate.
- Prominent Help Us / Donate CTA.
- Instagram outline icon linking to configurable Instagram URL.
- Mobile menu should be accessible, keyboard-friendly, and functional.

## Buttons
- Primary: Deep Blue background, white text, clear hover/focus states.
- Secondary: white or transparent with blue border/text.
- CTA labels should be direct and action-oriented.
- Provide visible keyboard focus, disabled states, and sufficient contrast.

## Photography and visual storytelling
- Prioritize authentic photos of installed water filters, bus stations, and community locations.
- Image crops should be intentional and consistent; avoid stock imagery that feels unrelated to Jerusalem/public transit.
- Use a subtle overlay on hero imagery when text needs contrast.
- Keep image aspect ratios consistent within repeated components.

## Motion
- Use tasteful entrance transitions and hover feedback only when they add clarity.
- Avoid excessive movement, autoplay motion that interferes with reading, and respect reduced-motion preferences.
- Homepage slideshow includes manual controls, indicators, pause/resume, and reduced-motion handling.

## Accessibility
- Semantic HTML landmarks and heading order.
- Keyboard-accessible navigation and controls.
- Visible focus indicators.
- Alt text for meaningful imagery; decorative imagery has empty alt text.
- Adequate contrast and responsive text sizing.
- Respect prefers-reduced-motion.

## Core shared components planned
- SiteHeader / MobileNavigation
- SiteFooter
- Container
- SectionHeading
- PrimaryButton / SecondaryButton
- LocationSlideshow
- LocationCard
- FundraisingProgress / Thermometer
- DonationCTA
- DonationAmountSelector
- StatusBadge

## Public routes in scope
- `/` Home
- `/about` About
- `/locations` Locations listing
- `/donate` Donate
- `/admin` protected admin dashboard

Individual location detail routes are excluded for the initial version. Location cards and donation actions will link into the donation flow, carrying the selected location where appropriate.
