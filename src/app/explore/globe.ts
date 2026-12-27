import {
  AdditiveBlending,
  AmbientLight,
  Color,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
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
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { OVAL } from '../data/aurora-oval';
import type { Coordinates } from '../sky/night';

const RADIANS = Math.PI / 180;
const VIEW = 35;
const NEAREST = 1.45;
const FARTHEST = 9;
/** Of a turn to another place, in milliseconds. */
const FLIGHT = 900;
/** Of the Earth's shadow, in radii. */
const SHADOW = 1.8;
const IN_SUNLIGHT = new Color('#ff9a4d').toArray();
const IN_SHADOW = new Color('#6f7fe0').toArray();
const CITY_LIGHTS = '#ffce8f';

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

/** Lets a surface glow only where the Sun is down. */
function atNight(material: MeshLambertMaterial): MeshLambertMaterial {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      totalEmissiveRadiance *= 1.0 - smoothstep(-0.2, 0.05, dot(normal, directionalLights[0].direction));`,
    );
  };
  return material;
}

/** A tube of faint light that ends in nothing. A little wider than the world, not to cut into it. */
function shadowTube() {
  const geometry = new CylinderGeometry(1.004, 1.004, SHADOW, 96, 1, true);
  const color = new Color('#6f7fe0').toArray();
  const heights = geometry.getAttribute('position');
  const colors = Array.from({ length: heights.count }, (_, index) => [
    ...color,
    heights.getY(index) < 0 ? 0.2 : 0,
  ]);
  geometry.setAttribute('color', new Float32BufferAttribute(colors.flat(), 4));
  return new Mesh(
    geometry,
    new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
    }),
  );
}

/** A world to turn. Knows nothing of Angular, and everything about three.js stays in here. */
export class Globe {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(VIEW, 1, 0.1, 50);
  private readonly controls: OrbitControls;
  private readonly surface = atNight(new MeshLambertMaterial());
  private readonly ambient = new AmbientLight();
  private readonly sun = new DirectionalLight();
  private readonly track = new Line2(
    new LineGeometry(),
    new LineMaterial({ linewidth: 2, vertexColors: true }),
  );
  private readonly polarLights = new Mesh(
    new SphereGeometry(1.015, 96, 64),
    atNight(
      new MeshLambertMaterial({
        color: 'black',
        emissive: '#4dffa0',
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  private readonly shadow = shadowTube();
  private readonly ball = new Mesh(new SphereGeometry(1, 128, 64), this.surface);
  private readonly size: ResizeObserver;

  private flight: { from: Spherical; to: Spherical; start: number } | null = null;
  /** Drawn only after a change, so that a still globe costs nothing. */
  private changed = true;
  private wanted = '';
  private sunlit = false;
  private cities = true;

  /** Throws where the browser has no WebGL. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly drawn: () => void,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.scene.add(this.ball, this.ambient, this.sun, this.track, this.polarLights, this.shadow);
    for (const part of [this.ball, this.track, this.polarLights, this.shadow]) part.visible = false;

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

  /** Puts another map on the ball, with lights for its night. The last one asked for wins. */
  async dress(url: string, lightsUrl?: string): Promise<void> {
    this.wanted = url;
    const loader = new TextureLoader();
    const [map, lights] = await Promise.all([
      loader.loadAsync(url),
      // The globe is worth seeing without them too.
      lightsUrl ? loader.loadAsync(lightsUrl).catch(() => null) : null,
    ]);
    if (this.wanted !== url) {
      map.dispose();
      lights?.dispose();
      return;
    }
    for (const texture of [map, lights]) {
      if (!texture) continue;
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    }
    this.surface.map?.dispose();
    this.surface.emissiveMap?.dispose();
    this.surface.map = map;
    this.surface.emissiveMap = lights;
    this.lightCities();
    this.surface.needsUpdate = true;
    this.ball.visible = true;
    this.changed = true;
  }

  /** Lit by the Sun above that place, or evenly so that everything can be seen. */
  light(under: Coordinates | null): void {
    this.sunlit = !!under;
    this.ambient.intensity = under ? 0.3 : 2.6;
    this.sun.intensity = under ? 3.2 : 0.6;
    this.sun.position.copy(under ? toPoint(under) : new Vector3(1, 1, 1));
    this.lightCities();
    const away = this.sun.position.clone().normalize().negate();
    this.shadow.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), away);
    this.shadow.position.copy(away).multiplyScalar(SHADOW / 2);
    this.changed = true;
  }

  /** The lights of towns, where it is night. */
  showCities(shown: boolean): void {
    this.cities = shown;
    this.lightCities();
    this.changed = true;
  }

  /** The shadow behind the world, to see what flies into it. */
  showShadow(shown: boolean): void {
    this.shadow.visible = shown;
    this.changed = true;
  }

  /** Strength of the polar lights for every degree, in the order of `OVAL`. */
  showPolarLights(oval: Uint8Array | null): void {
    this.polarLights.visible = !!oval;
    this.changed = true;
    if (!oval) return;
    // Faint ones are lifted, or a calm night would show nothing.
    const pixels = new Uint8Array(oval.length * 4);
    oval.forEach((strength, index) => {
      const glow = 255 * Math.min(1, strength / 50) ** 0.7;
      pixels.fill(glow, index * 4, index * 4 + 4);
    });
    const texture = new DataTexture(pixels, OVAL.width, OVAL.height);
    texture.magFilter = texture.minFilter = LinearFilter;
    texture.needsUpdate = true;
    const { material } = this.polarLights;
    material.emissiveMap?.dispose();
    material.emissiveMap = texture;
    material.needsUpdate = true;
  }

  /** A line above the ground, for the path of a satellite in sunlight and in shadow. */
  draw(track: (Coordinates & { radius: number; lit: boolean })[]): void {
    this.track.visible = track.length > 1;
    this.changed = true;
    if (!this.track.visible) return;
    this.track.geometry.dispose();
    this.track.geometry = new LineGeometry()
      .setPositions(track.flatMap((point) => toPoint(point, point.radius).toArray()))
      .setColors(track.flatMap(({ lit }) => (lit ? IN_SUNLIGHT : IN_SHADOW)));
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
    this.surface.emissiveMap?.dispose();
    this.polarLights.material.emissiveMap?.dispose();
    for (const { geometry, material } of [this.ball, this.track, this.polarLights, this.shadow]) {
      geometry.dispose();
      material.dispose();
    }
    this.renderer.dispose();
  }

  private lightCities(): void {
    this.surface.emissive.set(
      this.cities && this.sunlit && this.surface.emissiveMap ? CITY_LIGHTS : 'black',
    );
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
