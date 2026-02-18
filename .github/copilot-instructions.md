# Copilot Instructions for `server-logger`

## Project purpose

This is a TypeScript Express webhook logger.

- Receives log events on `POST /info`, `POST /warn`, and `POST /error`
- Logs to rotating files, console, and Discord
- Optionally creates Forgejo issues from `req.body.git`

## Tech stack

- Node.js + TypeScript (`strict: true`)
- Express + body-parser
- Winston + daily rotate + Discord transport

## Code style and scope

- Keep changes minimal and focused.
- Preserve current file/module structure unless asked to refactor.
- Do not add dependencies unless necessary.
- Do not add unrelated features or broad rewrites.
- Prefer clear, explicit validation over complex abstractions.

## Logging behavior

- Never break core logging (`/info`, `/warn`, `/error`) due to optional integrations.
- Optional Forgejo issue creation must fail safely:
  - Log warn/error details
  - Still return success for log endpoint when appropriate

## Forgejo integration contract

`req.body.git` is optional. If present, expected shape:

- `git.owner`: required non-empty string
- `git.repo`: required non-empty string
- `git.title`: required non-empty string
- `git.description`: required non-empty string
- `git.labels`: optional array of non-empty strings
- `git.assignees`: optional array of non-empty strings

Environment variables:

- `FORGEJO_ISSUE_WEBHOOK`
- `FORGEJO_TOKEN`

Webhook URL templating:

- Replace `{owner}` with `git.owner`
- Replace `{repo}` with `git.repo`
- URL-encode replacement values

Auth behavior:

- Send `Authorization` header with token
- If token already includes a scheme (contains a space), pass through unchanged
- Otherwise use `token <TOKEN>`

## Environment and secrets

- Do not hardcode tokens, webhooks, or secrets.
- Use `.env` values only.
- Keep `.env.example` and README in sync when adding/changing env vars.

## Docs and validation

When behavior changes:

- Update `README.md` examples and contract text.
- Run `yarn install` to update lockfile if dependencies change.
- Run `yarn build` to confirm TypeScript compiles.
- Avoid touching unrelated files.
