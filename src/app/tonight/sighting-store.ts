import { Injectable, signal } from '@angular/core';
import { isSamePass, Pass } from '../sky/pass';
import { recall, remember } from '../storage';

const KEY = 'sightings';

export interface Sighting {
  /** The pass's id. */
  id: string;
  satellite: number;
  name: string;
  train?: number;
  time: string;
  /** Null when the device's location was used. */
  place: string | null;
  timeZone: string;
}

/** Passes the visitor has seen, newest first. Kept in this browser only. */
@Injectable({ providedIn: 'root' })
export class SightingStore {
  private readonly list = signal<Sighting[]>(read());
  readonly all = this.list.asReadonly();

  has({ id }: Pass): boolean {
    return this.list().some((sighting) => isSamePass(sighting.id, id));
  }

  add(pass: Pass, place: { name: string | null; timeZone: string }): void {
    if (this.has(pass)) return;
    const { id, satellite, name, train, start } = pass;
    const time = start.time.toISOString();
    this.save([
      { id, satellite, name, train, time, place: place.name, timeZone: place.timeZone },
      ...this.list(),
    ]);
  }

  remove({ id }: Sighting): void {
    this.save(this.list().filter((sighting) => sighting.id !== id));
  }

  private save(sightings: Sighting[]): void {
    this.list.set(sightings);
    remember(KEY, JSON.stringify(sightings));
  }
}

function read(): Sighting[] {
  try {
    const saved: unknown = JSON.parse(recall(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((item) => item?.id && Date.parse(item.time)) : [];
  } catch {
    return [];
  }
}
