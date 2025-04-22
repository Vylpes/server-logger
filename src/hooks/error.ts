import { Request, Response } from "express";
import AppLogger from "../logger";

export default function Error(req: Request, res: Response) {
    AppLogger.LogError(req.body.service, req.body.service, req.body.message);

    res.sendStatus(200);
}
