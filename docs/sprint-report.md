# Sprint 1 · Ameen Bilal

**Goal** — Take a report from submission through resolution with a tested build.

Capacity and planned work were 16 points. At documentation review, 14 points had merged in PRs #7, #8 and #9. Story #5 adds the last two points once the documentation merges, bringing the completed total to 16.

## Retrospective

- Went well — The server tests caught an intentional regression before merge. Chrome verified that the board moved an open bug into Resolved.
- To improve — Confirm Projects permissions before planning. The GitHub credential allowed issues and workflows but lacked Projects scope.
- One action — Verify access by adding the first issue to the board at sprint planning.

## Definition of Done

The story meets its acceptance criteria, relevant tests pass, the client builds, and a linked pull request merges. Documentation must describe the behavior and any limitations.

## Evidence

[Failed check](https://github.com/242681-coder/lab15-bugtracker/actions/runs/51458960383) · [Fixed run](https://github.com/242681-coder/lab15-bugtracker/actions/runs/51459083598) · [Main build](https://github.com/242681-coder/lab15-bugtracker/actions/runs/51459283722)

[Screen captures](screenshots) include the application, Network panel, Actions and the main protection API response rendered locally. The live GitHub Projects view and its screenshot carry over pending Projects permission. The app's sprint board tracks sample bugs separately.

To populate a GitHub Project, run `node docs/project.mjs` once with GH_TOKEN supplied privately through the environment for 242681-coder with project and repository access. Select Board layout grouped by Status, save it and capture the result. Never store the token in this repository.
