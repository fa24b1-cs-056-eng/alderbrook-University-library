---
name: "Alderbrook University Library — Dark Navy & Royal Blue System"
description: "A commercial-grade light-mode editorial university library design system anchored by Dark Navy (#142D50), Royal Blue (#2457A7), Bright Blue (#3978D7), Light Blue (#EAF2FC), and Accent Gold (#E5AD55)."
---

## Overview

Alderbrook University Library is a modern academic discovery and borrowing platform built with a strong **Dark Navy (`#142D50`) and Royal Blue (`#2457A7`)** brand identity. Clean **White (`#FFFFFF`)** cards and **Cool Ice (`#F7F9FD`)** backgrounds pair with **Light Blue (`#EAF2FC`)** highlight surfaces and **Accent Gold (`#E5AD55`)** rating/callout accents.

**Do's and Don'ts:**
- **Do** use Dark Navy (`#142D50`) for sidebars, primary headings, banners, and footers, and Royal Blue (`#2457A7`) / Bright Blue (`#3978D7`) for primary interactive buttons and active states.
- **Do** use crisp White (`#FFFFFF`), Cool Ice (`#F7F9FD`), and Light Blue (`#EAF2FC`) for backgrounds.
- **Do** use restrained corner radii (`4px`–`8px`), subtle shadows, and crisp `1px` borders.
- **Don't** use beige, cream, dull grey, dark mode, or excessive rounded corners (`rounded-2xl`/`rounded-3xl`).

## Colors

```yaml
colors:
  primary: "#142D50"
  on-primary: "#FFFFFF"
  primary-container: "#EAF2FC"
  on-primary-container: "#142D50"
  secondary: "#2457A7"
  on-secondary: "#FFFFFF"
  secondary-container: "#EAF2FC"
  on-secondary-container: "#142D50"
  bright-blue: "#3978D7"
  on-bright-blue: "#0C0C0C"
  accent: "#E5AD55"
  on-accent: "#1F1400"
  accent-container: "#FEF6E6"
  on-accent-container: "#5C3D00"
  surface: "#F7F9FD"
  on-surface: "#1E293B"
  on-surface-variant: "#475569"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#EAF2FC"
  surface-container: "#DCE8FA"
  outline: "#CBD5E1"
  outline-variant: "#E2E8F0"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#B91C1C"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#7F1D1D"
```

## Typography

Headings use **Manrope** (`700`/`800`) for editorial authority; body copy, tables, and UI controls use **Inter** (`400`/`500`/`600`).

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.35px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
```

## Layout & Spacing

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 44px
  page-margin: 24px
```

## Elevation & Depth

Clean white cards (`#FFFFFF`) sit on cool light backgrounds (`#F7F9FD`) with `1px solid #E2E8F0` borders and restrained `shadow-sm` elevation.

## Shapes

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 10px
  full: 9999px
```

## Motion & Micro-interaction

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Clear, scholarly, action-oriented copy with `tabular-nums` for all metrics, ratings, ISBNs, and due dates.

## Components

- `components/button.html` — `button-primary`, `button-secondary`, `button-icon`, `button-with-icon`
- `components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- `components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- `components/badge.html` — `badge-numeric`, `badge-dot`, `badge-success`, `badge-warning`
- `components/typography.html` — `typography-display`, `typography-body`, `typography-label`
