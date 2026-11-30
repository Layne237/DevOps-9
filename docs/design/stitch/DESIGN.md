---
name: AgroLink
colors:
  surface: '#f6fbf5'
  surface-dim: '#d7dbd6'
  surface-bright: '#f6fbf5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f5f0'
  surface-container: '#ebefea'
  surface-container-high: '#e5e9e4'
  surface-container-highest: '#dfe4df'
  on-surface: '#181d1a'
  on-surface-variant: '#404940'
  inverse-surface: '#2c322e'
  inverse-on-surface: '#edf2ed'
  outline: '#707a6f'
  outline-variant: '#bfc9bd'
  surface-tint: '#1f6c3b'
  primary: '#005226'
  on-primary: '#ffffff'
  primary-container: '#1e6b3a'
  on-primary-container: '#9ce9ab'
  inverse-primary: '#8bd79b'
  secondary: '#7f5700'
  on-secondary: '#ffffff'
  secondary-container: '#feb316'
  on-secondary-container: '#6a4800'
  tertiary: '#005128'
  on-tertiary: '#ffffff'
  tertiary-container: '#006c37'
  on-tertiary-container: '#81eda1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#a6f4b6'
  primary-fixed-dim: '#8bd79b'
  on-primary-fixed: '#00210c'
  on-primary-fixed-variant: '#005227'
  secondary-fixed: '#ffdead'
  secondary-fixed-dim: '#ffba3b'
  on-secondary-fixed: '#281900'
  on-secondary-fixed-variant: '#604100'
  tertiary-fixed: '#8df9ac'
  tertiary-fixed-dim: '#71dc92'
  on-tertiary-fixed: '#00210d'
  on-tertiary-fixed-variant: '#005229'
  background: '#f6fbf5'
  on-background: '#181d1a'
  surface-variant: '#dfe4df'
typography:
  display-lg:
    fontFamily: Epilogue
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Epilogue
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Epilogue
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Epilogue
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
  headline-sm:
    fontFamily: Epilogue
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  label-lg:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  price-display:
    fontFamily: Epilogue
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 1rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system is tailored for an agricultural trade ecosystem connecting rural Cameroonian farmers directly to urban bulk buyers, restaurants, and individual households. The operational context requires deep visual clarity, immediate trust verification, and low-friction ergonomics suitable for varying literacy levels, diverse smartphone capabilities, and bright direct-sunlight usage.

The aesthetic philosophy balances **Warm Tactile Minimalism** with **Institutional Trust**. It avoids fragile abstractions, opting for sturdy structural boundaries, pronounced typography, warm grounding surfaces, and clear signifiers. The interface evokes vitality, harvest prosperity, and dependable trade through rich vegetative greens and warm earth tones.

### Design Principles
- **Clarity Over Cleverness:** Interface conventions are direct, high-contrast, and self-evident. Icons always pair with explicit bilingual text labels.
- **Physical Ergonomics First:** Prioritize one-handed mobile field operation with generous touch boundaries, bottom-weighted navigation, and thumb-friendly actionable regions.
- **Transactional Certainty:** Every stage of negotiation, pricing in Central African CFA Franc (FCFA), and harvest verification is displayed with unmistakable badges, explicit statuses, and high-visibility data tags.

## Colors

The palette draws directly from agricultural fertility and sun-drenched harvest fields while maintaining rigorous WCAG 2.1 AAA/AA legibility standards on basic LCD displays.

### Palette Architecture
- **Primary (`#1E6B3A`):** Deep lush green. Used for authoritative actions, verified identity signals, prominent pricing anchors, and active primary components.
- **Primary Container (`#DCF0E2` / `#E8F5E9`):** Soft leafy washes used for active selections, low-emphasis pill highlights, and conversational background blocks.
- **Accent / Harvest Gold (`#F2A900`):** Rich crop-yield yellow. Signals special deals, spotlight badges, rating markers, and secondary calls-to-action without visually competing with navigational green.
- **Accent Light (`#FEF6E0`):** Warm amber tint used for promotional backing, alerts needing buyer attention, and category card highlights.
- **Canvas / Background (`#FAF7F0`):** Warm organic off-white. Drastically reduces harsh glare outdoors compared to harsh `#FFFFFF` while retaining organic warmth.
- **Surface / Card (`#FFFFFF`):** Crisp pure white applied to elevated cards, inputs, and interactive sheets to establish contrast against the canvas.
- **Text & Content (`#1F2421`):** Deep charcoal-forest green black for body text, numbers, and primary labels.
- **Text Muted (`#5E6660`):** Neutral slate green for secondary metrics, packaging details, and inactive states (maintains 4.6:1 contrast against `#FFFFFF`).
- **Border / Outline (`#E2DDD5`):** Subtle tactile outline to delineate structural cards against `#FAF7F0` under washed-out screen conditions.
- **Feedback Alerts:** Success (`#2E9E5B`) for completed deliveries and confirmed payments; Error / Danger (`#D64545`) for order cancellations, dispute notices, and critical stock depletion.

