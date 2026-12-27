import { horizonCircle, Point, projection, scaleOf, Size, toVector, View } from '../sky/dome';
import { isUp, SkyObject, SkyScene } from './sky-scene';

const FONT = "'Bricolage Grotesque Variable', sans-serif";
/** A canvas cannot use the names of the theme, so it reads their values. */
const colors = (element: Element) => {
  const style = getComputedStyle(element);
  return (name: string) => style.getPropertyValue(`--color-${name}`);
};

/** From blue over white to orange. */
const starColor = (index: number) =>
  index < 0.2 ? '#d5e0ff' : index < 0.9 ? '#fff8ef' : index < 1.3 ? '#ffe2bd' : '#ffc896';

/** How the lights that are not stars look. */
const LIGHTS = {
  sun: [11, 'horizon'],
  moon: [9, 'mist'],
  planet: [4, 'paper'],
  comet: [3, 'aurora'],
} as const;

const starRadius = (magnitude: number, zoom: number) =>
  Math.max(0.6, (5.1 - magnitude) * 0.6) * zoom;

export interface Spot extends Point {
  object: SkyObject;
}

/** Draws the sky and returns where the named things are, for taps. */
export function drawSky(
  canvas: HTMLCanvasElement,
  scene: SkyScene,
  view: View,
  size: Size,
  selected: string | null,
  compass: readonly string[],
): Spot[] {
  const context = canvas.getContext('2d');
  if (!context) return [];
  const color = colors(canvas);
  const project = projection(view, size);
  const { width, height } = size;
  const zoom = Math.min(1.8, Math.max(0.9, 90 / view.field));
  const inside = ({ x, y }: Point) => x > -20 && x < width + 20 && y > -20 && y < height + 20;

  const ratio = canvas.width / width;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.fillStyle = color('night');
  context.fillRect(0, 0, width, height);

  // The afterglow follows the horizon and fades as the Sun sinks.
  const horizon = horizonCircle(view, size);
  const reach = scaleOf(view, size) * 0.6;
  const glow = context.createRadialGradient(
    horizon.x,
    horizon.y,
    Math.max(0, horizon.radius - reach),
    horizon.x,
    horizon.y,
    horizon.radius,
  );
  glow.addColorStop(0, 'transparent');
  glow.addColorStop(0.6, color('dusk'));
  glow.addColorStop(1, color('glow'));
  context.globalAlpha = Math.min(1, Math.max(0.3, 1 + (scene.sun + 6) / 14));
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  const { faintest } = scene;

  context.lineWidth = 1;
  for (const { constellation, points } of scene.lines) {
    const chosen = constellation === selected;
    context.globalAlpha = chosen ? 1 : 0.4;
    context.strokeStyle = color(chosen ? 'ember' : 'mist');
    context.beginPath();
    let previous: Point | null = null;
    for (const point of points.map(project)) {
      if (point && previous) context.lineTo(point.x, point.y);
      else if (point) context.moveTo(point.x, point.y);
      previous = point;
    }
    context.stroke();
  }

  context.globalAlpha = 1;
  const dot = (point: Point, radius: number, fill: string | CanvasGradient) => {
    context.fillStyle = fill;
    context.beginPath();
    context.arc(point.x, point.y, radius, 0, 2 * Math.PI);
    context.fill();
  };
  for (const star of scene.stars) {
    if (star.magnitude > faintest) continue;
    const point = project(star.at);
    if (point && inside(point)) dot(point, starRadius(star.magnitude, zoom), starColor(star.color));
  }

  const hides = ({ id, kind, magnitude }: SkyObject) =>
    kind === 'star' && magnitude > faintest && id !== selected;
  const spots: Spot[] = [];
  for (const object of scene.objects) {
    if (!isUp(object) || hides(object)) continue;
    const point = project(object.at);
    if (!point || !inside(point)) continue;
    spots.push({ ...point, object });
    if (object.kind === 'star') {
      dot(point, starRadius(object.magnitude, zoom), starColor(object.color));
    } else if (object.kind === 'target') {
      context.strokeStyle = color('mist');
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(point.x, point.y, 5, 0, 2 * Math.PI);
      context.stroke();
    } else if (object.kind !== 'constellation') {
      const [radius, fill] = LIGHTS[object.kind];
      if (object.kind === 'comet') {
        const haze = context.createRadialGradient(point.x, point.y, 0, point.x, point.y, 12);
        haze.addColorStop(0, color('aurora'));
        haze.addColorStop(1, 'transparent');
        context.globalAlpha = 0.6;
        dot(point, 12, haze);
        context.globalAlpha = 1;
      }
      dot(point, radius, color(fill));
    }
  }

  const path = scene.objects.find(({ id }) => id === selected)?.path ?? [];
  const steps = path.flatMap(({ at, day }) => {
    const point = project(at);
    return point ? [{ ...point, day }] : [];
  });
  if (steps.length) {
    context.strokeStyle = color('ember');
    context.lineWidth = 1.5;
    context.beginPath();
    for (const { x, y } of steps) context.lineTo(x, y);
    context.stroke();
    for (const step of steps) if (step.day) dot(step, 2.5, color('ember'));
  }

  context.fillStyle = color('ground');
  context.beginPath();
  context.rect(0, 0, width, height);
  context.arc(horizon.x, horizon.y, horizon.radius, 0, 2 * Math.PI);
  context.fill('evenodd');

  // Names, the most important first. One that would cover another is left out.
  const taken: [left: number, top: number, right: number, bottom: number][] = [];
  const label = (text: string, x: number, y: number, fill: string, font: string) => {
    context.font = font;
    const half = context.measureText(text).width / 2 + 4;
    const box = [x - half, y - 9, x + half, y + 9] as const;
    const covers = taken.some(
      ([left, top, right, bottom]) =>
        box[0] < right && box[2] > left && box[1] < bottom && box[3] > top,
    );
    if (covers) return;
    taken.push([...box]);
    context.fillStyle = fill;
    context.fillText(text, x, y);
  };
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  compass.forEach((name, index) => {
    const point = project(toVector({ azimuth: index * 45, altitude: 0 }));
    if (point) label(name, point.x, point.y + 16, color('paper'), `600 14px ${FONT}`);
  });

  for (const { x, y, day } of steps) {
    if (day) label(day, x, y - 13, color('ember'), `500 12px ${FONT}`);
  }

  const faintestName = view.field > 100 ? 1 : view.field > 60 ? 2 : 3.2;
  const faintestFigure = view.field > 100 ? 1 : view.field > 60 ? 2 : 3;
  const isNamed = ({ kind, magnitude }: SkyObject) =>
    kind === 'star' ? magnitude <= faintestName : !/target|comet/.test(kind) || view.field <= 100;
  const importance = ({ object }: Spot) => (object.id === selected ? -99 : 0);
  for (const spot of [...spots].sort((a, b) => importance(a) - importance(b))) {
    const { object, x, y } = spot;
    const chosen = object.id === selected;
    if (chosen && object.kind !== 'constellation') {
      context.strokeStyle = color('ember');
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x, y, 15, 0, 2 * Math.PI);
      context.stroke();
    }
    if (object.kind === 'constellation') {
      if (chosen || object.magnitude <= faintestFigure) {
        label(object.name, x, y, color(chosen ? 'ember' : 'mist'), `500 13px ${FONT}`);
      }
    } else if (chosen || isNamed(object)) {
      const fill = color(chosen ? 'ember' : 'paper');
      label(object.name, x, y + (chosen ? 27 : 19), fill, `500 13px ${FONT}`);
    }
  }
  return spots;
}
