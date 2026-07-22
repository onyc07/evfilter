# evfilter

Build `eth_getLogs` filter payloads from a block window and an ordered topic list. The CLI pads
short topic prefixes, splits the window into chunks and prints payloads you can drop into a
JSON-RPC request.

## Quick start

```sh
node --experimental-strip-types src/cli.ts 18000000-18001000 --topic 0xdd --chunk 500
```

Three filters come out, covering 18000000..18001000 in 500-block slices.

## Flags

| Flag | Value | Default | Notes |
| --- | --- | --- | --- |
| positional | `<from>-<to>` | required | a bare block number like `18000000` also works |
| `--topic` | hex | none | repeatable, maps to topic0, topic1, ... |
| `--address` | hex | none | needs `0x` plus 40 hex chars |
| `--chunk` | integer | `1000` | blocks per filter, 1 or more |
| `--lines` | flag | off | one JSON filter per line |
| `--help` | flag | off | usage text, exit 0 |

Exit codes: `0` on success, `2` on bad input such as a backwards range or odd hex.

## Sample

```sh
node --experimental-strip-types src/cli.ts 100-102 --topic 0xdd --chunk 2 --lines
```

```json
{"fromBlock":"0x64","toBlock":"0x65","topics":["0xdd00000000000000000000000000000000000000000000000000000000000000"]}
{"fromBlock":"0x66","toBlock":"0x66","topics":["0xdd00000000000000000000000000000000000000000000000000000000000000"]}
```

Block numbers are hex quantities because that is what the RPC expects. Topics are padded on the
right, so a prefix filter still matches full topic values.

## Layout

- `src/topics.ts` - hex checks, padding, wildcard parsing
- `src/filter.ts` - range parsing, chunking, filter assembly
- `src/cli.ts` - argument parsing and output
- `tests/filter.test.ts` - unit tests for all three

## Tests

```sh
node --experimental-strip-types --test tests/*.test.ts
```

Each test runs against the TypeScript sources directly, no build step.
