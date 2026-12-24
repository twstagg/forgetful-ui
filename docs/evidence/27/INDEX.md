# Evidence for ScottRBK/forgetful-ui#27

No visual applies: this request is test-only by construction.

Proof (DOM/tree assertion, no frames):
- `git diff --stat 9a73efb e8b98939` = 2 files, both under tests/: `tests/workflows/memories-write.test.tsx`, `tests/workflows/tasks-write.test.tsx` (+3/−2). No product code changed, so no screen can differ.
- The base itself goes from 441 passed + 2 failed to 443 passed / 0 failed with only these assertion scopings (duplicate-title queries scoped to the merged write surfaces).
