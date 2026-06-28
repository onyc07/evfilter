export type BlockRange = {
  from: number;
  to: number;
};

export type FilterOptions = {
  address?: string;
  topics?: (string | null)[];
  chunkSize?: number;
};

export type LogFilter = {
  fromBlock: string;
  toBlock: string;
  address?: string;
  topics: (string | null)[];
};

const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

export function toQuantity(block: number): string {
  if (!Number.isSafeInteger(block) || block < 0) {
    throw new Error(`block number out of range: ${block}`);
  }
  return `0x${block.toString(16)}`;
}

export function parseRange(input: string): BlockRange {
  const match = /^(\d+)(?:-(\d+))?$/.exec(input.trim());
  if (!match) {
    throw new Error(`cannot read block range: ${input}`);
  }
  const from = Number(match[1]);
  const to = match[2] === undefined ? from : Number(match[2]);
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to)) {
    throw new Error(`block range is too large: ${input}`);
  }
  if (to < from) {
    throw new Error(`range ends before it starts: ${input}`);
  }
  return { from, to };
}

export function validateAddress(address: string): string {
  if (!ADDRESS.test(address)) {
    throw new Error(`address should be 0x plus 40 hex chars: ${address}`);
  }
  return address.toLowerCase();
}

export function chunkRange(range: BlockRange, size: number): BlockRange[] {
  if (!Number.isSafeInteger(size) || size < 1) {
    throw new Error(`chunk size must be a positive integer: ${size}`);
  }
  const windows: BlockRange[] = [];
  for (let start = range.from; start <= range.to; start += size) {
    const end = Math.min(start + size - 1, range.to);
    windows.push({ from: start, to: end });
  }
  return windows;
}

export function buildFilter(range: BlockRange, options: FilterOptions = {}): LogFilter {
  const filter: LogFilter = {
    fromBlock: toQuantity(range.from),
    toBlock: toQuantity(range.to),
    topics: options.topics ?? [],
  };
  if (options.address !== undefined) {
    filter.address = validateAddress(options.address);
  }
  return filter;
}

export function buildBatches(range: BlockRange, options: FilterOptions = {}): LogFilter[] {
  const size = options.chunkSize ?? 1000;
  return chunkRange(range, size).map((window) => buildFilter(window, options));
}

export function summarize(filters: LogFilter[]): string {
  if (filters.length === 0) {
    return "no filters";
  }
  const first = filters[0];
  const last = filters[filters.length - 1];
  return `${filters.length} filter(s) from ${first.fromBlock} to ${last.toBlock}`;
}
