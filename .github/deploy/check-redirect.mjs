const [source, expected, actual] = process.argv.slice(2);
const expectedParts = expected?.match(/^(\d{3}) (\S+)$/);
const actualParts = actual?.match(/^(\d{3}) (\S+)$/);

if (
  !expectedParts ||
  !actualParts ||
  expectedParts[1] !== actualParts[1] ||
  !URL.canParse(expectedParts[2]) ||
  !URL.canParse(actualParts[2]) ||
  new URL(expectedParts[2]).href !== new URL(actualParts[2]).href
) {
  console.error(`Unexpected redirect for ${source}: ${actual} (expected ${expected})`);
  process.exitCode = 1;
}
