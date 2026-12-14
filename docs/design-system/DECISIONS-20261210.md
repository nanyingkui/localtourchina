# 2026-12-10 design decision record

The owner requested a durable homepage language based on the supplied Wanderlog iOS Sep 2025 screenshots, initially asking about logo orange and light blue while delegating palette judgment. The first local interpretation used pure logo orange, navy text and pale-blue selection states.

The owner then clarified the intended visual balance: Wanderlog's orange-like coral with gray and white, including its buttons and typography. This is new preference evidence and supersedes the intermediate palette. Version 1.1.0 adopts coral primary actions, charcoal text and gray-white surfaces; the original logo is unchanged. No previous intermediate palette is an approved fallback.

Reference evidence: 396 supplied static screenshots inspected as numbered contact sheets; 48 key original screens independently enlarged. Screens041/335 contain coral pixels #f75a41; screens213/335 show white, #f3f5f7 gray and #212528 text. These are rendered pixels, not recovered source tokens. No reference recording was supplied; exact website motion values are project design proposals.

The large homepage CTA uses coral with19px/700 white text (large-text contrast ≥3:1); compact controls use a darker coral variant with ordinary-text contrast ≥4.5:1. This preserves the reference's color character with explicit readability rules.

The user explicitly asked to fix the language in future rules. DESIGN.md, both applicable repository AGENTS.md files, the workspace DESIGN.md pointer, tokens.json and a versioned contract now carry it. Historical visual rules are archived or marked superseded. Protected business and privacy rules remain effective. No production publication was requested or performed in this design pass.

Final color audit: the owner noticed a beige tint near the bottom. Computed styles confirmed a legacy warm-white consultation action bar (rgba(247,246,242,.96)), green-gray consultation footer and several green/blue auxiliary panels. The current homepage footer already computed to #f3f5f7. The fix explicitly overrides these remaining legacy surfaces and includes bottom-of-page computed-color checks. Cream, warm gray and green-gray page surfaces are prohibited; the existing 1.1.0 neutral tokens remain unchanged.
