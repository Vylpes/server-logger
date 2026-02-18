# server-logger

Simple Express-based logging server with optional Discord log forwarding and optional Forgejo issue creation.

## Features

- Accepts webhook-style log events on `/info`, `/warn`, and `/error`
- Writes logs to rotating files (`winston-daily-rotate-file`)
- Mirrors logs to console
- Sends logs to Discord webhook
- Optionally creates a Forgejo issue from `req.body.git`

## Requirements

- Node.js 18+ (Node 20+ recommended)
- npm

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create your env file from the example and set values:

```bash
cp .env.example .env
```

3. Build:

```bash
npm run build
```

4. Run:

```bash
npm start
```

## Environment Variables

- `EXPRESS_PORT`: Port for the HTTP server
- `LOG_DIR`: Directory where rotating log files are written
- `LOG_DISCORD_WEBHOOK`: Discord webhook URL for log transport
- `FORGEJO_ISSUE_WEBHOOK`: Webhook URL used to create Forgejo issues
- `FORGEJO_TOKEN`: Forgejo API token for authenticated issue creation

### `FORGEJO_ISSUE_WEBHOOK` behavior

- If empty, Git issue creation is skipped.
- If it contains `{owner}` and/or `{repo}`, values are read from `req.body.git.owner` and `req.body.git.repo` and injected into those tokens.
- If it does not contain `{owner}` or `{repo}`, the exact URL is used for all requests.
- `FORGEJO_TOKEN` is sent in the `Authorization` header (default format: `token <TOKEN>`).

## API

### Endpoints

- `POST /info`
- `POST /warn`
- `POST /error`

### Base JSON body

```json
{
  "service": "my-service",
  "message": "Something happened"
}
```

### Optional Git issue payload

Include `git` only when you want to create a Forgejo issue:

```json
{
  "service": "my-service",
  "message": "Unhandled error in worker",
  "git": {
    "owner": "my-user",
    "repo": "my-repo",
    "title": "Worker crashed while processing queue",
    "description": "Stack trace and context here",
    "labels": ["bug", "backend"],
    "assignees": ["my-user"]
  }
}
```

### `git` validation rules

- `owner`: required, non-empty string
- `repo`: required, non-empty string
- `title`: required, non-empty string
- `description`: required, non-empty string
- `labels`: optional, array of non-empty strings
- `assignees`: optional, array of non-empty strings

If `git` is missing, normal logging still works and no issue is created.
