# Evidence for ScottRBK/forgetful-ui#30

Synthetic stub data only (loopback dev server, dead proxy default, every API request intercepted, in-frame banner). Captured at the layer head named per frame; before-frames at the parent head. DOM assertions are independent of the pictures.

## standalone-code.png
- Demonstrates: Standalone screen
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `aab13f50a310ed339240a720d7ae26ac`
- Observed: One CODE ARTIFACTS heading after stub shape fix (first capture showed the client correctly rejecting malformed pagination metadata).

## standalone-documents.png
- Demonstrates: Standalone screen
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `5cc812c80c7fd44f017502bdca29f9d9`
- Observed: One DOCUMENTS heading; note "Project options unavailable" stub artifact is visible (stub pagination mismatch, not product rendering of the list).

## standalone-entities.png
- Demonstrates: Standalone screen
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `200e3c66c34a66ecf5b7ec8ec7e3126a`
- Observed: One ENTITIES heading, shared list treatment.

## standalone-files.png
- Demonstrates: Standalone screen
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `fbede1027ee551d7c6a4ede7f1e81e56`
- Observed: One FILES heading; project-options Retry stub artifact visible, list itself renders.

## standalone-memories.png
- Demonstrates: Standalone screen, single heading treatment
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `5b223e4a0bd7cd338dc395373ff6b161`
- Observed: Standalone memories page: filters and table directly under the page heading (no separate list-title heading exists on this screen), detail pane beside it.

## standalone-plans.png
- Demonstrates: Standalone screen
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `952323fad7c60882d2c5896b0214f7da`
- Observed: Standalone plans list under one PLANS heading (full-width list, no detail pane until a plan is chosen).

## standalone-projects.png
- Demonstrates: Standalone screen
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `d8ff86315c7fa2bef7aaae853964c62b`
- Observed: One PROJECTS list heading with total, filters and row in the shared ResourceLayout treatment.

## standalone-sessions.png
- Demonstrates: Standalone screen
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `3bcc27ec8ebf768e547ba3048bf1b390`
- Observed: One SESSIONS heading with the session row rendering (first capture caught a malformed stub row, since fixed in the stub).

## standalone-skills.png
- Demonstrates: Standalone screen
- Pass condition: as captioned; DOM assertions: singleListHeading=PASS
- md5: `6e5f5afd8bc4b868c22bb312f9003a18`
- Observed: One SKILLS heading, shared list treatment.

## timeline-after.png
- Demonstrates: After: title + collection summary (this head)
- Pass condition: as captioned; DOM assertions: collectionSummaryShown=PASS; placeholderGone=PASS; headingCountOne=PASS
- md5: `cb991f61343a139d7308c52058b9fee1`
- Observed: Title now ACTIVITY STREAM; same event reads "queried project list, 87 results", real record event unchanged below it.

## timeline-before.png
- Demonstrates: Before: title + placeholder id (parent head)
- Pass condition: as captioned; DOM assertions: placeholderIdShown=PASS; oldTitleShown=PASS
- md5: `6e6f6b417c03b2b4e341d4f9524e749d`
- Observed: Standalone timeline titled ACTIVITY HISTORY; the queried event reads "queried project #0" (placeholder id).
