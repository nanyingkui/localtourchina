# LocalTourChina source and release instructions

- Korean/Chinese service calculators and content remain centralized in src/site-template.html. English service content comes from src/english-template.html. Continue maintaining src/restaurants.json, src/reviews.json and other original data sources.
- Apple storefront and inquiry source: redesign/src/. Shared service theme and transfer logic: redesign/public/assets/redesign.css and redesign.js. Status and privacy documents: redesign/public/.
- Do not edit generated root HTML directly. Run npm run build: it builds current legacy sources, transforms them through redesign/scripts/sync-legacy.mjs, builds/prerenders the three storefront languages and copies the deployable files to the root.
- Install frontend dependencies with npm --prefix redesign ci. Run npm run build, npm run check and npm test before release.
- Image variants and original-to-optimized mappings are maintained in redesign/public/assets and redesign/reports. Original assets remain available so existing image URLs and future content operations keep working.
- User direction: Apple Store white/light gray/black/blue, detailed customization as primary conversion path, recommendation as secondary. Preserve pricing, room/food/pace/route/transport selections and full inquiry text.
- Use existing public Supabase RPCs and public anon key only. Never place service-role keys or private inquiry tokens in tracked files.
- Do not modify files under parent sources/.

# Unified production workspace 2026-10-25

- The single operator entry is https://localtourchina.com/admin.html. Extend its original authentication and Supabase project; never create parallel customer/order databases or admin sites.
- Existing inquiries remain the customer inquiry/order ledger, retaining IDs, references, payment metadata, quotes, identity notes, archived records and channel links. Same-contact groups are review candidates, never automatic identity merges.
- All inquiry sources must be accessible from the workspace; do not hide chat-origin records with a website-only base query. Existing reminder delivery scopes remain unchanged unless separately requested.
- Canonical new content and operating prerequisites are public.knowledge_items; version history is public.knowledge_revisions in the same existing Supabase project. New content starts needs_review, with explicit verification before publication. Archive instead of destructive removal.
- Source files and legacy imports are references. The one-time content import must never overwrite later curated edits or import DEMO customer/payment records. The old localtourchina-hub SQLite is historical demo material, not a writable production master.
- Keep customer data behind existing admin authorization. Public travel-library.html reads only published non-internal content; no raw member articles, customer records or internal operational tasks.
- Keep future PWA/native app clients on these same APIs and records. Do not create app-only copies of customers, payments or content.

# Traveler PWA 2026-10-25

- Canonical Korean visitor app: https://localtourchina.com/app/ (source redesign/src/traveler plus redesign/public/app). Build through redesign/scripts/build-traveler.mjs in the existing website release pipeline.
- Reuse existing Supabase Auth (Google/Kakao). The exact OAuth redirect is https://localtourchina.com/app/; preserve the existing admin Site URL and other callbacks. No app-only customer or order database.
- New PWA pickup requests are original inquiries with traveler_user_id, client_request_id, pickup_request_hash, pickup_details; travel_date is still the canonical date. Never infer ownership of legacy records from name/contact or reassign immutable ownership.
- Public traveler RPC wrappers are SECURITY INVOKER and delegate to the non-exposed ltc_private boundary, which checks Auth subject and returns only guest-visible fields. Keep base inquiries SELECT/UPDATE policies admin-only; do not grant visitors access to raw rows containing internal notes, receipt tokens or financial metadata.
- Existing admin edits pickup details through assets/admin-pickup.mjs; preserve row_version compare-and-swap, quote/payment history, supplier-confirmation guard and old customer flows. Guest data is refreshed while the app is open; no push or automatic driver confirmation is implemented.
- PWA worker scope is /app/ only. Cache allowlisted static shell assets only; NEVER cache Auth/RPC/customer responses, tokens, callback URLs or admin pages. Do not queue offline bookings. Retain the same idempotency key across ambiguous submission retries; never manufacture a successful receipt.
- Mobile navigation, one expanded card with peers visible but smaller, minimum46px controls, 16px inputs, reduced motion, Chinese-time arrival scheduling. Logout clears visible private data and temporary pickup drafts.
- Supabase SDK is pinned to2.118.0; keep package-lock.json synchronized. Production files must not contain QA/mock login paths. SQL integration tests roll back synthetic users/orders; never seed real customer tables with demo bookings.

