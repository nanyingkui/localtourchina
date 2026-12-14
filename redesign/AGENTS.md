# Current public design authority — 2026-12-10

This section supersedes every conflicting visual instruction below. The user explicitly fixed the homepage and future public travel surfaces to the Wanderlog-informed language documented in `../DESIGN.md`: restrained white/light-gray surfaces, coral-orange actions with white text, charcoal body text and gray selected states, task hierarchy, progressive detail, and state-driven motion.

- Read `../DESIGN.md`, `design-system/tokens.json`, and `../docs/design-system/HOMEPAGE-BRIEF.md` before visual work. The latest user clarification explicitly replaces the intermediate pure-orange/navy/pale-blue UI; keep the original logo unchanged. The older root `design-system/tokens.json` and forest-green/notebook/Apple concepts are historical, not the current homepage authority.
- The canonical generated homepage is built from `brand-upgrade/home.mjs`, `homepage-planner.mjs/js` and `journey-design.css`; do not assume `src/` alone produces the final public homepage. Build through the repository root `npm run build`.
- Routine edits must inherit these rules. A later explicit user design-direction change can replace them; update version, contract, documentation and decision record together. Run `npm run check:design` at repository root.
- Preserve all business, pricing, product facts, contact, existing calculator, authentication and privacy boundaries. The migrated visual scope is homepage, product-range comparison/detail, consultation and service hub in three languages. Protected application/Care internals are unchanged.
- Source screenshots prove visible states only. Motion values here are LocalTourChina design choices; never claim they were measured from a static image.

---

The dated instructions below are retained as history and business context. Conflicting visual directions are inactive.

# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

# Agreed redesign brief

- User delegated visual choice and authorized building from the agreed brief, source code and real photos despite blocked browser capture.
- Selected visual target: outputs/redesign/selected-direction.png (first displayed image, Mountain editorial).
- Korean first-stage preview; navy body color, orange primary actions, warm and reliable tone.
- Use real existing photographs and documented reviews; never reproduce fictional mockup reviews or prices.
- This preview persists only locally and uses PREVIEW identifiers. Do not connect to production databases or publish over localtourchina.com without a separate rollout request.
- Browser launch currently aborts under sandbox. Keep visual QA marked blocked until real browser capture succeeds.

# Full-site expansion (2026-10-08)
- User requested all mobile and child pages and explicitly delegated all design decisions, imagery, layout and routine checks. Do not ask again for those choices.
- The preview now contains public detail pages under public/details, using genuine existing content, images and price calculators. Shared override: public/details/assets/redesign.css; preview transfer/status logic: redesign.js.
- Korean React landing is the chosen split mountain direction. Chinese/English existing home pages and service pages are localized and use the shared navy/orange design. Core consultation, success and copy text support ko/zh/en.
- Fix legacy mixed-language Chinese strings rather than leaving them behind. Preserve publicly attributed reviewer nicknames in their original language.
- Production credentials/submission scripts are excluded. Records remain PREVIEW/local. This is a full-site design preview; live database integration, payment and formal release are a separate delivery stage.
- Native in-app browser now works. Actual browser verification is mandatory; earlier sandbox blocker is no longer current.

# Latest direction (2026-10-08)
- Overrides previous navy/orange split hero: use selected-apple-direction.png, Apple Store white/light gray/black/blue palette.
- Detailed customization is the primary conversion path. Recommendation inquiry is secondary. Preserve calculators and every selection in handoff; never truncate configuration into notes.

# Production delivery authorization
The user requested a fully launchable delivery and delegated all routine decisions. This release is distinct from the local preview. Preserve canonical original public URLs and existing service calculators. Use existing public Supabase RPCs; never expose secret keys. Keep original source photos archived outside public.

# Direct selection feedback (2026-10-11)
- Required preparation statuses, traveller counts and package adjustments must be directly visible and clickable. Do not hide primary selection controls behind disclosures. Remove redundant entry layers; keep optional explanatory details collapsible. Preserve all saved selections, quote rules and inquiry handoff.

# Complete visual homepage (2026-10-12)
- User chose Apple Store imagery and explicitly authorized all design, routine verification and publication; do not re-ask.
- Keep neutral surfaces and complete image-led service shelves, genuine scenery/hotel/vehicle images and separately identified service concepts.
- HomeGallery sits above the existing direct-selection flows. Keep visible party/preparation controls and full inquiry handoff from the latest release.
- New conceptual ticket/support artwork is not a real ticket, app screenshot, guide portrait or vehicle photograph.

