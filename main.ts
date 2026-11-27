// News Image entry for 27 November 2026 (Node 22, standard library only).
//
// The entry image sits beside this file as entry.png. This program validates
// it and then copies those exact bytes to /output/entry.png, creating the
// output folder first when it is missing. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output, e.g.:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// First eight bytes of every PNG file.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Competition limits.
const MAX_FILE_BYTES = 1_048_576; // 1 MiB
const MAX_SIDE_PIXELS = 1024;

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

function imageDimensions(pngBytes) {
  // PNG layout: 8-byte signature, then chunks. The first chunk is IHDR:
  // 4-byte big-endian length, the ASCII tag "IHDR", then 13 bytes of header
  // whose first eight bytes are the width and height as big-endian
  // unsigned 32-bit ints.
  if (pngBytes.length < 24 || pngBytes.subarray(12, 16).toString("ascii") !== "IHDR") {
    fail("entry.png is not a valid PNG (missing IHDR chunk)");
  }
  const width = pngBytes.readUInt32BE(16);
  const height = pngBytes.readUInt32BE(20);
  return { width, height };
}

function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const source = join(here, "entry.png");
  const bytes = readFileSync(source);

  if (bytes.length < PNG_SIGNATURE.length ||
      !bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    fail("entry.png does not start with the PNG signature");
  }
  if (bytes.length > MAX_FILE_BYTES) {
    fail(`entry.png is ${bytes.length} bytes, over the ${MAX_FILE_BYTES}-byte limit`);
  }
  const { width, height } = imageDimensions(bytes);
  if (width > MAX_SIDE_PIXELS || height > MAX_SIDE_PIXELS) {
    fail(`entry.png is ${width}x${height}px, over the ${MAX_SIDE_PIXELS}x${MAX_SIDE_PIXELS} limit`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const destination = join(outDir, "entry.png");
  writeFileSync(destination, bytes);
  console.log(`wrote ${bytes.length} bytes (${width}x${height}px) to ${destination}`);
}

main();