# My selections release (2026-11-05)
- Owner approved the operated local preview for production. Preserve original product screens/calculators and the stacked My selections add/edit/save/remove/undo/reload flow.
- Canonical source: redesign/src/selections, integrated by scripts/apply-my-selections.mjs with content-versioned assets. Preview guards, test-service portal/data and fixture selections must never ship.
- Customer inquiries from My selections are copied and manually sent in the existing KakaoTalk Channel. No automatic send, fake reception ID, database write, booking or payment from the selection layer.
- Existing admin, inquiry/order/status, payments, traveler Auth and database boundaries stay intact. Browser-local selections use their own key; never erase original product drafts or order records.
- Fourteen-seat Furong availability and price require manual confirmation. Airport/daily-hire products remain separate from standalone Furong shared/private transfers.

# White travel notebook refinement (2026-11-18)
- User selected the previously published notebook language. Change the large cream background to pure white; preserve fonts, orange-hat master, handwriting, colored-pencil art and photographic composition. Canonical brief: DESIGN.md.
- Apply the shared presentation to every public page through the build, retaining calculators and account boundaries. Homepage stays concise; detailed situations belong on travel-care.html.
- Only Nan Yingkui is exempt from opaque hand-drawn face covering. Review backgrounds, reflections and lightbox originals too.
- Ages 14 and under do not count toward multi-day base-price party tiers. Consultation requires a separate child count (including 0), ages and bed needs; children still count for actual vehicle capacity. Do not reinterpret admission-ticket age policies.
- Do not apply any proposed new prices before the owner reviews them. This work is a local full-site preview for review; production is unchanged.
- Product cover feedback: scenery and the real visitor's viewpoint should lead. Do not make two-person portraits the repeated main image or imply a two-person-only departure. Guest photos are small secondary trip records with a separate enlargement action and accurate past-trip context.
- Browser/bookmark icon: use rotucha-orange-hat-master.png, matching the owner's first supplied flat portrait (simple line mouth, level/half-lidded eyes, no outer contour). The older orange-hat-portrait.png with lips and outlined face is rejected.
- Homepage refinement approved 2026-11-18: restore warm, playful notebook composition on white. Use meaningful photo/handwriting layers and one deep-green community section with warm-yellow paper; integrate lifestyle photos into the existing care section so the homepage stays concise. Product copy, services, prices and calculation rules remain unchanged. Deliver a local preview before publication.

- Publication authorized 2026-11-18: the owner approved deploying the reviewed white notebook preview with the warmer homepage. Use the existing production release pipeline, keep the approved product catalogue/prices unchanged, and verify the live release after deployment.

# Visitor trust and attentive service (2026-11-26)
- The owner requested implementation of conversion improvements with the existing YouTube channel as visible evidence of local knowledge. Use real published videos and attributed comments; never invent audience metrics, ratings or platform endorsement.
- Present a small, attentive team: guide character and conduct come first, no forced shopping or extra-tour sales, agreed service costs before departure, and adjustments discussed for each group's interests and physical comfort. Do not promise that the video presenter personally guides or answers every inquiry.
- Keep the accepted white travel notebook identity and verify both desktop and mobile presentation. Full detailed product forms and all approved prices remain intact.
- Ordinary Korean inquiries may open the official KakaoTalk channel directly. Booking terms and safety information remain separately accessible; a copied draft or opened chat never means a received inquiry or confirmed booking.
- Hospital-visit accompaniment is an availability inquiry for practical local assistance. Do not promise diagnosis, treatment or medical outcomes, request medical records in the public flow, or send this sensitive interest to analytics.
- Keep the Cafe travel-story archive current by comparing actual public article IDs with src/reviews.json. Distinguish customer trips, partial-service assistance, independent travel information, staff posts and questions. New entries use faithful editorial summaries and exact source links unless republication rights have been verified; do not turn individual experiences into general service guarantees.

