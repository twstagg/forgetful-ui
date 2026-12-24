# B3/B4 evidence for #32

Synthetic stub data only (loopback dev server, dead proxy default, every
API request intercepted, in-frame banner, 2x device scale). Before frames
at the pre-B3 04b head, after frames at the B3/B4 04b head (61ba6c8),
except b4-before at the pre-stage 04b head. Every frame was opened by the
capturing agent; DOM assertions were recorded per frame in the capture
logs (all PASS on final runs; the one exact-string camera check is
reported with its values in the session report).

- b3-before-rail-and-topbar.png — pin and collapse both sideways chevrons; strip starts at BUDGET with no title; Connection row in panel.
- b3-before-phone-nav-bottom.png — 390px, rail pinned right: navigation bar at the BOTTOM of the viewport (defect).
- b3-after-rail-and-topbar.png — panel-glyph pin icon distinct from collapse chevron; Graph overview title first; aligned grid rows with fixed count column; no Connection row.
- b3-after-width-1920.png / 1440 / 1280 — single-row strip in defined order at each width (1280: right icons sit beside the open in-view sheet edge).
- b3-after-width-1024.png — strip wraps; Cross-page label partially covered by the open in-view sheet (sheet on top by design; box-overlap assertions pass).
- b3-after-width-768.png — two-row strip, nothing clipped or overlapping.
- b3-after-width-390.png — graph first at phone width, two-row strip, no sheet covering.
- b3-after-phone-nav-top-rightpin.png — navigation at the TOP edge at 390px with rail pinned right (defect fixed).
- b3-after-phone-nav-640.png — 640px: top navigation bar, mirrored in-view sheet at left.
- b3-after-phone-nav-768.png — 768px: vertical left rail (md breakpoint reached).
- b3-after-phone-nav-top-leftpin.png — 390px left-pinned navigation at top (unchanged correct case).
- b4-before-board-in-column-1440.png — task board inside the 40%-capped column at 1440px: only the To do column fits, Doing is a sliver.
- b4-after-staged-1440.png — staged board across the canvas: all five columns legible, PLAN STAGE header with Board/Dependencies toggle, Esc hint, Exit stage button.
- b4-after-staged-1920.png — staged at 1920, columns roomy.
- b4-after-card-selected-staged.png — card selected while staged: task detail in the left column (Focus neighbourhood visible), staged board remains centre with the card highlighted.
- b4-after-deps-staged.png — dependency graph staged (deep-linked planView=deps): DAG legible across canvas, Exit stage visible.
- b4-after-restored-graph.png — after Escape + Exit stage: graph restored (camera values in session report; exact-string equality held in Playwright, 1e-13 float drift in the capture script).
