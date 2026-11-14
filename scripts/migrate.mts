#!/usr/bin/env node

import path from "node:path";
import { readFile, writeFile, rm } from "node:fs/promises";
import { execSync } from "node:child_process";

function getSlug(relPath: string) {
  const extPos = relPath.lastIndexOf(".");
  return relPath.slice(2, extPos).replaceAll(/[^a-z0-9_]/gi, "_");
}

const argPath = process.argv.at(-1);
if (argPath == null) {
  throw new Error("No path provided");
}

if (!argPath.endsWith(".md")) {
  throw new Error(`Provided path ${argPath} is not an md file`);
}

const inputPath = path.join(process.cwd(), argPath);
if (!inputPath.includes("albert.nz-astro")) {
  throw new Error("File not in repo");
}

const fileButter = await readFile(inputPath);

const inputLines = fileButter.toString("utf8").split("\n");
const out = [];
let fenceCount = 0;
const skipLines = new Set<string>();

for (const inp of inputLines) {
  if (skipLines.has(inp)) {
    continue;
  }

  if (inp === "---") {
    fenceCount += 1;
    if (fenceCount === 2) {
      console.log("Adding BlogImage import");
      out.push(inp);
      out.push(``);
      out.push(`import BlogImage from "../../../components/BlogImage.astro"`);
      continue;
    }
  }

  if (inp.startsWith("<img")) {
    const imagePath = inp.match(/src="([^"]+)"/)?.at(1);
    const alt = inp.match(/alt="([^"]+)"/)?.at(1);
    if (imagePath == null || alt == null) {
      throw new Error("Could not match path and alt");
    }

    const wide = inp.includes("prose-custom-w-full");

    const importSlug = getSlug(imagePath);

    out.push(`import ${importSlug} from "${imagePath}"`);
    out.push(``);
    out.push(
      `<BlogImage alt="${alt}" src={${importSlug}} ${wide ? "wide " : ""}/>`,
    );

    continue;
  }

  if (inp.startsWith("![")) {
    const pathMatch = inp.match(/\[([^\]]*)\]\(([^(]+)\)$/);
    const refMatch = inp.match(/\[([^\]]*)\]\[([a-z0-9-_]+)\]$/);

    let imagePath: string;
    let alt: string;

    if (refMatch != null) {
      const ref = refMatch[2];
      const refLine = inputLines.find((l) => l.startsWith(`[${ref}]: `));
      if (refLine == null) {
        throw new Error(`Couldn't fine reference definition for [${ref}]`);
      }

      const matchedPath = refLine.match(/\]: (\S+)$/)?.[1];
      if (matchedPath == null) {
        throw new Error(`Couldn't find reference definition for [${ref}]`);
      }
      alt = refMatch[1];
      imagePath = matchedPath;
      console.log(`Replace reference ${ref} with path ${imagePath}`);
      skipLines.add(refLine);
    } else if (pathMatch != null) {
      alt = pathMatch[1];
      imagePath = pathMatch[2];
    } else {
      throw new Error(`Broken image line: ${inp}`);
    }

    const importSlug = getSlug(imagePath);

    out.push(`import ${importSlug} from "${imagePath}"`);
    out.push(``);
    out.push(`<BlogImage alt="${alt}" src={${importSlug}} />`);

    continue;
  }

  out.push(inp);
}

if (out.at(-1) === "" && out.at(-2) === "") {
  out.pop();
}

const output = out.join("\n");
let outputPath: string;

if (inputPath.endsWith(".mdx")) {
  outputPath = inputPath;
} else {
  const extPos = inputPath.lastIndexOf(".");
  if (extPos === -1) {
    outputPath = `${inputPath}.mdx`;
  } else {
    outputPath = inputPath.slice(0, extPos) + ".mdx";
  }
}

// console.log(output);

await writeFile(outputPath, output);
await rm(inputPath);
await new Promise<void>((res) =>
  setTimeout(async () => {
    await writeFile(outputPath, output);
    res();
  }, 1000),
);
console.log(`${inputPath}\n-> ${outputPath}`);
execSync(`code ${outputPath}`);
