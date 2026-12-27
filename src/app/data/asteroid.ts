import { httpResource } from '@angular/common/http';

/** An asteroid that passes the Earth this week. */
export interface Asteroid {
  name: string;
  time: string;
  /** Kilometres from the centre of the Earth. */
  distance: number;
  /** Limits of the estimated diameter in metres. */
  smallest: number;
  largest: number;
}

/** Checked by the Worker, which is part of this app. */
export function asteroidResource() {
  return httpResource<Asteroid[]>(() => '/api/asteroids');
}
