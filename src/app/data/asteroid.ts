import { httpResource } from '@angular/common/http';

/** An asteroid that passes the Earth. */
export interface Asteroid {
  name: string;
  time: string;
  /** Kilometres from the centre of the Earth. */
  distance: number;
  /** Kilometres a second, seen from the Earth. */
  speed: number;
  /** Limits of the estimated diameter in metres. */
  smallest: number;
  largest: number;
}

/** The closest of this week. Checked by the Worker, which is part of this app. */
export function asteroidResource() {
  return httpResource<Asteroid[]>(() => '/api/asteroids');
}

/** All of the last month and the next two. */
export function allAsteroidsResource() {
  return httpResource<Asteroid[]>(() => '/api/asteroids/all');
}