## Typography

The typographic system addresses functional readability across varying optical resolutions and diverse literacy levels.

### Type Pairings
- **Headlines (`Epilogue`):** Sturdy, warm geometric grotesque with open apertures, distinct terminal cuts, and prominent weights. It anchors section breaks, numerical tallies, and product naming with authority.
- **Body & Labels (`Inter`):** Systematic neutral grotesque offering tall x-height, clear differentiation between ambiguous glyphs (such as uppercase `I`, lowercase `l`, and number `1`), and exceptional legibility at small sizes.

### Typography Rules
- **Base Text Threshold:** Strict minimum body text size of 15px (`body-md`) ensures low-strain scanning across varied screen types.
- **Price Hierarchy:** Prices formatted in FCFA utilize `price-display` or `headline-md` to ensure financial figures are prominent and distinguishable from quantities or delivery times.
- **Tabular Figures:** Always apply tabular lining figures (`font-variant-numeric: tabular-nums`) to inventory counts, order identifiers, and FCFA currency tags.

## Layout & Spacing

A mobile-first fluid layout architecture engineered for one-handed handheld ergonomics, responsive multi-column expansion on tablets, and contained layouts on desktop viewports.

### Grid & Breakpoints
- **Mobile (320px – 599px):** 4-column fluid layout. Canvas margins set to `1rem` (16px), column gutters to `0.75rem` (12px). All primary action buttons span the full column width or anchor persistently to the bottom safe zone.
- **Tablet (600px – 1023px):** 8-column layout. Margin expands to `1.5rem` (24px), gutters to `1rem` (16px). Product listings adapt from 1-column cards to a 2-column or 3-column masonry grid.
- **Desktop (1024px+):** 12-column layout constrained to a maximum width of `1140px` centered within the viewport.

### Spatial Rhythms
- Spacing strictly follows an 8px base rhythm, with a 4px sub-step (`space-xs`: 4px, `space-sm`: 8px, `space-md`: 12px, `space-lg`: 16px, `space-xl`: 24px).
- Vertical stacking between marketplace sections uses `space-xl`. Tightly bound content within cards uses `space-sm` and `space-md`.

## Elevation & Depth

This system avoids heavy, dark drop shadows that visually muddy low-cost screen panels. Instead, visual hierarchy is communicated using subtle ambient surface contrast, soft tinted shadows, and delicate structural outlines.

### Elevation Hierarchy
- **Level 0 (Flat Canvas):** `#FAF7F0`. The ground surface hosting the entire marketplace interface.
- **Level 1 (Card & Content Blocks):** `#FFFFFF` surface bounded by a continuous 1px outline of `#E2DDD5`. Shadow is ambient and warm: `box-shadow: 0 1px 3px rgba(31, 36, 33, 0.05)`.
- **Level 2 (Interactive Floating Elements):** Applied to filter chips in active state, search inputs upon tap, and interactive cards on tap-down: `box-shadow: 0 4px 12px rgba(30, 107, 58, 0.08)`.
- **Level 3 (Overlays & Sticky Rails):** Applied to sticky bottom checkout rails, verified farmer modal sheets, and the bottom navigation bar: `box-shadow: 0 -4px 16px rgba(31, 36, 33, 0.06)`, framed by a top border of `#E2DDD5`.

## Shapes

The shape system adopts a balanced geometry (`roundedness: 2`, where base components feature 8px to 12px radius). This approach signals friendliness without sacrificing data density or appearing childlike.

### Corner Radii Guidelines
- **Small Elements (8px):** Status badges, count tags, and compact input indicators.
- **Medium Components (12px / `rounded-xl`):** Product listing cards, primary action buttons, form text input containers, and category cards.
- **Pills (9999px):** Filter chips (e.g., "Plantain", "Cassava"), verification badges, and the language toggle (EN/FR).
- **Bottom Drawers & Sheets:** Top corners rounded at 24px, bottom corners squared (0px).

## Components

