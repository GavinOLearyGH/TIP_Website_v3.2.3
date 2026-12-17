# The Irish Par — V4.3 preview / Design System 1.1.0
**Release:** V4.2.1 foundation → V4.3 preview, 17 December 2026. Heritage marketing. Preview only, not production approval.
**Baseline:** [45f16d020fa2c36ce8cc065990fe3eac091b2fb2](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/commit/45f16d020fa2c36ce8cc065990fe3eac091b2fb2). **Preview:** https://gavinolearygh.github.io/TIP_Website_v3.2.3/v4-preview/
**Reviewer:** ChatGPT, source and Chromium browser assessment. Product/design approval: Gavin O’Leary, scoped preview approval in conversation, 17 Dec 2026. Production not approved.
**Governing:** 2027 Strategic Product Plan; master Brand & Product Design System, Visual Brand Guide, Technical Design Reference and Compliance Checklist, version 1.1.0.
**Scope:** homepage, Games, Studio, TIPOS, static CSS/JS, favicon and browser metadata, preview QA. No product repositories, root production content, cPanel, accounts, backend, event/game state or integrations modified. Legacy hrefs and fragment IDs preserved. Existing heritage marketing header exception from 64px product header.

## Product register / five-card comparison
| Name | Descriptor | Availability | CTA | Image |
|---|---|---|---|---|
| TIPDaily | Daily Challenge | Live | Play Now | Actual virtual Springhaven gameplay (existing) |
| TIPWars | Golf Strategy Simulation | Playable Preview | Play TIPWars | Actual V1.1 home screenshot, 390 × 844, 17 Dec 2026 |
| TIPCoach | Tell · Ask · Explore | Product Preview | Explore TIPCoach | Actual V1.1 home screenshot, 390 × 844, 17 Dec 2026 |
| TIP7 | Stretch & Strength | Product Preview | Explore TIP7 | Actual V1.1 home screenshot, 390 × 844, 17 Dec 2026 |
| TIP9 | Swing & Skill | Product Preview | Explore TIP9 | Actual V1.1 home screenshot, 390 × 844, 17 Dec 2026 |

All cards use the same Heritage surface, 16px radius, 13px status indicator + explicit text, 28px title (26px mobile), 14px descriptor, 16px description, consistent image height per viewport and 48px CTA; TIPDaily retains filled primary treatment; previews use outline. Content review for TIP7/TIP9 stays separately marked pending, with no claim of professional approval.

## Results and assessment
PASS = verified at stated scope. NOT TESTED = requires evidence; never interpreted as pass. N/A = not part of this marketing-only release. Source verification: all 10 card occurrences correct, all 101 anchor hrefs unchanged, original anchor IDs unchanged, all four pages one H1, preview noindex + production canonical identity, old product display spellings removed. All five launch destinations returned HTTP 200 during the Chromium run ([run 50166063142](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/actions/runs/50166063142)); four current V1.1 product entry screens rendered with canonical header and descriptors. Current entry reachability verified; gameplay and professional content are not re-certified. Products remain at existing availability levels. Original crest source hash matches pinned reference. Initial Chromium run 28/32; short desktop navigation target corrected. Final verified browser build: [33bdaf9695d49a3c8a7a2ba4d33d6608ebf8eca1](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/commit/33bdaf9695d49a3c8a7a2ba4d33d6608ebf8eca1), [Chromium workflow 50166615765](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/actions/runs/50166615765) **32/32 PASS**; [Pages deployment 50166612643](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/actions/runs/50166612643) **SUCCESS**. Source and browser results recorded below. No production deployment.

