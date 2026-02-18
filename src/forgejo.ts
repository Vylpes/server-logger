import AppLogger from "./logger";

interface GitIssuePayload {
    owner: string;
    repo: string;
    title: string;
    description: string;
    labels?: string[];
    assignees?: string[];
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every(item => typeof item === "string" && item.trim().length > 0);
}

function isGitIssuePayload(value: unknown): value is GitIssuePayload {
    if (typeof value !== "object" || value == null) {
        return false;
    }

    const payload = value as Partial<GitIssuePayload>;

    if (typeof payload.owner !== "string" || payload.owner.trim().length === 0) {
        return false;
    }

    if (typeof payload.repo !== "string" || payload.repo.trim().length === 0) {
        return false;
    }

    if (typeof payload.title !== "string" || payload.title.trim().length === 0) {
        return false;
    }

    if (typeof payload.description !== "string" || payload.description.trim().length === 0) {
        return false;
    }

    if (payload.labels != null && !isStringArray(payload.labels)) {
        return false;
    }

    if (payload.assignees != null && !isStringArray(payload.assignees)) {
        return false;
    }

    return true;
}

function buildWebhookUrl(template: string, owner: string, repo: string): string {
    if (template.includes("{owner}") || template.includes("{repo}")) {
        return template
            .split("{owner}").join(encodeURIComponent(owner))
            .split("{repo}").join(encodeURIComponent(repo));
    }

    return template;
}

export default async function CreateForgejoIssue(git: unknown, service: string) {
    if (git == null) {
        return;
    }

    const webhookTemplate = process.env.FORGEJO_ISSUE_WEBHOOK;
    const forgejoToken = process.env.FORGEJO_TOKEN;

    if (webhookTemplate == null || webhookTemplate.trim().length === 0) {
        AppLogger.LogWarn("internal", "forgejo", "FORGEJO_ISSUE_WEBHOOK is not configured; skipping Git issue creation");
        return;
    }

    if (forgejoToken == null || forgejoToken.trim().length === 0) {
        AppLogger.LogWarn("internal", "forgejo", "FORGEJO_TOKEN is not configured; skipping Git issue creation");
        return;
    }

    if (!isGitIssuePayload(git)) {
        AppLogger.LogWarn(service, "forgejo", "Invalid req.body.git payload; skipping Git issue creation");
        return;
    }

    const webhookUrl = buildWebhookUrl(webhookTemplate, git.owner.trim(), git.repo.trim());
    const authorization = forgejoToken.includes(" ")
        ? forgejoToken.trim()
        : `token ${forgejoToken.trim()}`;

    const body = {
        title: git.title.trim(),
        body: git.description.trim(),
        labels: git.labels ?? [],
        assignees: git.assignees ?? [],
    };

    try {
        const response = await fetch(webhookUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": authorization,
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const responseText = await response.text();
            AppLogger.LogWarn(service, "forgejo", `Forgejo issue creation failed with ${response.status}: ${responseText}`);
            return;
        }

        AppLogger.LogVerbose(service, "forgejo", `Created Forgejo issue for repo ${git.owner.trim()}/${git.repo.trim()}`);
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        AppLogger.LogError(service, "forgejo", `Forgejo issue creation failed: ${message}`);
    }
}