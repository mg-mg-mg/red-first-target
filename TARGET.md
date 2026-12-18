# Red-First target snapshot

This repository is a snapshot of four small browser-game projects authored by the same owner
(`mg-mg-mg/foglight`, `mg-mg-mg/tidegate`, `mg-mg-mg/moonrabbit-market`, `mg-mg-mg/kelpline`), used as the
**target codebase** for the Red-First night crew (a Night Shift hackathon entry built with Tirion and Omega).

- The crew investigates open SonarQube Cloud findings in this repository and proposes changes only through
  pull requests to `main`, each backed by a frozen regression test (RED before the fix, GREEN after) and the
  SonarQube Cloud quality gate.
- Files under `games/*/tests/red-first-repro/` are regression tests written by Tirion during the shift.
- The full test suite is `node --test` from the repository root.
- All four original projects are MIT licensed (see each folder's LICENSE).

<!-- check-name probe -->
