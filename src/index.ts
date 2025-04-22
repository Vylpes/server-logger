import * as dotenv from "dotenv";
import AppLogger from "./logger";
import Express from "./express";

dotenv.config();

const expressApp = new Express();
expressApp.start();
