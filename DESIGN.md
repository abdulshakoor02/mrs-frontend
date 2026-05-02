---
version: alpha
name: MRS
description: Medical Records System — clean, trustworthy healthcare app for hospitals and clinics. Deep navy authority with teal health accents. Card-based dashboards with role-adaptive layouts for doctors, patients, and administrators.
colors:
  primary: "#003366"
  secondary: "#6B7B8D"
  tertiary: "#0093B2"
  accent: "#007BFF"
  success: "#00A962"
  warning: "#F5A623"
  danger: "#DC3545"
  neutral: "#F4F7F9"
  surface: "#FFFFFF"
  on-primary: "#FFFFFF"
  on-tertiary: "#FFFFFF"
  on-accent: "#FFFFFF"
  on-surface: "#1A2332"
  on-neutral: "#6B7B8D"
  border: "#E2E8F0"
  border-light: "#F1F5F9"
typography:
  h1:
    fontFamily: Inter
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  h2:
    fontFamily: Inter
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  h3:
    fontFamily: Inter
    fontSize: 1.25rem
    fontWeight: 600
    lineHeight: 1.4
  body-lg:
    fontFamily: Inter
    fontSize: 1.125rem
    lineHeight: 1.6
  body-md:
    fontFamily: Inter
    fontSize: 1rem
    lineHeight: 1.5
  body-sm:
    fontFamily: Inter
    fontSize: 0.875rem
    lineHeight: 1.5
  label:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1.4
  label-caps:
    fontFamily: Inter
    fontSize: 0.6875rem
    fontWeight: 600
    letterSpacing: "0.08em"
    lineHeight: 1.4
  stat:
    fontFamily: Inter
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
rounded:
  sm: 6px
  md: 10px
  lg: 16px
  xl: 24px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
components:
  button-primary:
    backgroundColor: "#0056B3"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: 12px 24px
  button-primary-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
    padding: 12px 24px
  button-secondary-hover:
    backgroundColor: "{colors.neutral}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: 12px 24px
  button-success:
    backgroundColor: "#00874D"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: 12px 24px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 24px
  sidebar:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    width: 260px
  sidebar-item:
    backgroundColor: "transparent"
    textColor: "rgba(255, 255, 255, 0.7)"
    rounded: "{rounded.sm}"
    padding: 10px 16px
  sidebar-item-active:
    backgroundColor: "rgba(255, 255, 255, 0.15)"
    textColor: "{colors.on-primary}"
  topbar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    height: 64px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    padding: 12px 16px
  badge-success:
    backgroundColor: "#E6F9EF"
    textColor: "#0D7A45" 
    rounded: "{rounded.full}"
  badge-warning:
    backgroundColor: "#FFF7E6"
    textColor: "#8B5E00" 
    rounded: "{rounded.full}"
  badge-danger:
    backgroundColor: "#FDE8E8"
    textColor: "#A51B2A" 
    rounded: "{rounded.full}"
  badge-info:
    backgroundColor: "#E3F2FD"
    textColor: "#0056B3" 
    rounded: "{rounded.full}"
  stat-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 24px
  table:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
  table-header:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}" 
    typography: "{typography.label-caps}"
  avatar:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}" 
    rounded: "{rounded.full}"
    size: 40px
---

## Overview

MRS (Medical Records System) is a multi-tenant hospital and clinic management platform. The visual identity draws from the trust and authority that healthcare demands — deep navy conveys professionalism, teal signals health and vitality, and vibrant blue drives user actions.

The design adapts to three distinct roles: **Super Admin** (platform owner), **Doctor/Admin** (clinic staff), and **Patient**. The interface is role-aware — navigation, available actions, and information density shift based on the logged-in user's permissions, delivered via JWT claims.

The overall feel is **clinical precision meets modern warmth**: structured layouts with generous whitespace, card-based content grouping, and a restrained color palette that uses status colors (green/amber/red) sparingly for operational clarity.

## Colors

