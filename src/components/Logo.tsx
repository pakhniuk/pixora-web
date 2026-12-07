/** The tile geometry and letterforms match StudioWordmark in Pixora for iOS. */
const LETTERS = [
  ['111.', '1..1', '1..1', '111.', '1...', '1...'],
  ['1', '1', '1', '1', '1', '1'],
  ['1..1', '1..1', '.11.', '.11.', '1..1', '1..1'],
  ['.11.', '1..1', '1..1', '1..1', '1..1', '.11.'],
  ['111.', '1..1', '1..1', '111.', '1.1.', '1..1'],
  ['.11.', '1..1', '1..1', '1111', '1..1', '1..1'],
];
const TILE = 0.84;
const ROWS = 6;
const CELLS: { x: number; y: number }[] = [];
let columns = 0;

for (const letter of LETTERS) {
  letter.forEach((line, row) => {
    [...line].forEach((mark, column) => {
      if (mark === '1') CELLS.push({ x: columns + column, y: row });
    });
  });
  columns += letter[0].length + 1;
}

const WIDTH = columns - 1 - (1 - TILE);
const HEIGHT = ROWS - (1 - TILE);

export function Logo({ size = HEIGHT * 4 }: { size?: number }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      height={size}
      width={(size * WIDTH) / HEIGHT}
      aria-hidden="true"
      fill="currentColor"
    >
      {CELLS.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={TILE} height={TILE} rx={0.2} />
      ))}
    </svg>
  );
}
