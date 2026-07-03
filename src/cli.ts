import { pathToFileURL } from "node:url";

import { buildBatches, parseRange } from "./filter.ts";
import type { FilterOptions } from "./filter.ts";
import { parseTopicList } from "./topics.ts";

const USAGE = [
  "usage: evfilter <from>-<to> [options]",
  "",
  "options:",
  "  --topic <hex>    topic filter, repeatable; 0xdd is padded to 32 bytes",
  "  --address <hex>  restrict to a single contract address",
  "  --chunk <n>      blocks per request (default 1000)",
  "  --lines          one JSON filter per line",
  "  --help           show this text",
].join("\n");

type Parsed = {
  rangeInput: string;
  topics: string[];
  address?: string;
  chunkSize: number;
  lines: boolean;
  help: boolean;
};

function needValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`${flag} needs a value`);
  }
  return value;
}

export function parseArgs(argv: string[]): Parsed {
  const parsed: Parsed = {
    rangeInput: "",
    topics: [],
    chunkSize: 1000,
    lines: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      parsed.help = true;
    } else if (arg === "--lines") {
      parsed.lines = true;
    } else if (arg === "--topic") {
      i += 1;
      parsed.topics.push(needValue(argv, i, "--topic"));
    } else if (arg === "--address") {
      i += 1;
      parsed.address = needValue(argv, i, "--address");
    } else if (arg === "--chunk") {
      i += 1;
      parsed.chunkSize = Number(needValue(argv, i, "--chunk"));
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown flag: ${arg}`);
    } else if (parsed.rangeInput === "") {
      parsed.rangeInput = arg;
    } else {
      throw new Error(`unexpected argument: ${arg}`);
    }
  }
  return parsed;
}

export function run(argv: string[], out: (line: string) => void): number {
  const args = parseArgs(argv);
  if (args.help) {
    out(USAGE);
    return 0;
  }
  if (args.rangeInput === "") {
    out(USAGE);
    return 2;
  }
  const range = parseRange(args.rangeInput);
  const options: FilterOptions = {
    chunkSize: args.chunkSize,
    topics: parseTopicList(args.topics),
  };
  if (args.address !== undefined) {
    options.address = args.address;
  }
  const filters = buildBatches(range, options);
  if (args.lines) {
    for (const filter of filters) {
      out(JSON.stringify(filter));
    }
  } else {
    out(JSON.stringify(filters, null, 2));
  }
  return 0;
}

function main(): void {
  try {
    process.exitCode = run(process.argv.slice(2), (line) => console.log(line));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`evfilter: ${message}`);
    process.exitCode = 2;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