# Screenshot homepage refinement (2026-10-12)
- User selected the provided simple homepage screenshot. Keep its white/gray/black/blue style, three entry cards and mountain photo. Add only hero actions, three representative regular packages and three sourced Cafe review summaries before the footer. Preserve original source links and detailed booking flows.

# Journal release (2026-10-12)
- User selected the third journal concept: warm ivory, fine rules, orange, left mountain/right hero. Apply to child pages and interactions, not just home.
- Navigation: home, selected items, prepared packages with conditional guide prices, tailor-made itineraries with personal quotes, travel information.
- Preserve existing production submission and full selection/quote handoff. Guide prices state party size and per-adult entire-trip basis; adjustments require a new quote.
- User explicitly authorized publication of this complete preview on 2026-10-12.
- Child-page theme is injected by redesign/scripts/apply-journal-theme.mjs after generated legacy/review pages; source styles and UX enhancements remain in redesign/public/assets/journal*.


# Rounded production release (2026-10-13)
- User requests applying approved rounded design and imagery to production on desktop/mobile, with working interactions.
- RoundedLanding is the visible homepage backed by existing calculators, selection ledger and production inquiry handoff.
- Orange #FF8A00, navy #11223D, brown #5B3A1E. Photo edits and service concepts are identified separately.

- User rejected coarse classification icons. Use refined 64-unit SVG pictograms, fine rounded strokes, navy and restrained orange accents.

# Gallery and navigation feedback (2026-10-13)
- Clamp shelf navigation to actual content boundaries and disable unavailable arrows. Gallery must retain the current decoded photo while loading the next; do not wrap past the last photo.
- Gallery now contains 8 distinct scenes including 5 additional photos selected and exported from the user's Apple Photos. Keep captions, thumbnail selection, source disclosure and page count.
- Homepage review shelf needs an explicit all-stories link to the existing full review archive.

# Unified child pages (2026-10-13)
- User requests matching all child pages to the current approved rounded-card homepage. Preserve homepage design, calculators, Tianmen C-only restrictions and inquiry handoff.
- Shared presentation resides in public/assets/rounded-pages.css and rounded-pages.js, injected by apply-journal-theme.mjs with content hashes. Use existing homepage photographs, explicitly labelled concepts, mascot and SVG assets.
- Cover legacy service-illustration-hero as well as module-head; service guide disclosures follow the hero/media strip.
- User expanded scope to interactions and flow: one category selector on combination booking, preserve drafts on return, validate service details before adding to ledger, and provide an explicit contact-form handoff with Kakao copy as an alternative.

# Journey clarity (2026-10-14)
- User wants a clear current section and minimal required content. Journey overview shows compact task rows; open one task at a time. Display a current-location label and return-to-trip entry. Preserve automatic drafts, selections, preparation progress and inquiry handoff.

# Independent travel planner entry (2026-10-14)
- User requested a public, separate Korean China travel planner with browser-local personal itineraries and the Zhangjiajie template.
- Add its entry near the bottom of the homepage; preserve the existing homepage presentation and service/inquiry flows.
- The standalone planner and its entry use the user's selected Edigital reference: black surfaces, neon lime emphasis, bold headings and sculptural travel imagery. This direction does not restyle other homepage sections.
- Planner URL: https://china-trip-planner.nanyingkui.chatgpt.site/ . Explicitly describe browser-local saving, backup/PDF, and the Korean interface on non-Korean homepages.

