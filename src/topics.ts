// Topic helpers for eth_getLogs. A topic is a 32-byte hex string, and a
// short prefix such as 0xdd is padded with zeros on the right.

const HEX = /^0x[0-9a-fA-F]*$/;

export function isHex(value: string): boolean {
  return HEX.test(value);
}

export function padTopic(value: string): string {
  if (!isHex(value)) {
    throw new Error(`topic is not hex: ${value}`);
  }
  const body = value.slice(2).toLowerCase();
  if (body.length > 64) {
    throw new Error(`topic is longer than 32 bytes: ${value}`);
  }
  return `0x${body.padEnd(64, "0")}`;
}

export function parseTopicList(raw: string[]): (string | null)[] {
  return raw.map((entry) => {
    const trimmed = entry.trim();
    if (trimmed === "*" || trimmed === "null") {
      return null;
    }
    return padTopic(trimmed);
  });
}

export function matchesTopic(filter: string | null, actual: string | null): boolean {
  if (filter === null) {
    return true;
  }
  if (actual === null) {
    return false;
  }
  return filter.toLowerCase() === actual.toLowerCase();
}

export function matchesTopics(filter: (string | null)[], actual: (string | null)[]): boolean {
  return filter.every((topic, index) => matchesTopic(topic, actual[index] ?? null));
}
