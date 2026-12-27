import { findEvents } from './events';
import { findPasses } from './passes';
import { findNights } from './nights';

const CALCULATIONS = { passes: findPasses, nights: findNights, events: findEvents };
export type Calculations = typeof CALCULATIONS;

addEventListener('message', ({ data: { name, request } }) => {
  postMessage(CALCULATIONS[name as keyof Calculations](request));
});
