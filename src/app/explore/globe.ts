import {
  AmbientLight,
  BufferGeometry,
  DirectionalLight,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  Spherical,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Coordinates } from '../sky/night';

const RADIANS = Math.PI / 180;
const VIEW = 35;
const NEAREST = 1.45;
const FARTHEST = 9;
/** Of a turn to another place, in milliseconds. */
const FLIGHT = 900;

/** Pixels on the canvas. Hidden are places on the far side. */
export interface Spot {
  x: number;
  y: number;
  hidden: boolean;
}

/** East of the prime meridian is to the right, as `SphereGeometry` puts a map on its surface. */
const toPoint = ({ latitude, longitude }: Coordinates, radius = 1) =>
  new Vector3().setFromSpherical(
    new Spherical(radius, (90 - latitude) * RADIANS, (longitude + 90) * RADIANS),
  );

/** A world to turn. Knows nothing of Angular, and everything about three.js stays in here. */
export class Globe {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(VIEW, 1, 0.1, 50);
  private readonly controls: OrbitControls;
  private readonly surface = new MeshLambertMaterial();
  private readonly ambient = new AmbientLight();
  private readonly sun = new DirectionalLight();
  private readonly track = new Line(
    new BufferGeometry(),
    new LineBasicMaterial({ color: '#ff9a4d', transparent: true, opacity: 0.7 }),
  );
  private readonly ball = new Mesh(new SphereGeometry(1, 128, 64), this.surface);
  private readonly size: ResizeObserver;

  private flight: { from: Spherical; to: Spherical; start: number } | null = null;
  /** Drawn only after a change, so that a still globe costs nothing. */
  private changed = true;
  private wanted = '';

  /** Throws where the browser has no WebGL. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly drawn: () => void,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.scene.add(this.ball, this.ambient, this.sun, this.track);
    this.ball.visible = false;

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.controls.minDistance = NEAREST;
    this.controls.maxDistance = FARTHEST;
    this.controls.addEventListener('start', () => (this.flight = null));
    this.controls.addEventListener('change', () => (this.changed = true));

    this.size = new ResizeObserver(() => this.resize());
    this.size.observe(canvas);
    this.resize();
    this.light(null);
    this.renderer.setAnimationLoop(() => this.frame());
  }

  /** Puts another map on the ball. The last one asked for wins. */
  async dress(url: string): Promise<void> {
    this.wanted = url;
    const map = await new TextureLoader().loadAsync(url);
    if (this.wanted !== url) return map.dispose();
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.surface.map?.dispose();
    this.surface.map = map;
    this.surface.needsUpdate = true;
    this.ball.visible = true;
    this.changed = true;
  }

  /** Lit by the Sun above that place, or evenly so that everything can be seen. */
  light(under: Coordinates | null): void {
    this.ambient.intensity = under ? 0.4 : 2.6;
    this.sun.intensity = under ? 3.2 : 0.6;
    this.sun.position.copy(under ? toPoint(under) : new Vector3(1, 1, 1));
    this.changed = true;
  }

  /** A line above the ground, for the path of a satellite. */
  draw(track: (Coordinates & { radius: number })[]): void {
    this.track.geometry.dispose();
    this.track.geometry = new BufferGeometry().setFromPoints(
      track.map((point) => toPoint(point, point.radius)),
    );
    this.changed = true;
  }

  /** Turns the place to the front. Without a size, the whole world is shown. */
  show(place: Coordinates, kilometres?: number, now = false): void {
    const all = this.wholeWorld();
    const distance = kilometres === undefined ? all : kilometres > 1500 ? all : Math.min(all, 2.6);
    const to = new Spherical().setFromVector3(toPoint(place, distance)).makeSafe();
    if (now || !this.controls.enableDamping) {
      this.flight = null;
      this.look(to);
      return;
    }
    const from = new Spherical().setFromVector3(this.camera.position);
    // The short way around.
    const turn = (to.theta - from.theta) / (2 * Math.PI);
    to.theta -= Math.round(turn) * 2 * Math.PI;
    this.flight = { from, to, start: performance.now() };
  }

  /** Degrees to the right and up. */
  turn(right: number, up: number): void {
    const from = new Spherical().setFromVector3(this.camera.position);
    from.theta += right * RADIANS;
    from.phi -= up * RADIANS;
    this.flight = null;
    this.look(from.makeSafe());
  }

  zoom(factor: number): void {
    const from = new Spherical().setFromVector3(this.camera.position);
    from.radius = Math.min(FARTHEST, Math.max(NEAREST, from.radius * factor));
    this.flight = null;
    this.look(from);
  }

  spot(place: Coordinates, radius = 1): Spot {
    const point = toPoint(place, radius);
    const { position } = this.camera;
    // The ball hides what lies behind its edge, unless it is high enough to look over it.
    const along = point.clone().sub(position);
    const nearest = -position.dot(along) / along.lengthSq();
    const passes = position.clone().addScaledVector(along, Math.min(1, nearest)).length();
    const { x, y } = point.project(this.camera);
    return {
      x: ((x + 1) / 2) * this.canvas.clientWidth,
      y: ((1 - y) / 2) * this.canvas.clientHeight,
      hidden: nearest < 1 && passes < 0.999,
    };
  }

  /** For whatever is drawn above the globe and has moved by itself. */
  touch(): void {
    this.changed = true;
  }

  dispose(): void {
    this.size.disconnect();
    this.controls.dispose();
    this.surface.map?.dispose();
    this.surface.dispose();
    this.ball.geometry.dispose();
    this.track.geometry.dispose();
    this.track.material.dispose();
    this.renderer.dispose();
  }

  private wholeWorld(): number {
    const narrow = Math.min(1, this.camera.aspect);
    const half = Math.atan(Math.tan((VIEW / 2) * RADIANS) * narrow);
    return Math.min(FARTHEST, 1.12 / Math.sin(half));
  }

  private look(from: Spherical): void {
    this.camera.position.setFromSpherical(from);
    this.controls.update();
    this.changed = true;
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.changed = true;
  }

  private frame(): void {
    if (this.flight) {
      const { from, to, start } = this.flight;
      const part = Math.min(1, (performance.now() - start) / FLIGHT);
      const eased = part * part * (3 - 2 * part);
      const between = (a: number, b: number) => a + (b - a) * eased;
      this.look(
        new Spherical(
          between(from.radius, to.radius),
          between(from.phi, to.phi),
          between(from.theta, to.theta),
        ),
      );
      if (part === 1) this.flight = null;
    }
    // Close to the ground the same movement of the finger turns less.
    this.controls.rotateSpeed = Math.min(1, (this.camera.position.length() - 1) * 0.5);
    this.controls.update();
    if (!this.changed) return;
    this.changed = false;
    this.renderer.render(this.scene, this.camera);
    this.drawn();
  }
}
