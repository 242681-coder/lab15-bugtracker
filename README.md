# Bug Tracker · Ameen Bilal

[![CI](https://github.com/242681-coder/lab15-bugtracker/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/242681-coder/lab15-bugtracker/actions/workflows/ci.yml)

CS-301L · Lab 15 · Air University Islamabad

![Red dashboard](docs/screenshots/01-dashboard.png)

## Local setup

Use Node.js 24. Open two terminals in the repository. In the first, run `cd server`, `npm install`, then `npm run dev`. In the second, run `cd client`, `npm install`, then `npm run dev`.

Open http://localhost:5173. Vite forwards /api to port 3000. Optionally set VITE_API_URL to http://localhost:3000/api. Restarting Express restores six sample reports. Run `npm test` in server and `npm run lint` followed by `npm run build` in client.

## Pages

| Route | Page |
|---|---|
| / | Dashboard |
| /bugs | Search and filter |
| /bugs/new | Report |
| /bugs/:id | Details and delete |
| /bugs/:id/edit | Edit |
| /board | Sprint board |
| * | Page not found |

## REST API

| Method | Path | Result |
|---|---|---|
| GET | /api/health | 200 health check |
| GET | /api/bugs | 200 list filtered by status, severity and q |
| GET | /api/bugs/:id | 200 single report |
| POST | /api/bugs | 201 new report |
| PUT | /api/bugs/:id | 200 replacement |
| PATCH | /api/bugs/:id | 200 partial change |
| DELETE | /api/bugs/:id | 204 empty response |

[Examples](docs/api.md) · [Stories](docs/backlog.md) · [Sprint report](docs/sprint-report.md) · [Screenshots](docs/screenshots)

## Reflections

1. **Why check res.ok?** A 404 is a completed HTTP exchange, so fetch resolves.  
   The service checks res.ok and throws an error carrying the response message and field errors.

2. **How does routing carry data?** The id in /bugs/1 identifies one resource. The search string in /bugs?status=open filters the collection.  
   Link state carries the previous list URL in from, so Back restores filters without adding them to the detail URL.

3. **What does CORS do?** Browsers use server response headers to decide whether scripts may read cross-origin responses.  
   Vite forwards /api on the server side. The browser sees the same origin for the page and the request.

4. **How can requests race?** An older search can finish after a newer one and overwrite the results.  
   Effect cleanup aborts the old request and the component checks the signal before updating state.

5. **PUT or PATCH?** PUT replaces the editable record from the complete form.  
   The board sends only status with PATCH to preserve the remaining fields.

6. **How was Sprint 1 scoped?** The Product Owner prioritizes value, the Scrum Master supports Scrum and removes impediments, and Developers deliver the increment.  
   A sprint goal defines the outcome. The 16-point plan covers one complete reporting workflow and its checks.

7. **What does the pipeline deliver?** Continuous integration verifies changes. Continuous delivery prepares a releasable artifact. Continuous deployment also releases automatically.  
   This workflow tests and packages the client for manual delivery. The main job announces readiness.

8. **Why npm ci?** It installs the lockfile versions into a clean dependency directory and fails on manifest mismatches.  
   This keeps CI reproducible without updating the lockfile during a build.
