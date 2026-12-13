import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const workspaceRoot = resolve(
  dirname(fileURLToPath(new URL(import.meta.url))),
  "..",
);
