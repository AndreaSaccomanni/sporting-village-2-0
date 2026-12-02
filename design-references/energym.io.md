# Design Map

## Spacing Scale

- Base unit: 8px.
- Observed values: 8, 16, 24, 32, 40, 80, 120px.
- Dominant values: 32px (35 uses), 16px (31), 40px (30), 8px (27).
- Footer padding: 80px 0.
- Page body padding: 0px; container max-width: none; the page runs full-bleed at 1440px.

## Font Hierarchy

- Display: Eng Gothic, weight 500.
- Hero wordmark: h2 150px / 120px line-height / -8px tracking.
- Page heading: h1 60px / weight 500 / 0.6px tracking.
- Section label: h5 24px / 24px line-height.
- Subhead: Abel 500, 30px / 30px / 0.6px tracking.
- Body: Roboto 400, 16px / 28.8px.
- Article heading: h4 26px / 33.8px.
- Weights present: 400 (76 uses), 500 (25), 700 (9). Display uses 500, not 700.

## Color Palette

- Page field: `#000000` — 84.3% of visible background area.
- Raised surface: `#FFFFFF` — 6% of background area.
- Deep surface: `#121212`.
- Primary text on black: `#FFFFFF` (87 uses).
- Primary text on white: `#121212` (11 uses).
- Secondary text on white: `rgba(18,18,18,.75)`.
- Muted gray: `#454545` (2 uses).
- Accent: `#00AA13` — 0.4% of visible surface; used on the top utility ribbon and micro-details.
- Divider/overlay: `rgba(255,255,255,.4)` — 0.5% of surface.
- Browser-default blue `#0000EE` appears in link candidates; it is not part of the visual system.

## Image Ratios

- Hero: full-bleed landscape, approximately 16:9 at 1440×900.
- Product/render images: 1:1.
- Article thumbnails: 1.75:1.
- Mission image: 0.87:1 portrait.

## Component Tokens

- Radius: 24px for large cards, 16px for small cards, 100px for pills, 100% for avatars.
- Shadow: one soft black layer, `0 0 50px -3px #000000`; used sparingly.
- Grid: 3 columns at 576px / 288px / 576px (a 4/2/4 split of 12), no explicit gutter; full-bleed composition.
- Buttons: pill/100px radius; white fill with black label on dark surfaces.
- Cards: no card grid in the main flow; one white newsletter card and product tiles.
- Text alignment: hero and wordmark centered; navigation right; body and footer left.
- Motion: `transform` 0.25–0.3s; opacity/transform 1s with 0.2s delay; some `all` transitions and a 0.3s `ease-in-out`. `prefers-reduced-motion` detected; `:focus-visible` detected.

---

# Taste DNA

### One acid signal on an absolute black field

- **Trigger**: Choosing how much brand color to spend across a full-bleed, image-led page.
- **Decision**: They chose a near-monochrome black/white field with green confined to a thin utility ribbon and small details, over using green as a section background or CTA fill on every screen.
- **Reason**: The photography and the type carry the energy; green reads as a live signal because it appears only where the system wants attention.
- **Evidence**: 84.3% black background area, 6% white, 0.4% green; the green bar is the only large accent field.

### Display type as the image

- **Trigger**: Building a hero and mid-page statement without relying on illustration or a card grid.
- **Decision**: They chose a 150px / 120px italic display face with -8px tracking as the main graphic, over a smaller headline supported by decorative graphics.
- **Reason**: At first glance the words themselves become the visual object; the product photo supports the statement instead of competing with it.
- **Evidence**: h2 150px / 120px / -8px tracking; h1 60px; Eng Gothic at weight 500; wordmark centered in the mid-page black field.

### Soft controls against a hard frame

- **Trigger**: Choosing which surfaces get rounded corners in an industrial, edge-to-edge composition.
- **Decision**: They chose 100px pill buttons and 24px cards against a 0px page inset and hard photographic edges, over rounding every section and container.
- **Reason**: The pill isolates the action as the one soft, pressable object; the hard frame keeps the page feeling like a physical room rather than a dashboard.
- **Evidence**: 100px radius on 8 controls; 24px on 53 cards; body padding 0px; full-bleed hero.

### Restraint: scenes instead of cards

- **Trigger**: Structuring a long marketing page with product, story and editorial content.
- **Decision**: They chose full-bleed image and black statement sections with whitespace, over wrapping each content block in a repeated card.
- **Reason**: The page reads as a sequence of scenes; cards are reserved for commerce and editorial wrappers, so the eye follows the story rather than a grid of equal boxes.
- **Evidence**: 0 cards detected in the main flow; one white newsletter card; 24px product tiles; section changes carried by background and scale, not borders.
