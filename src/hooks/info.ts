import { Request, Response } from "express";
import AppLogger from "../logger";

export default function Info(req: Request, res: Response) {
    AppLogger.LogInfo(req.body.service, req.body.service, req.body.message);

    res.sendStatus(200);
}