# Latest approved visual direction (2026-10-14)
- Heavn One (https://heavn-one.webflow.io/) supersedes Edigital for the standalone planner and homepage bottom entry only. Full-bleed scenic hero, large neutral type, generous white/gray surfaces, scroll timeline with clock and light-to-dark phases, accessible disclosures. Preserve existing functional planner and homepage flows.
- Use sourced travel scenery; label Fenghuang as an optional extension and brightness effects as visual time previews, not live weather. Respect reduced motion.

- Entry now uses the same Fenghuang composition for day/night, continuous scroll interpolation, simulated-light disclosure, and the standalone planner has 12 selectable scenic places. Avoid stepwise theme switching.

# Main-domain beginner travel planner (2026-10-14)
- Public canonical tool lives at /travel-planner/ under localtourchina.com. Source is redesign/public/travel-planner; root travel-planner is generated by the normal production build.
- Korean visitor flow: choose4–7days, optional arrival date, party, airport/rail and pace; create recommended modules; click timeline gaps to add and remove with undo; contextual gap recommendations and concrete checklist instructions.
- Keep Heavn same-view daytime/night scenery as one optional disclosure. Avoid duplicate starts and generic repeated feature panels.
- LocalTourChina service links are optional contextual assistance, not automatically booked products. Consultation summary is user-reviewed and manually copied, never automatically sent. Preserve browser-local itineraries and backups.

# Travel Light design system (2026-10-14 latest feedback)
- User extends Heavn-like scenic interaction to the homepage and asks for consistent controls, text and progress graphics across child pages. Preserve saved selections, original prices, real source reviews and production inquiry behavior.
- Reuse Travel Light tokens in redesign/public/assets/travel-design.css and the task design-system/TRAVEL-LIGHT.md. Keep controls 44–46px or larger, inputs16px, useful labels/focus/disabled states.
- Derived orange-cap illustrations must retain fixed outfit AND fixed head-to-body/shoulder proportions across actions. Original logo stays unchanged. Navy collared shirt, beige straight long trousers, white sneakers. Use a single full-body reference; only gestures, expressions and travel props change.
- Scenery is visible by default; 12-place select + previous/next, continuous scroll and manual time. Short-screen controls must remain reachable below image; loading retains current scene.

# Homepage information density (2026-10-16)
- User requests a cleaner homepage with less weather information. Remove the standalone homepage weather panel and modal; keep one concise weather/clothing link in travel information, leading to the existing detailed forecast. Preserve service entry, recommended trips and inquiry behavior across all three languages.

# Shared travel choices and map timeline (2026-10-16)
- Home, recommendation inquiry and personal planner share only date, duration and party via assets/trip-preferences.js. Never copy contacts or reservations into this shared store. Explicit URL choices take precedence. Blank dates and party remain blank.
- Keep existing custom itineraries intact until the traveller explicitly chooses a new recommendation; back up before replacing. Planner changes flow back to the homepage. Seven days is an unpriced custom extension, not a new fixed-price product.
- Success receipts show the reference, service/date/party/contact summary and progress action before optional raw inquiry text. No resubmit-as-edit button for already submitted live inquiries.
- Controls use Travel Light neutral surfaces, forest-green primary actions, light secondary actions, orange status accents, visible focus and minimum46px targets. Keep the fixed mascot outfit/proportions.
- AMap is opt-in per-day and lazy-loaded. map-config.json must have public JS Key, same-origin security proxy, and explicit commercial authorization confirmation before enabling. Never put securityJsCode in public files. Without configuration or on SDK failure, retain functional address lists and external AMap links. Search-derived positions are not verified entrances; never draw an invented navigation route between mountain points.

# Mobile inquiry audit (2026-10-16)
- Keep one progress indicator and one fixed next action in the guided service flow. Saved choices must be visible, editable and removable. Removing the last ticket must remove the empty category and return to the product list.
- Guided checkout submits the website inquiry before the copy-and-chat action so the customer message includes a searchable inquiry reference. Keep optional explanations collapsible, preserve every selection and show invalid fields before advancing.

# Intent-first service requests (2026-10-18)
- Homepage primary service entry has four clear intents: tailor-made trip, vehicle/airport transfer, Korean-speaking guide, tickets. Each goes directly to ?view=request&service=... and collects only service-specific essentials.
- Shared date, party and trip length carry over through existing trip-preferences. Contact and optional name can be reused within this tab session when changing services; never put contact information in URL parameters or the shared preference store.
- Private trip dates may remain undecided. Single services request the actual use date. No automatic paid add-ons. Detailed original catalogues/calculators remain available through a secondary link.
- Submit directly through the existing public inquiry interface. Success means received, not confirmed booking. Do not require copying or resending the application on KakaoTalk. Chat is optional for corrections/support.
- Mobile acceptance must be based on actual browser checks, not inferred from CSS or unit tests.

# Complete homepage scenic explorer (2026-10-18)
- Homepage scenery uses ScenicExplorer, with the existing twelve paired day/night assets. Keep ScenicHero for older non-home uses.
- Show the entire photograph with object-fit:contain. Keep the controls outside the photograph, beside it on wide screens and below it on phones. No dark panel overlay or wide cropped photo strip.
- Visible place selector, previous/next boundaries, continuous time slider, full day-to-night playback and optional scroll control. Enlarge opens a dismissible dialog with its own labelled time slider.
- Keep the previous loaded pair while another place loads; ignore stale completions, preserve the day view on a missing night image, and expose retry/error status.
- Label cave lighting as simulated lighting, not natural day/night. Fenghuang and Furong are optional outside-Zhangjiajie extensions. Preserve the AI/light-simulation disclosure.

# User-authorized release without Chrome QA (2026-10-18)
- User explicitly requested omitting the blocked Chrome/mobile browser checks and publishing the existing scenic explorer and four service request forms together. This overrides the earlier browser-before-release hold for these changes only. Preserve all existing implementations; do not claim mobile visual verification. Run required build/tests/release checks and verify deployed HTML/assets over HTTP.

# Detailed booking and consultation continuity (2026-10-20)
- User rejected short single-service request forms. Homepage and old request URLs must lead to original detailed ticket, guide, vehicle, day-tour, online-support and private-trip pages. Preserve complete calculator choices, pricing rules and saved drafts through consultation submission.
- Six services must be directly visible from home. Day tours also have a visible product section; information/tools follow booking services and genuine reviews. Keep one service navigation on child pages.
- After a successful website submission, prominently ask the guest to copy the inquiry reference, open the KakaoTalk channel and manually paste/send it. Opening the chat does not send a message. Retain the progress link and copy/direct-open fallbacks. Never auto-send messages or put private receipt tokens in the chat URL.
- User explicitly authorized implementing and publishing these integrated changes on 2026-10-20 after initially requesting advice only. This supersedes the four-short-form and optional-chat directions from 2026-10-18.

# Classic package inquiry preview (2026-11-04)
- User requested a local preview only: keep the existing details/review stages, make the package entry explicitly request a quote, and never treat a quote request as booking/payment consent.
- Arrival is the scheduled arrival in Zhangjiajie, in China local time. Before 13:00 uses the early-arrival proposal; later arrivals use next-day sightseeing. Exactly 13:00 remains subject to staff confirmation and provisionally uses next-day sightseeing. Undecided times remain allowed.
- Collect total travellers, visible child count and conditional ages. Derive adult count automatically. Family prices require a quote; do not infer child discounts or bed eligibility from age alone. Four-day late/unknown-arrival scope must not inherit the full early-arrival reference.
- Preserve the confirmed adult reference tiers, preceding-even-tier odd pricing, and included sole-use room for one adult in odd adult parties. Review and handoff must carry the same arrival, party, room, scope, itinerary and pending confirmations. No new pages or production deployment for this preview.

- Release authorization: on 2026-11-04 the user approved publishing this verified package inquiry preview to the existing production website. This supersedes the local-only hold for these changes.

- Latest release steering: KakaoTalk Channel is the first consultation entry. The homepage and recommended package primary actions open the existing channel directly. Optional copying must not block the channel; keep the website quote form as a secondary route with the verified arrival/children/review logic. Direct chat creates no website inquiry reference until an actual website submission.

# Site-wide visual consistency (2026-11-04)
- User delegated the complete visual direction and routine design/QA choices: unify the existing website, handbook and traveler app; deliver a local preview before a separate rollout. Do not ask the owner to decide each visual detail.
- Canonical presentation lives in assets/visual-system.css and visual-system.js. Mountain photography, forest-green task controls and yellow Kakao contact actions retain their roles. Keep typography, spacing, surfaces, focus, pressed/disabled states, disclosures and dialogs consistent. No perpetual glow, gratuitous animations or extra steps.
- Preserve all prices, product/inquiry fields, account boundaries and route-arrival behavior. Header/interaction improvements must not send messages or submit real customer data. Local-only preview guards stay in Vite's serve-only plugin and must never enter production assets.
- sync-legacy must not overwrite the new canonical visual files from previously generated root assets. Every public document loads one shared presentation; app offline caching stays a static allowlist and the visual assets participate in its version hash.

# Route clarity feedback (2026-11-16)
- Show each route's actual sightseeing and travel differences on product cards and detail introductions.
- Daily itineraries must be concise and scannable while retaining sights, transport, reference times and relevant constraints.
- List included and excluded costs individually. Put timing changes, entry conditions, walking limits and extra-charge explanations next to the affected day or fee.

# Travel notebook release (2026-11-17)
- User approved publishing the completed Korean, Chinese and English notebook experience. This overrides older preview-only and Apple-style directions for this release.
- Shared source: redesign/notebook. Preserve the accepted real-photo, handwriting and colored-pencil illustration style throughout homepage, selection, all three itineraries and inquiry. Use only the complete transparent no-outline orange-hat master; do not crop it or mix avatar variants.
- Guest faces stay masked in thumbnails and lightboxes; only the two explicitly confirmed operator faces are exceptions. Keep source provenance; generated scenery cannot stand in for real travel photos.
- 34 uses the original dated-hotel quote API; missing rates must stay pending. experience45 is distinct from old 45. 56 uses the current catalog scenario prices. Keep original calculators and My selections intact.
- Korean contact is Kakao, Chinese WeChat, English WhatsApp, using the existing consultation safety notice. Never automatically send or create orders. Korean-speaking guide service does not change language when the page language changes.
- Build via scripts/build-notebook.mjs in the normal release pipeline; maintain all three translations, manifest allowlist and full-flow mobile checks before publication.

# Photo actions and content variety (2026-11-17)
- Distinct-looking actions need distinct, clearly labelled outcomes. Route-card photos open the route's photo stories; the itinerary action opens that route's complete itinerary and included costs. Do not make both silently navigate to the same destination.
- Each route needs its own verified photo selection and concrete guest experience/preparation copy. Do not fill different routes with repeated photos or generic replacement text. Illustrations may explain a service; generated imagery must not be presented as real scenery or customer evidence.
- Before release, click photo, itinerary and consultation actions for all three routes in ko/zh/en. Verify the visible result and selected route, dialog close/return, gallery boundaries and mobile text layout. A successful HTTP response alone is not interaction acceptance.

# Real examples and service media (2026-11-17)
- Food galleries must use varied, source-labelled photos. Route food sets must not share the same photo. Food features are inspiration, not a promise of fixed restaurants or every pictured dish.
- Hotel photography must identify its partner brand and remain optional: exact branch, room, bedding, breakfast, availability and price difference are confirmed in the quote. Never map a city-hotel image to an unverified Wulingyuan branch. Hotel preferences must survive into consultation.
- Historical guest cases must remain distinct from current product itineraries. Keep dates/source links and note material customisations. Never stitch separate guests into an invented trip.
- Vehicles and guides need relevant real photos and concrete meeting, luggage, routing and service-boundary explanations. No generic snack collage as service evidence.

# Care name and service clarity (2026-11-29)
- The owner explicitly requires visible Mounjaro / 마운자로 / 穆峰达 name and communication-support information on the existing Care homepage. Preserve a first-screen explanation link and a readable bilingual scope section; do not silently reduce this to generic medical accompaniment.
- Keep the factual name/source and actual translation, appointment communication, pharmacy contact and personal collection roles clear. Physician prescribing and pharmacist review remain distinct. This does not authorize drug-sale advertising, a price catalogue, dosing instructions, guaranteed prescriptions or collection of medical/identity data in the initial public form.
- Preserve the existing consent, intake, success-receipt, authentication and private-data boundaries. A service explanation or FAQ is not an automatic legal exemption.

# Care direct Kakao contact (2026-11-29)
- The owner now explicitly requests reusing the existing LocalTourChina Kakao Channel, https://pf.kakao.com/_hvrmn/chat, on Care. This supersedes the earlier preference for a separate Care-only channel. Keep the actual channel name visible and direct Kakao contact as the primary action; preserve the website inquiry form as a secondary route.
- Use plain links without analytics or third-party SDKs. Opening a chat does not send a message or create a website inquiry. The customer sends their message themselves; never pass contact, medical information, receipt tokens or references in the external URL.
- Confirmed website receipts keep their real inquiry reference and email follow-up. Provide explicit copy-reference and open-chat actions in both the dialog and persistent receipt, with manual-copy fallback. Do not claim automatic Kakao forwarding or owner push notifications from the form.

# Care complete-request handoff and staff quotes (2026-11-29)
- Latest owner direction: guests choose support, city/date/adult count, then copy the full request and open the existing Kakao Channel, matching tourism selections. The primary draft stays in page memory, requires no name/email/login and creates no receipt or database row. Keep the existing real email intake as a collapsed, optional fallback with its original consent and receipt logic.
- Include an explicit Mounjaro communication-support checkbox. Only when selected, show each adult's requested pen packaging (10/20/30/40 mg total; four fixed labelled doses of 2.5/5/7.5/10 mg) and requested 1–3 pens, with undecided and not-needed options. These are request fields, not recommended doses, pooled person quotas, customs permission or guaranteed prescriptions.
- Keep the verified customer total reference tiers in the existing authenticated admin quote panel, calculated separately for each person. Never expose supplier costs, margins, customer records or internal audits. Public pages explain obtaining a complete quote; do not turn branded prescription-drug specifications and prices into a public advertising catalogue.
- Copy success means clipboard success only. Customers manually paste/send in Kakao; no SDK, automatic message, analytics, sensitive URL parameters or background draft persistence. Failed clipboard copy keeps the full text selectable and leaves direct contact available.
