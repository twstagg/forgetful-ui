# Evidence for ScottRBK/forgetful-ui#31

No visual applies by design: this request is a moved-only extraction, proven structurally rather than pictorially.

Proof (tree assertions, no frames):
- `git diff --stat 76d5bf2 ad1b8ba` = 8 files: `MemoriesScreen.tsx` and `PlansScreen.tsx` shrink; new `memories/{detail,list}.tsx` and `plans/{board,columns,detail,list}.tsx` appear with the moved declarations. Bodies moved verbatim (only `export` added and import paths deepened).
- `git diff --name-only 76d5bf2 ad1b8ba | grep -c '^tests/'` = 0 — no test file changed, so no assertion was edited to accommodate the move.
- Unit totals identical before/after: 453 passed / 0 failed on both heads (33 files), recorded in the B1 gates.
- Any screenshot pair would be byte-identical in content (the one apparent duplicate this pass found — standalone memories at the parent and this head went in opposite directions, see the #32 index note — is itself evidence the move changed nothing renderable).
