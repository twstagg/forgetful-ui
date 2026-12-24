# Evidence for ScottRBK/forgetful-ui#32

Synthetic stub data only (loopback dev server, dead proxy default, every API request intercepted, in-frame banner). Captured at the layer head named per frame; before-frames at the parent head. DOM assertions are independent of the pictures.

## browser-open.png
- Demonstrates: Hosted browser open with filter
- Pass condition: as captioned; DOM assertions: dockVisible=PASS; searchCarriesQ=PASS value="alpha"
- md5: `0d446644f2e37ee09323a9b2b561a5f3`
- Observed: Hosted MEMORIES browser in the left column with search showing "alpha"; canvas still on "Loading graph library…" at capture instant.

## detail-closed-restored.png
- Demonstrates: Exclusive surface: close restores browser+filter
- Pass condition: as captioned; DOM assertions: browserRestored=PASS; filterRestored=PASS value=true
- md5: `8dfd12d488b320b3851e9f11c2ca7f4c`
- Observed: Closing detail restores the memories browser with the same "alpha" search text and rows intact.

## phone-width.png
- Demonstrates: Phone width, left closed by default
- Pass condition: as captioned; DOM assertions: leftClosedByDefault=PASS {"dockPresent":false,"dockVisible":false}
- md5: `0cb6021166c75492907ee1315faa976a`
- Observed: At 390px with the left column closed by default (asserted); the persisted-open In-this-view sheet covers the screen in this capture sequence.

## rail-right.png
- Demonstrates: Rail pinned to right edge
- Pass condition: as captioned; DOM assertions: railOnRightEdge=PASS x=1208
- md5: `e521e6aa84fe88234efa558790b53141`
- Observed: Rail pinned right: whole layout mirrored — status far left, canvas centre, rail far right with write-mode card at bottom right.

## record-selected-detail.png
- Demonstrates: Exclusive surface: detail replaces browser
- Pass condition: as captioned; DOM assertions: detailSurfaceOpen=PASS
- md5: `f8e666bcd853114c804926e3072091de`
- Observed: Selecting the row swaps the left column to NODE DETAIL (browser unmounted behind it); node centred on canvas with selection ring.

## standalone-before.png
- Demonstrates: Before: standalone page at parent head
- Pass condition: as captioned; DOM assertions: standaloneDetailPage=PASS; noGraphCanvasColumns=PASS
- md5: `80ac098337f87d01f4a2e634dee5569f`
- Observed: Parent head: standalone Memories page with list and detail panes side by side and an "Open graph" button — the record lives outside the graph.

## stream-controls.png
- Demonstrates: Stream panel + connection control paused
- Pass condition: as captioned; DOM assertions: badgeShowsPaused=PASS; streamPanelTitled=PASS
- md5: `64326b1af8b76a97b743cc3fa11e7b94`
- Observed: Activity Stream panel open; connection badge bottom-right reads "Paused" after clicking it (SSE mocked open).
