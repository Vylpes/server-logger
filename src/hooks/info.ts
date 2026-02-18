import { Request, Response } from "express";
import AppLogger from "../logger";
import CreateForgejoIssue from "../forgejo";

export default async function Info(req: Request, res: Response) {
    AppLogger.LogInfo(req.body.service, req.body.service, req.body.message);
    await CreateForgejoIssue(req.body.git, req.body.service);

    res.sendStatus(200);
}
