---
name: Executive Slate
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#45464d'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#855300'
  on-secondary: '#ffffff'
  secondary-container: '#fea619'
  on-secondary-container: '#684000'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#0b1c30'
  on-tertiary-container: '#75859d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#ffddb8'
  secondary-fixed-dim: '#ffb95f'
  on-secondary-fixed: '#2a1700'
  on-secondary-fixed-variant: '#653e00'
  tertiary-fixed: '#d3e4fe'
  tertiary-fixed-dim: '#b7c8e1'
  on-tertiary-fixed: '#0b1c30'
  on-tertiary-fixed-variant: '#38485d'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: -0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  currency-display:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The design system is engineered for executive-level decision-making, emphasizing precision, authority, and premium quality. The target audience includes high-level stakeholders and financial professionals who require high-density information presented with absolute clarity. 

The aesthetic is a fusion of **Modern Corporate** and **Minimalism**. It utilizes a sophisticated "Midnight & Slate" palette to establish a grounded, institutional foundation, punctuated by "Golden" accents that signal high-value actions and status. The interface prioritizes white space and typographic hierarchy over decorative elements, ensuring a focused, calm, and expensive user experience.

## Colors
The palette is rooted in deep architectural tones. **Midnight Slate (#0f172a)** serves as the primary anchor for text, navigation, and core branding, providing a stable and authoritative base. **Amber Gold (#f59e0b)** is reserved strictly for primary calls-to-action, success states, and premium highlights, creating a distinctive "executive" contrast against the cool slates. 

**Slate Gray (#64748b)** is used for secondary text and supporting icons, while the **Surface (#f8fafc)** provides a clean, airy background that prevents the high-density layout from feeling cramped. All currency representations must exclusively use the Indian Rupee symbol (₹) and follow the Indian numbering system (Lakhs/Crores).

## Typography
This design system utilizes **Inter** exclusively to achieve a technical, systematic appearance. To mirror high-end enterprise hardware aesthetics, the tracking (letter spacing) is tightened on larger displays to create a dense, "locked-in" feel. 

Contrast is achieved through weight rather than size alone; bold headings are paired with light, airy body text. Numerical data, specifically ₹ currency values, should use tabular lining figures where possible to ensure columns of data align perfectly in financial tables and executive dashboards.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy on desktop (max-width 1440px) to maintain a controlled, editorial feel. On smaller screens, it transitions to a fluid 12-column grid. 

Spacing is governed by a strict 4px base unit. To achieve the "premium" feel, the system uses generous outer margins (48px on desktop) to frame the content, while internal component spacing is high-density (tight gutters of 16-24px). This juxtaposition—spacious containers with dense content—creates the "Apple-style" executive aesthetic.

## Elevation & Depth
Depth is communicated through **Tonal Layering** and **Ambient Shadows**. Instead of heavy borders, the design system uses subtle shifts in background hex codes to define sections. 

Shadows are used sparingly to indicate interactivity or floating modals. They are characterized by a large blur radius and very low opacity (3-5%), tinted with the Midnight Slate primary color to ensure they feel like natural shadows rather than gray smudges. Elements should feel as though they are resting on a single, unified plane with only primary interactive cards receiving a slight lift.

## Shapes
The shape language is professional and sharp. A consistent **0.25rem (4px)** radius is applied to almost all UI elements, including buttons, input fields, and cards. This "Soft" (Level 1) roundedness maintains the structural integrity of the grid while removing the clinical harshness of perfectly square corners. Large containers or featured sections may use up to 8px (0.5rem) to provide a subtle distinction in hierarchy.

## Components

### Buttons
Primary buttons use the **Midnight Slate** background with white text for a formal look, while "Action" or "Premium" buttons use **Amber Gold** with Midnight Slate text. All buttons have a 4px corner radius and no border.

### Cards
Cards are defined by white backgrounds against the Surface (#f8fafc) background. They use a 1px border in a very light Slate (#e2e8f0) instead of shadows to maintain a clean, high-density professional look.

### Input Fields & Controls
Inputs use a white background with a subtle 1px Slate border. On focus, the border transitions to Midnight Slate. Checkboxes and radio buttons use the Amber Gold accent color for the selected state to provide high-contrast feedback.

### Data Tables
Tables are the core of the executive experience. They use minimal borders (horizontal only), high-density row heights, and "Inter" with tabular numbers for currency formatting. All Rupee values (₹) are right-aligned to ensure numerical clarity.

### Chips & Tags
Used for status indicators. High-priority or "Active" tags use a soft Amber tint background with Dark Amber text. Standard metadata tags use Slate tints. All tags are rectangular with 4px rounding.