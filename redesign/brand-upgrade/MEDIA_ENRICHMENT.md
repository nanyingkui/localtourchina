# Photographic travel notebook — 2026-11-30

The homepage and selected product/service pages now use contextual photographs, short overlaid headings and compact responsive photo groups. Original pricing, booking fields, contact boundaries and customer records stay in their existing systems.

## Image sources

Twenty-four photographs were reused from the site's previously published notebook collection (`assets/notebook/80995870be02/photos/`). They cover mountain scenery, cable cars, Bailong Elevator, a stream, Furong, hotel rooms and breakfasts, local food, coffee and vehicle interiors. The previous source attributions remain authoritative; hotel materials must not be presented as original customer photographs or a fixed hotel/room promise.

The Korean campaign graphic was created with AI from the owner's archived Forest Park landscape photograph (`IMG_2678__EFC6D460.JPG`) and is labelled as an AI-assisted brand design. It is not customer-story evidence. Original photographs were retained; web derivatives remove metadata, use optimized JPEG encoding and provide width-based responsive variants.

## Canonical implementation

- `redesign/brand-upgrade/home.mjs`: homepage composition and three-language copy.
- `redesign/brand-upgrade/home-media.css`: photographic homepage layouts.
- `redesign/brand-upgrade/media-assets.mjs`: image URLs, dimensions and localized alternative text.
- `redesign/brand-upgrade/media-rich.mjs`: contextual inner-page enhancement after the existing archive placement stage.
- `redesign/brand-upgrade/media-rich.css`: scoped service-page widening and photo groups.
- `redesign/public/assets/visual-stories/20261130-rich/`: 25 images with responsive variants, including the campaign graphic.
- `scripts/build-brand-upgrade.mjs`: asset copying, release-manifest registration and page integration.

Care, administration, account screens and inquiry forms are excluded from the inner-page enhancement. Do not insert a generic photo gallery in place of detailed product forms. Creek photos are not asserted to be Golden Whip Stream, and Tianmen Cave's image is correctly described as a view from inside the cave.

## Review

Build and existing repository checks must pass before publication. Verify the homepage, guide, ticket and catalogue layouts at desktop and mobile widths. This change is prepared as a local preview for the owner to review before it replaces the public website.
