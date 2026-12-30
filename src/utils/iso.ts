/**
 * Dibujo isométrico en SVG. Todo se describe en coordenadas de piso
 * (x hacia abajo a la derecha, y hacia abajo a la izquierda, z hacia arriba)
 * y se proyecta aquí, para que las tres escenas compartan ángulo y luz.
 */
const COS = Math.cos(Math.PI / 6);
const round = (n: number) => Math.round(n * 10) / 10;

type Point = [x: number, y: number, z?: number];

export const project = ([x, y, z = 0]: Point) =>
  `${round((x - y) * COS)} ${round((x + y) / 2 - z)}`;

export const path = (points: Point[], closed = true) =>
  `M${points.map(project).join("L")}${closed ? "Z" : ""}`;

export const shape = (points: Point[], className: string, closed = true) =>
  `<path class="${className}" d="${path(points, closed)}"/>`;

/** Coloca un dibujo plano sobre el piso, o sobre la cara que mira a +x. */
export const onFloor = (x: number, y: number, z: number, content: string) =>
  `<g transform="translate(${project([x, y, z])}) matrix(${round(COS * 1e3) / 1e3} .5 -${round(COS * 1e3) / 1e3} .5 0 0)">${content}</g>`;

const arc = (cx: number, cy: number, r: number, from: number, z: number) =>
  Array.from({ length: 9 }, (_, i): Point => {
    const angle = ((from + (i * 90) / 8) * Math.PI) / 180;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle), z];
  });

interface Slab {
  at: [x: number, y: number, z: number];
  size: [w: number, d: number, h: number];
  r?: number;
  tone?: string;
}

/** Prisma de esquinas redondeadas con cara superior, izquierda y derecha. */
export const slab = ({ at, size, r = 0, tone = "" }: Slab) => {
  const [x, y, z] = at;
  const [w, d, h] = size;
  const top = z + h;
  const right = arc(x + w - r, y + r, r, -90, top);
  const front = arc(x + w - r, y + d - r, r, 0, top);
  const left = arc(x + r, y + d - r, r, 90, top);
  const back = arc(x + r, y + r, r, 180, top);
  const wall = (edge: Point[], side: string) =>
    shape(
      [...edge, ...edge.map(([a, b]): Point => [a, b, z]).reverse()],
      `iso-${side} ${tone}`,
    );
  return (
    wall([...front.slice(4), ...left.slice(0, 5)], "left") +
    wall([...right.slice(4), ...front.slice(0, 5)], "right") +
    shape([...right, ...front, ...left, ...back], `iso-top ${tone}`)
  );
};

export const cylinder = (
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  tone = "",
) => slab({ at: [x - r, y - r, z], size: [r * 2, r * 2, h], r, tone });
