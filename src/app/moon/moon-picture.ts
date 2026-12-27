import { afterRenderEffect, Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { moonView } from '../sky/moon';
import { Coordinates } from '../sky/night';

const SIZE = 480;
/** The night side is faintly lit by the Earth. */
const EARTHLIGHT = 0.045;

/**
 * The Moon as it hangs in the sky of the place: a map of its surface by NASA, put on a ball and lit
 * by the Sun. Decorative, the words beside it say what matters.
 */
@Component({
  selector: 'app-moon-picture',
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `<canvas
    #canvas
    width="${SIZE}"
    height="${SIZE}"
    class="size-full transition-opacity duration-700"
    [class.opacity-0]="!surface()"
  ></canvas>`,
})
export class MoonPicture {
  readonly time = input.required<Date>();
  readonly place = input.required<Coordinates>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly surface = signal<ImageData | null>(null);

  constructor() {
    const image = new Image();
    image.onload = () => {
      const { naturalWidth: width, naturalHeight: height } = image;
      const context = new OffscreenCanvas(width, height).getContext('2d')!;
      context.drawImage(image, 0, 0);
      this.surface.set(context.getImageData(0, 0, width, height));
    };
    image.src = 'moon.webp';

    afterRenderEffect(() => {
      const surface = this.surface();
      const context = surface && this.canvas().nativeElement.getContext('2d');
      if (context) context.putImageData(paint(surface, this.time(), this.place()), 0, 0);
    });
  }
}

function paint(surface: ImageData, time: Date, place: Coordinates): ImageData {
  const { light, toMap } = moonView(time, place);
  const picture = new ImageData(SIZE, SIZE);
  const radius = SIZE / 2 - 1;
  for (let row = 0; row < SIZE; row++) {
    for (let column = 0; column < SIZE; column++) {
      const x = (column + 0.5 - SIZE / 2) / radius;
      const y = (SIZE / 2 - row - 0.5) / radius;
      const edge = (1 - Math.hypot(x, y)) * radius;
      if (edge < -1) continue;

      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      const { latitude, longitude } = toMap(x, y, z);
      const mapX = Math.floor(((longitude + 180) / 360) * surface.width) % surface.width;
      const mapY = Math.min(
        surface.height - 1,
        Math.floor(((90 - latitude) / 180) * surface.height),
      );
      const from = (mapY * surface.width + mapX) * 4;

      // The real Moon is nearly as bright at its edge as in the middle, so light rises quickly.
      const slope = x * light[0] + y * light[1] + z * light[2];
      const shine = EARTHLIGHT + Math.min(1, Math.max(0, slope * 2.2)) ** 0.8;
      const to = (row * SIZE + column) * 4;
      for (let color = 0; color < 3; color++) {
        picture.data[to + color] = surface.data[from + color] * shine;
      }
      picture.data[to + 3] = Math.min(1, edge + 1) * 255;
    }
  }
  return picture;
}
