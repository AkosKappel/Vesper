import { httpResource } from '@angular/common/http';
import type { Comet } from '../sky/comets';

/** Checked by the Worker, which is part of this app. */
export function cometResource() {
  return httpResource<Comet[]>(() => '/api/comets');
}
