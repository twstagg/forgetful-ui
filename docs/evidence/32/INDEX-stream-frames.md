# B2 evidence for ScottRBK/forgetful-ui#32

Synthetic stub data only (loopback dev server, dead proxy default, every
API request intercepted, in-frame banner, 2x DSF). Before-frames at the
pre-B2 04b head (a99a54f9), after-frames at the B2 04b head (ce40063).
Every frame was opened and read by the capturing agent; DOM assertions
were recorded per frame in the capture log (all PASS on final runs).

## One — stream control separated from connection state

- b2-one-before-badge-click-opens-panel.png — md5 7dc036e7b96d086b0b01f1ac55288f87
  Before: clicking Connected opened the Activity Stream panel.
  DOM: panel present, badge aria-expanded=true after click.
- b2-one-after-badge-pauses-not-panel.png — md5 07d88665f40e5c13b1e1aa3cab026f11
  After: badge reads Paused, panel stays closed; separate Activity
  stream button sits above In this view.
  DOM: panel absent, badge aria-label contains Paused.
- b2-one-after-stream-button-opens-panel.png — md5 85f308a7427629cdba5b98c5eec95130
  After: the Activity stream button (aria-pressed) opens the panel;
  badge independently shows Paused.
  DOM: panel present, button aria-pressed=true.

## Two — readouts on controls, status line deleted

- b2-two-before-workspace-status-line.png — md5 1d87e521d4822b4e13045a7bdc9a800e
  Before: one-line Workspace status with per-type ratios and the
  writes-available sentence.
  DOM: both texts present.
- b2-two-after-readouts-on-controls.png — md5 c2268bce86a88d5342792336f14c1e85
  After: no Workspace status line; budget shows "2 nodes", edges show
  "· 0 edges" beside Cross-page, node-type options carry "· 1" counts,
  scoping explanation sits above Node types. Canvas looks empty at
  this instant (stub nodes seeded off-frame); list/controls carry data.
  DOM: status/writes texts absent, scoping text present, budget total present.

## Three — plan/task selection without focus

- b2-three-before-plan-click-focuses.png — md5 c4c5d5dfa52820e266bb1c40124b72ae
  Before: clicking a plan row wrote node=plan_55 and re-anchored to
  "Graph around plan #55" (stub subgraph lacks the plan node, so the
  focused view errors — stub artifact).
  DOM: focus param written.
- b2-three-after-plan-click-selects-only.png — md5 a2bb87811cbde0f0f69f24061d18714c
  After: plan detail opens in place (Focus neighbourhood button
  visible, back icon left of Refresh in the strip), camera/address
  unchanged (budget reads 3 nodes, overview strip intact).
  DOM: no node param, detail shown, Focus button present.
- b2-three-after-explicit-focus-button.png — md5 33e9a97bda92b6afc79f3694d9ef3163
  After clicking Focus neighbourhood: focused neighbourhood header
  appears (stub subgraph error overlay shown).
  DOM: node=plan_55 written by the explicit control only.

## Four — phone widths paint the graph first

- b2-four-before-phone-sheet-covers.png — md5 fc1ea30df8605403bc55bef7582a1349
  Before (seeded persisted-open layout at 390px): in-view sheet covers
  the whole viewport on first paint.
  DOM: status sheet width >= 370.
- b2-four-after-phone-graph-first.png — md5 cff73c7c8f279ed3b28b7a0df2801ead
  After: canvas first with budget strip visible, no sheet.
  DOM: no full-width sheet.
- b2-four-after-phone-sheet-on-demand.png — md5 243f3eda4164fc6303c630eba7f2f92b
  After tapping In this view: sheet opens on demand (strip hidden
  beneath it, by design at phone widths).
  DOM: sheet width >= 370 after tap.