| ID | Result | Evidence / exception |
|---|---|---|
| A1 | PASS (source) | Product register; 10 card occurrences, titles, descriptions and metadata. |
| A2 | PASS (source) | Pinned original crest, preserved proportions/light field; marketing header exception. |
| A3 | PASS (source) | Semantic Heritage tokens, no new marks. |
| A4 | PASS (scoped) | 16px body, 14px secondary, 13px labels, Georgia/Inter-system; desktop/mobile first viewport captures inspected. Full text zoom/assistive audit remains open. |
| A5 | PASS (scoped) | Shared card/button/pill rules; all card counts, label geometry and main touch targets verified at eight sizes. Individual card captures in evidence ZIP; detailed visual review by owner pending. |
| A6 | PASS (scope) | Actual current V1.1 captures reviewed visually, obtained read-only from four public product entry pages on 17 Dec 2026; Daily gameplay and Studio illustration retained. Rights/credit subject to owner review. |
| A7 | PASS (source) | Concise grounded copy; content-review status separate. |
| A8 | PASS (source) | 101 hrefs preserved; meaningful pillar navigation and no forced adoption. |
| B1 | PASS | 32/32 Chromium page/viewport combinations; see matrix below. |
| B2 | PASS (scoped) | Root scrollWidth equals clientWidth in all 32 cases; screenshots generated, first viewport visually inspected. Physical device safe areas/virtual keyboard and full-page manual overlap inspection still outstanding. |
| B3 | PASS (scoped) | 48px minimum for visible main buttons, menu, header links and brand; all 32 measured combinations pass. Physical touch/gesture review pending. |
| B4 | PASS (scoped) | Primary actions visible in desktop and 390×844 captures; no horizontal overflow at short and landscape sizes. Full manual scrolling review recommended. |
| B5 | NOT TESTED | Calculated Heritage pairs: white/green 5.72:1, white/deep 12.15:1, sage/paper 5.98:1, preview status 5.97:1, live status 5.17:1, control border 3.77:1. Full rendered contrast audit pending. |
| B6 | PASS (scoped) | Mobile disclosure opened, Escape closed it and returned focus at all 28 narrow-route sizes; desktop nav visible. Full keyboard and AT audit pending. |
| B7 | NOT TESTED | 200% zoom and real reflow/manual verification needed. |
| B8 | PASS (source) | Explicit status text, not colour alone. |
| B9 | N/A | Static marketing content; no dynamic application states or new forms. |
| B10 | NOT TESTED | Alt attributes and reduced-motion CSS present; screen-reader review pending. |
| B11 | NOT TESTED | Font/image load and physical network/device performance pending. |
| B12 | N/A | No forms or submissions; preserved mailto links. |
| C1 | N/A | No TIPDaily engine edits; live app link only. |
| C2 | N/A | No scoring/event/admin changes; all original links preserved. |
| C3 | N/A | No TIPWars gameplay edits. |
| C4 | PASS (source) | Existing TGN link retained; no new score, sponsor or verification claims. |
| C5 | N/A | No achievements implementation. |
| C6 | PASS (source) | Studio service scope, enquiry links and existing illustrative asset retained; no new claims. |
| C7 | N/A | No session logic changes; professional review pending remains explicit. |
| C8 | N/A | No practice logic changes; professional review pending remains explicit. |
| C9 | PASS (source) | TIPCoach scope described as curated guidance and personal Journal; no endorsement. |
| C10 | PASS (source) | No new data, payment, account, permissions or readiness promotion. |
| D1 | PASS (scoped) | Baseline 45f16d0; source marketing header 79px/69px, final browser measured 79px desktop and 69px at seven narrow sizes, current captures and verified commit recorded. Matched baseline visual captures remain outstanding. |
| D2 | PASS (preview scope) | 32/32 automated tests, all internal routes/fragments and product HTTP links verified, key contrast pairs measured. Manual and formal accessibility checks remain a production gate. |
| D3 | PASS (scope) | User approved Pages testing; no production/cPanel; rollback to baseline or revert preview commit. |
| D4 | PASS (Pages deployment) | Pages workflow for verified code commit succeeded (50166612643). Production live deployment not authorized. |
| E1 | N/A | Marketing header exemption; desktop 79px and mobile 69px source geometry retained as minimum. |
| E2 | PASS (scoped) | 16px mobile gutters; 48px main visible targets verified at every designated size; 200% zoom pending. |
| E3 | PASS (source) | Master crest unchanged; correct canonical name/descriptor; Heritage. |
| E4 | NOT TESTED | Exact pinned ICO/PNG/Apple files vendored, binary headers confirm 16/32/48, 32/48, 180; HTTP/MIME and installed display pending. |
| E5 | PASS (source) | Canonical descriptions, titles, theme and absolute sharing image; asset HTTP read pending. |
| E6 | N/A | No new website PWA; no app cache/install edits. |
| E7 | N/A | Marketing navigation already serves discovery, no app grid required. |
| E8 | PASS (scoped) | Menu opened and closed via Escape with focus return in all 28 small/medium cases; desktop menu visible. Full screen reader/keyboard review pending. |
| E9 | N/A | No active session/game or storage changes. |
| E10 | PASS (source) | Existing availability unchanged; explicit three label meanings; content review separate. |
| E11 | PASS (scoped) | Final QA artifact and successful Pages run for 33bdaf9; all 32 no local network/console errors and all inline images decoded. Baseline matched before captures not available; rollback documented. |

