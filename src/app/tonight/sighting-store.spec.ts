import { TestBed } from '@angular/core/testing';
import { testPass } from '../testing';
import { SightingStore } from './sighting-store';

const PLACE = { name: 'Bratislava', timeZone: 'Europe/Bratislava' };

describe('SightingStore', () => {
  const open = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(SightingStore);
  };
  beforeEach(() => localStorage.clear());

  it('remembers a pass once, although newer orbits move it by a minute', () => {
    const store = open();
    store.add(testPass({ id: '25544-1000' }), PLACE);
    store.add(testPass({ id: '25544-1001' }), PLACE);
    store.add(testPass({ id: '25544-1100' }), PLACE);

    expect(
      open()
        .all()
        .map(({ id }) => id),
    ).toEqual(['25544-1100', '25544-1000']);
  });

  it('forgets on request and survives damaged storage', () => {
    const store = open();
    store.add(testPass({ id: '25544-1000' }), PLACE);
    store.remove(store.all()[0]);
    expect(open().all()).toEqual([]);

    localStorage.setItem('sightings', '{broken');
    expect(open().all()).toEqual([]);
  });
});
