# Bug Tracker API · Ameen Bilal

| Method | Path | Result |
|---|---|---|
| GET | /api/health | 200 health check |
| GET | /api/bugs | 200 list filtered by status, severity and q |
| GET | /api/bugs/:id | 200 single report |
| POST | /api/bugs | 201 new report |
| PUT | /api/bugs/:id | 200 replacement |
| PATCH | /api/bugs/:id | 200 partial change |
| DELETE | /api/bugs/:id | 204 empty response |

Use JSON. A title needs 5–100 trimmed characters. Severity accepts low, medium, high or critical. Status accepts open, in-progress or resolved. Sprint is an integer from 1 to 52. Assignee and description default to empty strings. The server assigns id and createdAt. PUT replaces all editable values. PATCH preserves omitted fields.

Invalid input returns 400. Missing routes and IDs return 404. Errors include a message and an errors object keyed by field.

## Git Bash examples on a fresh server

```bash
url=http://localhost:3000/api
curl "$url/health"
curl "$url/bugs?status=open&severity=critical&q=checkout"
curl "$url/bugs/1"
data='{"title":"Broken link","severity":"low","status":"open","sprint":1}'
curl -X POST "$url/bugs" -H 'Content-Type: application/json' -d "$data"
curl -X PUT "$url/bugs/7" -H 'Content-Type: application/json' -d "$data"
curl -X PATCH "$url/bugs/7" -H 'Content-Type: application/json' -d '{"status":"resolved"}'
curl -i -X DELETE "$url/bugs/7"
```