- **Primary (#003366):** Deep navy — used for sidebar, headings, high-emphasis text. Conveys institutional trust and authority. This is the dominant surface color for navigation.
- **Secondary (#6B7B8D):** Cool gray — supporting text, metadata, labels, disabled states. Never for primary actions.
- **Tertiary (#0093B2):** Health teal — avatars, decorative accents, secondary highlights. Evokes clinical cleanliness without being cold.
- **Accent (#007BFF):** Vibrant blue — the primary interaction color. Buttons, links, selected states, focus rings. Used sparingly to preserve its signal-to-noise ratio.
- **Success (#00A962):** Confirmed appointments, completed payments, active status badges.
- **Warning (#F5A623):** Pending approvals, upcoming appointments, attention-needed states.
- **Danger (#DC3545):** Cancelled appointments, overdue invoices, validation errors. Use with white text.
- **Neutral (#F4F7F9):** Page background and section fills. Prevents the interface from feeling like a wall of white.
- **Surface (#FFFFFF):** Card and form backgrounds. Layered on top of neutral for depth.

### Status Color Mapping

| Status | Badge Color | Use Case |
|--------|-------------|----------|
| Active / Confirmed | badge-success | Confirmed appointments, active patients |
| Pending | badge-warning | Awaiting approval, draft prescriptions |
| Cancelled / Overdue | badge-danger | Cancelled appointments, overdue invoices |
| In Progress / New | badge-info | Current visits, new records |

## Typography

**Inter** for all text. Hierarchy through weight and size, not font family — consistent, legible, and optimized for screens with medical data density.

- **Display (stat):** 700 weight at 2rem — for dashboard stat numbers (patient count, revenue, appointment totals).
- **Headings (h1–h3):** 600–700 weight with tight letter-spacing — page titles, section headers, card titles.
- **Body (body-lg/md/sm):** 400 weight — content, descriptions, table data. Use `body-md` as the default.
- **Labels:** 500–600 weight, smaller size — form labels, metadata, timestamps. `label-caps` for category tags and navigation labels.
- **Monospace values** (not a separate font): Use inline code styling for medical codes, invoice numbers, and reference IDs.

## Layout

The layout system uses a **12-column grid** with 24px gutters. Two primary layout shells:

### Authenticated Layout (Desktop)
- **Sidebar** (260px fixed): Deep navy (#003366) with role-specific navigation items. Collapsible to icon-only (64px) on toggle.
- **Topbar** (64px height): White surface with user avatar, name, role badge, notification bell, and quick actions.
- **Content area**: Scrollable, padded (24px–32px), max-width 1440px centered.

### Authenticated Layout (Mobile)
- **No sidebar.** Bottom tab bar with 4–5 primary navigation items.
- **Topbar** collapses to hamburger menu + logo + avatar.
- Content fills viewport width with 16px horizontal padding.

### Auth Pages (Login)
- Centered card (max-width 420px) on neutral background.
- Illustration or logo above the form.
- Role selection is NOT on the login page — the backend returns the role in the JWT, and the frontend routes to the correct dashboard automatically.

### Spacing Scale
- `xs` (4px): Inline element gaps, icon-to-text spacing.
- `sm` (8px): Tight group spacing, input internal padding gaps.
- `md` (16px): Intra-component gaps, card internal padding (compact variant).
- `lg` (24px): Standard card padding, inter-component gaps, content area padding.
- `xl` (32px): Section spacing within a page.
- `xxl` (48px): Major section breaks, page-level vertical rhythm.

## Shapes

Corner radii are modest and consistent:

- **`sm` (6px):** Buttons, inputs, badges — interactive elements. Slightly softer than the 4px standard for a modern feel.
- **`md` (10px):** Cards, modals, dropdown panels — container elements.
- **`lg` (16px):** Large panels, image containers, hero sections.
- **xl** (24px): Marketing sections, feature callouts.
- **`full` (9999px):** Avatars, status dots, pill badges.

## Components

### Navigation

- **`sidebar`** — Deep navy vertical navigation. Logo at top, nav items in the middle, user profile at bottom. Active item has a semi-transparent white background overlay.
- **`sidebar-item`** — Icon (20px) + label (14px). 10px vertical padding, 16px horizontal. White at 70% opacity for inactive, full white for active.
- **`topbar`** — White surface, 64px height, bottom border (#E2E8F0). Contains breadcrumbs (left), search (center-left), notifications + user menu (right).

### Data Display

- **`card`** — Primary content container. White background, 10px radius, subtle shadow. 24px internal padding. Used for dashboard widgets, patient info, appointment details.
- **`stat-card`** — A card variant for dashboard metrics. Contains: label (label-caps), value (stat typography), and optional trend indicator (arrow + percentage in success/danger color).
- **`table`** — Structured data display. Header row uses neutral background with label-caps typography. Alternating row backgrounds (white / neutral). Hover state adds subtle elevation.

### Actions

- **`button-primary`** — Dark blue (#0056B3) with white text — WCAG AA compliant (4.56:1 contrast). 48px height, 16px horizontal padding. Hover darkens to primary navy (#003366). One primary button per view.
- **`button-secondary`** — Transparent with accent blue border and text. Same dimensions. Hover fills with neutral background.
- **`button-danger`** — Red for destructive actions (delete, cancel). White text.
- **`button-success`** — Green for confirmations (approve, complete). White text.

### Forms

- **`input`** — 48px height, white background, subtle border (#E2E8F0), 6px radius. Focus state adds accent blue border + ring. Placeholder in secondary gray.
- Labels above inputs, 8px gap, using `label` typography with secondary color.

### Feedback

- **`badge-*`** — Pill-shaped status indicators. 6px vertical, 12px horizontal padding. Use the four status colors consistently.
- **`avatar`** — 40px circle with primary navy background and white initials. For users without profile photos.

## Do's and Don'ts

- **Do** use token references (`{colors.accent}`) in component definitions — keeps the palette single-source.
- **Do** use `neutral` (#F4F7F9) as the page background — not pure white. Reserve white for cards and forms.
- **Do** limit the primary accent button to one per view — secondary buttons for additional actions.
- **Do** use status badges consistently: green=active/confirmed, amber=pending, red=cancelled, blue=in-progress.
- **Do** adapt navigation density based on role — patients see fewer items than doctors.
- **Don't** introduce colors outside the palette — extend the palette with new shades if needed.
- **Don't** nest component variants. `button-primary-hover` is a sibling, not a child.
- **Don't** use the accent blue for backgrounds — it's reserved for interactive elements.
- **Don't** use pure black (#000000) for text — use primary navy (#003366) or on-surface (#1A2332).
