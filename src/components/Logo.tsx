/** The "P" of the iOS wordmark, drawn as photo tiles. The first tile is the photo that is kept. */
const P = ['111.', '1..1', '1..1', '111.', '1...', '1...'];
const TILE = 96;
const GAP = 13;

export function Logo({ size = 28 }: { size?: number }) {
  const width = 4 * TILE + 3 * GAP;
  const height = 6 * TILE + 5 * GAP;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      height={size}
      width={(size * width) / height}
      aria-hidden="true"
      className="logo"
    >
      {P.flatMap((line, row) =>
        [...line].map((mark, column) =>
          mark === '1' ? (
            <rect
              key={`${row}-${column}`}
              x={column * (TILE + GAP)}
              y={row * (TILE + GAP)}
              width={TILE}
              height={TILE}
              rx={18}
              fill="currentColor"
              opacity={row === 0 && column === 0 ? 1 : 0.78}
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
