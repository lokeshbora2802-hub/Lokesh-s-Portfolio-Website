# Archify reuse assessment

## Scope

This assessment compares the installed Archify 2.17 development package and the upstream `tt-a1i/archify` project with the Lokesh Bora portfolio. The goal is to reuse ideas that improve the portfolio without importing a second design system or changing its existing routes, content model, hosting, or visual identity.

## How Archify is structured

Archify is a Node.js command-line rendering system built around a typed JSON intermediate representation.

1. A small JSON document describes an architecture, workflow, sequence, data-flow, or lifecycle diagram.
2. Generated schema validators check the document before rendering.
3. A renderer for the selected diagram type compiles the validated data into SVG.
4. Shared geometry, label, legend, brand, evidence, internationalisation, and accessibility helpers enforce consistent behavior.
5. A self-contained HTML viewer supplies themes, search, focus, route and reach exploration, guided views, presentation mode, and export controls.
6. `validate`, `deliver`, and `visual-check` provide separate structural, delivery, and browser-evidence gates.

The installed package requires Node.js 18 or newer. It declares no production dependencies; its development toolchain uses AJV, parse5, saxes, and Simple Icons. The portfolio already targets Node.js 22 or newer, so no runtime or package change is needed to use Archify as a documentation tool.

## Reuse decision

| Archify capability | Decision | Portfolio adaptation |
| --- | --- | --- |
| Typed, declarative source data | Reuse | The six analytical stages are defined once as structured data. |
| One dominant path | Reuse | The existing Question → Decision sequence remains the visual and semantic spine. |
| Focus and progressive disclosure | Reuse | Selecting a stage reveals its purpose and concrete output without adding permanent clutter. |
| Keyboard and non-color state cues | Reuse | Arrow, Home, and End keys move through the path; number, fill, outline, and progress all reinforce state. |
| Finite motion and reduced-motion support | Reuse | Detail changes use one short transition and respect the visitor's reduced-motion preference. |
| Self-contained viewer template | Do not embed | The installed template is about 774 KB before generated diagram content and would duplicate the site's interface. |
| Geometry engine, schemas, validators, and exporters | Keep as tooling only | These are valuable for standalone technical documentation, not for the public portfolio bundle. |
| Archify palette and mono-forward design system | Do not copy | The portfolio's established editorial finance palette, typography, spacing, and component language remain authoritative. |
| Brand marks and source-evidence beacons | Defer | They do not improve the portfolio visitor's current journey. |

## Changes made

- Added `components/process/DecisionPath.tsx`, a reusable and accessible process explorer.
- Replaced only the static process list in `components/PortfolioPage.tsx`; every route and surrounding section remains unchanged.
- Extended `app/globals.css` using the existing paper, ink, lime accent, sizing rhythm, and mobile breakpoint.
- Added no package, lockfile, route, persistence, or hosting changes.

## Validation notes

- The project built successfully before the change.
- The updated source passes the existing lint check.
- A full Archify architecture artifact was evaluated but not shipped because its showcase readability gate rejected the candidate. Keeping an unchecked artifact would conflict with Archify's own delivery contract.
- The final vinext production build completes successfully.
- Desktop and 390 px-wide browser checks confirm that the component stays inside its section, exposes one active stage, updates its detail panel, and supports Arrow-key navigation.
- The repository does not define a separate automated test script; lint, the production build, and browser interaction checks are the available verification layers.
