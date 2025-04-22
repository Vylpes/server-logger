import { Request, Response } from "express";
import AppLogger from "../logger";

export default function Warn(req: Request, res: Response) {
    AppLogger.LogWarn(req.body.service, req.body.service, req.body.message);

    res.sendStatus(200);
}
