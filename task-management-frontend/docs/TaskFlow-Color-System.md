# TaskFlow Color System Documentation

## Brand Colors

- Primary Purple (Main Brand): `#6A1B9A` — Buttons, highlights, active states, sidebar hover. Example: Sign In / Sign Up button background.
- Secondary Purple (Accent): `#8E24AA` — Background gradients, hover states, progress spinners. Example: Splash background gradient.
- Dark Purple (Hover/Active): `#4A148C` — Button hover states, emphasized icons.

## Neutral Colors

- White: `#FFFFFF` — Cards, input backgrounds, text fields.
- Light Gray: `#F5F5F5` — Page background, subtle dividers.
- Medium Gray: `#CCCCCC` — Input borders, disabled states.
- Dark Gray: `#333333` — Primary text (labels, titles).
- Almost Black: `#111111` — Headers, strong titles.

## Feedback Colors

- Error Red: `#F44336` — Validation messages, error outlines on inputs.
- Success Green: `#4CAF50` — Success messages, completed tasks.
- Warning Orange: `#FB8C00` — Alerts, important warnings.

## Typography & Contrast

- Headings (H1–H3): Black / Dark Gray (`#111` / `#333`).
- Body Text: Dark Gray (`#444`).
- Placeholder Text: Medium Gray (`#555`).
- Links: Purple (`#6A1B9A`).
- Error Messages: Red (`#F44336`).

## Usage Rules

- Backgrounds: Use gradient purple (`#6A1B9A → #8E24AA`) for splash/auth screens.
- Cards & Forms: Always white (`#FFFFFF`) with subtle shadow.
- Text inside inputs: Always black (`#111`) for readability.
- Buttons: Purple background with white text.
- Hover states: Darker purple (`#4A148C`).

---

## Implementation Notes

- SCSS variables and CSS custom properties are defined in `src/styles/_variables.scss` with brand-prefixed tokens (e.g., `--brand-primary`).
- Angular Material focus color aligns with the primary purple via `color="primary"` on form fields and buttons. For a full Material theme override, we can replace the prebuilt theme with a custom palette based on `#6A1B9A` on request.