## Responsive verification
Open [interactive eight-viewport QA harness](https://gavinolearygh.github.io/TIP_Website_v3.2.3/v4-preview/qa/). It embeds the actual four preview pages and measures viewport, horizontal overflow, visible primary target size, header height and card count in your browser. The final browser matrix **32/32 PASS**:

| Viewport | Home | Games | Studio | TIPOS | Header |
|---|---|---|---|---|---|
| 320 × 568 | PASS | PASS | PASS | PASS | 69px |
| 375 × 667 | PASS | PASS | PASS | PASS | 69px |
| 390 × 844 | PASS | PASS | PASS | PASS | 69px |
| 430 × 932 | PASS | PASS | PASS | PASS | 69px |
| 768 × 1024 | PASS | PASS | PASS | PASS | 69px |
| 1363 × 936 | PASS | PASS | PASS | PASS | 79px |
| 390 × 600 | PASS | PASS | PASS | PASS | 69px |
| 667 × 375 | PASS | PASS | PASS | PASS | 69px |

Each case validated no horizontal overflow, decoded images/alt, metadata, correct card counts and labels/links, target dimensions, internal anchors, availability geometry, responsive nav, and no console/local request errors. Public link audit: 18 internal route/fragment URLs passed, 5 product launches HTTP 200, 7 supporting external links HTTP 200 (Daily Challenge fragments returned underlying page HTTP 200, their dynamic targets were not independently exercised), 3 mailto addresses preserved but no email sent. Social-sharing downstream rendering and external authentication/delivery remain manual checks.

**Evidence:** [Desktop first viewport](evidence/home-1363x936.jpg) · [Mobile first viewport](evidence/home-390x844.jpg) (visible keyboard focus following Escape test) · [Full-page desktop/mobile PNGs, five card PNGs, reference product images and results.json](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/actions/runs/50166615765/artifacts/17168836651) (GitHub artifact, 30-day retention).
A reproducible Playwright script is included: serve repository root on 127.0.0.1:8765; install playwright into v4-preview/qa and its Chromium browser, then run node v4-preview/qa/check.mjs from repository root. It records 32 route/viewport combinations, captures homepage and five cards, and performs read-only entry-page reachability checks. Do not edit product repos. Results must be recorded from an actual run.

## Original crest provenance
Pinned TIPCoach identity reference, commit 587f2550afe3dc3eea30d06462a52290d7c76aee, coach-phase2a/identity. Git blob hashes:
- master-crest.png: 16330eb076c009bd8d59979ade466d4aa2e9eb8c (same as website original assets/tip-logo.png)
- favicon.ico: 5d9f0bd73ba6a01e0375cfd089ec25d213feed39
- favicon-32.png: cdb55367d2d600581343cf6aa5a1f8c8c7e7bda9
- favicon-48.png: 34a12c6f11478670af6e86dba87d21feeefc3efb
- apple-touch-icon.png: 6abd33bb44a44e43364d1f804326e5e7310675f1

Social sharing uses the unchanged crest square (summary card), absolute preview URL and canonical production URL. Future approved production packaging must switch social image URL to the production asset and remove preview-only robots restriction. No change to production SEO or deployment structure now.

## Exceptions / gate
- Current V1.1 product captures obtained, viewed and used; actual desktop/mobile and individual card captures generated in final QA run. Independent physical-device and accessibility review required.
- Marketing header remains distinct, with original full crest in a white light field on the hero (no recolouring). Source min row 78px + divider at desktop and 68px + divider mobile.
- Physical devices, matched baseline screenshots, 200% text zoom, assistive technology, full AA assessment, actual mail/Instagram delivery, social share preview, favicon display/MIME and independent product gameplay not tested; no live release until applicable checks completed and reviewed.
- Rollback: revert only V4.3 preview changes to parent commit. Cache-busted CSS/JS at v=4.3.1. No production deployment or cPanel package.

**Decision:** Ready for owner review on GitHub Pages, 32/32 automated preview checks passed; conditional, not production-ready. Approver of outstanding exceptions: Gavin O’Leary to review and resolve before production.
