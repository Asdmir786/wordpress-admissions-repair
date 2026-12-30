import { cpSync } from "node:fs";
cpSync("shared/media", "modern/public/media", { recursive: true });
