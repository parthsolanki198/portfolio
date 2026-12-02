// Original pixel sprites drawn on a grid: each string row is one line of pixels, each character a colour key.
// The theme is mail and servers, matching the postal platform I work on.

const palette: Record<string, string> = {
  w: "#f1ede4",
  s: "#c9c2b3",
  r: "#e0574f",
  d: "#3a3a44",
  g: "#5b5b66",
  b: "#6b8aff",
  l: "#4ade80",
  y: "#f2c14e",
  k: "#1d1d23",
};

const sprites = {
  envelope: [
    "wwwwwwwwwwwwww",
    "wswwwwwwwwwwsw",
    "wwswwwwwwwwsww",
    "wwwswwwwwwswww",
    "wwwwswwrrswwww",
    "wwwwwsrrrrwwww",
    "wwwwwwrrrwwwww",
    "wwwwwwwwwwwwww",
    "wwwwwwwwwwwwww",
  ],
  server: [
    "dddddddddddd",
    "dgggggggggld",
    "dkkkkkkkkkkd",
    "dgggggggggbd",
    "dkkkkkkkkkkd",
    "dgggggggggld",
    "dddddddddddd",
    ".d........d.",
  ],
  coffee: [
    "..y..y....",
    ".y..y.....",
    "..........",
    "wwwwwww...",
    "wsssssww..",
    "wsssssw.w.",
    "wsssssww..",
    ".wwwww....",
  ],
} as const;

export type SpriteName = keyof typeof sprites;

export function Pixel({ name, size = 4, className }: { name: SpriteName; size?: number; className?: string }) {
  const rows = sprites[name];
  const w = rows[0].length;
  const h = rows.length;
  return (
    <svg
      className={`pixel pixel-${name} ${className ?? ""}`}
      width={w * size}
      height={h * size}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) =>
          palette[c] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={palette[c]} /> : null,
        ),
      )}
    </svg>
  );
}

export default function PixelScene() {
  return (
    <div className="scene" aria-hidden="true">
      <Pixel name="envelope" size={4} className="fly fly-1" />
      <Pixel name="envelope" size={3} className="fly fly-2" />
      <Pixel name="envelope" size={2} className="fly fly-3" />
      <Pixel name="coffee" size={4} className="corner" />
    </div>
  );
}
