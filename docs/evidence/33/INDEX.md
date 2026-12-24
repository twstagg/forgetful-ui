# Evidence for ScottRBK/forgetful-ui#33

Synthetic stub data only (loopback dev server, dead proxy default, every API request intercepted, in-frame banner). Captured at the layer head named per frame; before-frames at the parent head. DOM assertions are independent of the pictures.

## compact-count.png
- Demonstrates: After: single compact request
- Pass condition: as captioned; DOM assertions: oneGraphRequest=PASS count=1 bytes=694
- md5: `74c99a3fc6a6c1a94ab352dd4a654b48`
- Observed: Harness chip: graph requests=1 transferBytes=694 for the small fixture corpus via one compact request.

## inview-rows.png
- Demonstrates: In-view panel after row removal
- Pass condition: as captioned; DOM assertions: budgetRowAbsent=PASS; hiddenTypesRowAbsent=PASS; hiddenGroupsRowAbsent=PASS; connectionRowPresent=PASS
- md5: `c6e45ee44ded650570e04e7461e5b53c`
- Observed: In-this-view panel foot shows only "Connection Connected" — Node budget / Hidden node types / Hidden connection groups rows absent.

## paginated-count.png
- Demonstrates: Before: paginated request count (parent head)
- Pass condition: as captioned; DOM assertions: manyGraphRequests=PASS count=18 bytes=334182
- md5: `a3d9f929170bc38108325d6b3d9ade74`
- Observed: Harness chip (bottom-left): graph requests=18 transferBytes=334182 for the 1,800-node corpus via the paginated walk.

## sampled-view.png
- Demonstrates: Sampled honesty
- Pass condition: as captioned; DOM assertions: sampledReported=PASS
- md5: `33d9389bcdf7b9ffb118651d8a376ae3`
- Observed: Status reads "sample: 2 of 3 nodes · not complete — sampled view … use Load more below to widen the cap" with a Load more control; canvas looks empty at this instant (nodes seeded at frame edge).

## widened-complete.png
- Demonstrates: Widened to complete
- Pass condition: as captioned; DOM assertions: sampledWordingGone=PASS
- md5: `e1317649eeea91663cc3235653428f77`
- Observed: After Load more + Raise node budget to 5,000: budget box shows 5000 and status reads "complete" with sampled wording gone.