# Care trust and consultation delivery (2026-12-06)
- Owner requested a concrete local preview of the existing Care page in Korean and Chinese: explain the complete budget, provider information relay, delivery/collection follow-up and help with exceptions before consultation.
- Owner states the actual supplier intake uses passport photos and covers mainland China excluding Hong Kong and Macau, with nearby stock considered for dispatch and temperature-controlled packaging/transport handled by the actual institution and carrier. Explain these responsibilities clearly; do not invent certifications, guaranteed prescriptions, exact arrival times or customs clearance promises.
- Initial public copy-to-chat request remains in page memory and asks for city, arrival/departure dates, adults and each person's requested packaging/quantity. Collect passport and hotel information only in the later agreed institution-intake process, never in the public first-contact form.
- Preserve approved prices and existing admin.html/inquiry ledger. The local message builder is an unsaved text-drafting aid, not a new customer database or parallel admin site; it must not be included in the public release allowlist.
- Latest owner direction: omit the Care review/testimonial section entirely. Do not add the previously supplied Cafe posts, summaries, ratings or testimonial links in this revision.
- Latest explicit owner request: show an immediate expected price after the visitor selects each person's packaging and quantity. Reuse the existing twelve approved customer reference totals, calculate each adult separately, and distinguish a partial subtotal from a complete total. No city/date completion is required to see an estimate. The reservation deposit is part of the displayed amount, and final institutional conditions remain subject to confirmation. This request supersedes the earlier internal-only placement rule for these customer reference amounts; supplier costs and margins remain private.
- Show the standard reservation advance of KRW 200,000 per participating person, its combined amount and the expected balance after that advance. The owner explicitly chose separate confirmation whenever a person's expected total is below KRW 200,000; do not charge above the total, invent full-prepayment terms or show a negative balance.
- The local inquiry preview must update as soon as a service is selected, before city/date completion. Mark missing information as undecided or needing confirmation, sanitize invalid inputs, and preserve the existing validation before copying or opening chat. A draft never means submitted or received.
- Publication authorized 2026-12-06: the owner approved deploying this reviewed Care revision, including immediate estimates, reservation advances, expected balances, inquiry drafts and bilingual privacy pages. Use the existing GitHub Pages release workflow and verify the live website. Keep the local operator message tool and operational documents out of the public site release and this production commit.

# Fixed homepage design language (2026-12-10)
- The owner explicitly replaced the previous visual direction with a Wanderlog-informed task hierarchy and, after the user's explicit clarification, coral-like orange with gray/white and charcoal text. Preserve the logo's original colors. DESIGN.md is the sole current authority; earlier forest-green, Apple-style and notebook visual instructions are superseded. Product, pricing, privacy and service boundaries still apply.
- Read DESIGN.md and redesign/design-system/tokens.json before public UI changes. Use their tokens, layout, state and motion rules. Do not invent another palette or theme during routine work.
- Preserve duration → configuration → actual itinerary → contextual inquiry. Use existing public product data, not a new calculator or customer store.
- Changing design tokens requires an explicit user design-direction request, a versioned contract update and a decision record. The initial request authorized v1; the latest 2026-12-10 clarification authorizes v1.1 coral/neutrals and supersedes the intermediate pure-orange/navy/light-blue UI.
- Run npm run check:design and relevant functional checks. Static screenshots do not prove animation timing, gestures or live save behavior.
- Current implementation scope: three-language homepage, new product comparison/detail, consultation and service hub. Protected admin/account/Care internals and legacy calculators retain existing behavior.

# Zhangjiajie private-tour service standard (2026-12-10)
- Owner approved adapting the proposed service package to Korean visitors taking private Zhangjiajie tours. Lead with preferences shared once, precise room confirmation, mountain-day pace and weather adjustments, meal preferences and adequate portions, no shopping stops or personal guide commissions, and company follow-up beyond the guide.
- This is approval of the service direction and operating standard, not proof of a supplier booking, signed staff agreement, available additional worker or published new selling price. Do not invent these facts.
- The shared public source is redesign/brand-upgrade/private-tour-service.mjs. Use natural Korean first, with matching Chinese/English scope. Keep general service standards common across tiers; resource upgrades follow the actual quote and cannot be charged twice.
- Booking changes remain subject to ticket slots, opening conditions, actual transport hours and availability; agree any price difference before execution. Do not promise unlimited free changes, no queues, adjacent/quiet rooms without confirmation, unlimited dishes, immediate staff replacement or 24-hour staffing without a real roster.
- Optional consultation preferences are non-medical trip interests only, carried into the existing manually copied inquiry. Preserve duration/tier, adult/child rules, and existing customer/account boundaries. No new database, automatic send, health-record collection or preference analytics.
- Full internal execution standards and Korean handoff templates live outside the public release in ../outputs/service-value-20261210/. Public sample daily cards are clearly examples, not bookings. Late arrivals, China local time, mountain walking and Furong evening returns need explicit per-group coordination.

## Product photography
- Choose owner archive photographs that show the place or service named in the introduction. Check the actual frame and its crop. Keep illustrations clearly labelled.
- Work on website derivatives. Keep the archive original on the drive. Prefer scenery without guests. For a guest in the frame, bake an opaque mask into the image or crop the person out before exporting any size. Inspect people at the edges, in the background and in reflections, including the largest image a visitor can open.
- For multi-day trip pages, open with the route’s defining scene, then explain why this duration makes that day possible. Match secondary photos to a real place, meal or show within the selected package. Keep the party-based price in the opening, and put timing-dependent caveats beside the affected day. The Korean copy should sound like someone who has walked the route.