### 1. Touch Targets & Minimum Dimensions
- Every interactive element (buttons, chips, icon toggles, list items) strictly respects a minimum hit box of **48px × 48px**.
- Visual indicators smaller than 48px must employ transparent hit-target padding (`min-height: 48px; min-width: 48px; display: inline-flex; align-items: center; justify-content: center;`).

### 2. Primary & Secondary Buttons
- **Primary Button:** Background `#1E6B3A`, text `#FFFFFF`, border-radius 12px (`rounded-xl`), height 52px. Font is `label-lg` (Inter 15px, semi-bold). Active state darkens to `#16502B`.
- **Accent Action Button:** Background `#F2A900`, text `#1F2421`, height 52px, font `label-lg`.
- **Secondary / Outlined Button:** Background `#FFFFFF`, 1.5px solid border `#1E6B3A`, text `#1E6B3A`, height 52px.

### 3. Product Cards
- Constructed with `#FFFFFF` background, 1px border in `#E2DDD5`, and 12px corner rounding.
- **Image Section:** 4:3 aspect ratio, cropped to the top 12px radius, accompanied by an overlaid top-right stock tag (e.g., "Available: 15 bags").
- **Content Area:** Padding `1rem` (16px).
  - Row 1: Crop category and title (`title-md`).
  - Row 2: Origin location (e.g., "Bafoussam, West Region") in `#5E6660` with location pin icon.
  - Row 3: Price Tag displayed prominently in `#1E6B3A` using `price-display` format (e.g., **"12 500 FCFA"** with `/ bag` in `label-sm` muted text).
  - Row 4: Verified Farmer Badge and direct contact/add-to-cart button.

### 4. Seller Verification Badge ("Verified Farmer")
- Pill container with `#DCF0E2` background and `#1E6B3A` 1px border.
- Features a solid green shield icon containing a checkmark, followed by the explicit label **"Verified Farmer"** in `label-sm` (Inter 12px Bold, color `#1E6B3A`).
- Placed directly adjacent to farmer names or farm group identities.

### 5. FCFA Price Formatting Pattern
- Standardized pattern: `[Amount with spaces] FCFA / [Unit]`.
- Example: **"12 500 FCFA / bag"** or **"3 000 FCFA / bucket"**.
- Number uses `price-display` (`Epilogue 22px Bold`), currency code uses bold uppercase, and measurement unit uses `body-md` muted.

### 6. Status Chips
- Height 32px, 8px corner radius, padding `0 10px`, typography `label-sm`.
- **Pending:** Background `#FEF6E0`, text `#8A5F00`, icon clock.
- **Accepted:** Background `#DCF0E2`, text `#1E6B3A`, icon check.
- **Delivered:** Background `#E8F5E9`, text `#2E9E5B`, icon box-check.
- **Declined:** Background `#FDE8E8`, text `#D64545`, icon cross.

### 7. Language Switcher (EN / FR)
- Segmented pill container placed in the top application header.
- Container height 40px, background `#E2DDD5`, padding 3px, rounded 9999px.
- Selected language pill animates with a `#FFFFFF` card surface, soft drop shadow, bold `#1E6B3A` text, and minimum 48px hit area.

### 8. Search & Category Filter Chips
- **Search Bar:** Height 52px, `#FFFFFF` background, 1.5px border `#E2DDD5`, leading magnifying glass icon, trailing clear/voice icon, placeholder text in `body-md` muted ("Search tomatoes, plantain, maize...").
- **Filter Chips:** Horizontally scrollable row with hidden scrollbars, spacing `8px`.
  - Available items: "All", "Plantain", "Cassava", "Maize", "Tomatoes", "Irish potatoes", "Beans", "Cocoa".
  - Inactive: `#FFFFFF` fill, `#E2DDD5` 1px border, `#1F2421` text, height 48px, padding `0 16px`.
  - Active: `#1E6B3A` fill, `#FFFFFF` text, bold weight, height 48px, padding `0 16px`.

### 9. Bottom Navigation Bar
- Fixed to mobile viewport base with safe-area padding.
- Height 64px, surface `#FFFFFF`, border-top 1px `#E2DDD5`.
- 4 or 5 primary tabs: "Market", "Orders", "Sell/Add Crop", "Messages", "Profile".
- Each item is vertically stacked: 24px icon above an 11px label.
- Active item uses `#1E6B3A` for both icon and label, accompanied by a subtle 4px top accent bar or indicator dot. Inactive items use `#5E6660`.