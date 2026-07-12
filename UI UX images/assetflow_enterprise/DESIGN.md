---
name: AssetFlow Enterprise
colors:
  surface: '#faf8ff'
  surface-dim: '#dad9e1'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f3fa'
  surface-container: '#eeedf4'
  surface-container-high: '#e9e7ef'
  surface-container-highest: '#e3e1e9'
  on-surface: '#1a1b21'
  on-surface-variant: '#444651'
  inverse-surface: '#2f3036'
  inverse-on-surface: '#f1f0f7'
  outline: '#757682'
  outline-variant: '#c5c5d3'
  surface-tint: '#4059aa'
  primary: '#00236f'
  on-primary: '#ffffff'
  primary-container: '#1e3a8a'
  on-primary-container: '#90a8ff'
  inverse-primary: '#b6c4ff'
  secondary: '#0058be'
  on-secondary: '#ffffff'
  secondary-container: '#2170e4'
  on-secondary-container: '#fefcff'
  tertiary: '#4b1c00'
  on-tertiary: '#ffffff'
  tertiary-container: '#6e2c00'
  on-tertiary-container: '#f39461'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b6c4ff'
  on-primary-fixed: '#00164e'
  on-primary-fixed-variant: '#264191'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#ffdbcb'
  tertiary-fixed-dim: '#ffb691'
  on-tertiary-fixed: '#341100'
  on-tertiary-fixed-variant: '#773205'
  background: '#faf8ff'
  on-background: '#1a1b21'
  surface-variant: '#e3e1e9'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  title-sm:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-caps:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
  data-mono:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  sidebar_width: 260px
---

## Brand & Style
The design system is engineered for high-stakes resource management where precision, reliability, and speed of cognition are paramount. The brand personality is authoritative yet unobtrusive, functioning as a sophisticated tool that recedes to prioritize user data.

The design style follows an **Enterprise Modern** approach:
- **High-Density Utility:** Information density is maximized without sacrificing legibility, utilizing tight spacing and clear visual anchors.
- **Systematic Order:** Heavy reliance on a rigid structural grid and consistent alignment to convey a sense of stability and institutional trust.
- **Functional Aesthetics:** Visual flourishes are restricted to functional indicators (status, progress, alerts). Decorative elements are eliminated to reduce cognitive load during long work sessions.

## Colors
The palette is rooted in "Trust Blue" tones to establish a professional foundation. 

- **Primary & Action:** `#1E3A8A` (Deep Blue) is reserved for primary actions, navigation headers, and authoritative UI elements. `#3B82F6` (Performance Blue) is used for interactive states, links, and active selection indicators.
- **Semantic States:** A strict adherence to semantic coloring ensures the Asset State Machine is glanceable. Green (`#10B981`) indicates "Available," Amber (`#F59E0B`) indicates "Maintenance/Pending," and Red (`#EF4444`) indicates "Critical/Offline."
- **Neutral Foundation:** We utilize a Slate scale for borders, secondary text, and structural dividers to maintain a sophisticated, cool-toned environment that reduces eye strain compared to pure black.
- **Layering:** Backgrounds use `#F8FAFC` for the base canvas, with pure white (`#FFFFFF`) used for cards and data containers to create a subtle "lift."

## Typography
This design system uses **Inter** for its exceptional legibility in high-density interfaces. A clear distinction is made between "Labels" and "Values":

- **Data Tables:** Use `body-sm` for standard cell values. For technical IDs, serial numbers, or coordinates, utilize a secondary monospaced font (JetBrains Mono) at `data-mono` to ensure character differentiation (e.g., 0 vs O).
- **Labels:** Column headers and form labels use `label-caps` to provide a distinct visual texture compared to the data they describe.
- **Hierarchy:** Use weight (Semibold 600) rather than large size increases to denote hierarchy, keeping the interface compact.

## Layout & Spacing
The layout follows a **Fixed-Fluid Hybrid** model. The sidebar remains fixed at `260px`, while the main content area utilizes a fluid 12-column grid to maximize the visibility of large data tables.

- **Grid:** 16px gutters are standard for dashboard widgets.
- **Density:** We use a 4px base unit. For high-density views (tables), vertical cell padding is reduced to `8px` (sm), while standard forms use `12px` (between sm and md) for better touch/click targets.
- **Margins:** Main page containers maintain a `24px` margin on all sides to provide breathing room against the viewport edges.

## Elevation & Depth
Depth is communicated through **Tonal Layering** and **Low-Contrast Outlines** rather than heavy shadows, maintaining a crisp, "flat-plus" aesthetic.

- **Level 0 (Surface):** `#F8FAFC` - The main application background.
- **Level 1 (Card/Section):** White (`#FFFFFF`) with a `1px` border in `#E2E8F0`. No shadow.
- **Level 2 (Dropdowns/Popovers):** White surface with a `1px` border and a very subtle ambient shadow: `0 4px 6px -1px rgba(0, 0, 0, 0.1)`.
- **Active State:** Elements being dragged or modals use a slightly more pronounced shadow to indicate focus and separation from the grid.

## Shapes
This design system adopts a **Soft (Level 1)** corner radius.

- **Standard Elements:** `4px` (0.25rem) for buttons, input fields, and small cards. This creates a professional, precise appearance that feels modern but remains space-efficient.
- **Large Containers:** `8px` for primary dashboard widgets and modals.
- **Status Badges:** Use a `100px` (pill) radius to distinguish them from interactive buttons.

## Components

### Data Tables
- **Header:** Sticky headers with a subtle bottom border (`#E2E8F0`) and `label-caps` typography.
- **Rows:** Alternating zebra striping using `#F8FAFC` on even rows. Hover state: `#F1F5F9`.
- **Cells:** Vertical alignment is always centered. Text truncation with ellipses for long asset names.

### Status Badges
- **Available:** Light green background, dark green text, small leading dot.
- **Allocated:** Light blue background, dark blue text.
- **Under Maintenance:** Light amber background, dark amber text.
- **Critical:** Light red background, dark red text.

### Side Navigation
- **Structure:** Dark theme (`#1E3A8A`) or high-contrast light. 
- **Active State:** A `4px` vertical "Performance Blue" stripe on the left edge of the active menu item.
- **Icons:** 20px stroke-based icons with consistent weight.

### Form Controls
- **Inputs:** `1px` solid border (`#CBD5E1`). Focus state: `2px` border in `#3B82F6` with a `0px` offset ring.
- **Validation:** Error messages appear directly below the field in `body-sm` red text; the border shifts to red.

### Dashboard Widgets
- **Header:** Contains a title and optional "Contextual Action" (e.g., Date Range picker).
- **Metrics:** Bold, large numerical values using `display-lg` with a secondary `label-caps` trend indicator (+/- %).