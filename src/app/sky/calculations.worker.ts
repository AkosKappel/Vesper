import { findEvents } from './events';
import { groundTrack } from './ground-track';
import { findPasses } from './passes';
import { findNights } from './nights';

const CALCULATIONS = {
  passes: findPasses,
  nights: findNights,
  events: findEvents,
  ground: groundTrack,
};
export type Calculations = typeof CALCULATIONS;

addEventListener('message', ({ data: { name, request } }) => {
  postMessage(CALCULATIONS[name as keyof Calculations](request));
});
