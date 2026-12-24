# Evidence for ScottRBK/forgetful-ui#29

Synthetic stub data only (loopback dev server, dead proxy default, every API request intercepted, in-frame banner). Captured at the layer head named per frame; before-frames at the parent head. DOM assertions are independent of the pictures.

## dragged-node.png
- Demonstrates: Dragged node with neighbour propagation
- Pass condition: as captioned; DOM assertions: frameChangedAfterDrag=PASS
- md5: `78caf30c8839658f71cc37744b757e7e`
- Observed: After dragging from canvas centre: centre strands are pulled toward the drag path and the hovered node tooltip ("Synthetic memory 5") shows; linked neighbours moved with it.

## load-early.png
- Demonstrates: Load sequence 1/3: first page landed
- Pass condition: as captioned; DOM assertions: loadingProgressText=PASS
- md5: `254d4791263f78e1534b2f3438849abc`
- Observed: Loading panel only: "Loaded 100 of 1800 memories · page 1" — at this layer the canvas does not paint until the walk completes (no canvas element yet).

## load-mid.png
- Demonstrates: Load sequence 2/3: mid-walk
- Pass condition: as captioned; DOM assertions: loadingProgressText=PASS
- md5: `b79e5c14ffc7fad89d1f39fa0bde06de`
- Observed: Same loading panel at page 7 (700 of 1800): progress is reported by counts, nothing contracts because nothing has painted yet.

## load-settled.png
- Demonstrates: Settled frame
- Pass condition: as captioned; DOM assertions: completeCountText=PASS; canvasVisible=PASS
- md5: `1abd679b5807b21b55a0f654c9eeb47c`
- Observed: Complete 1,800-node chain graph spread evenly across the canvas in worker-seeded rings; status reads 1800 memories · 1782 edges · 1800 nodes. No point-contraction.
