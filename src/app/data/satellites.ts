import { httpResource } from '@angular/common/http';
import { SatelliteData } from '../sky/satellite';

/** Checked by the Worker, which is part of this app. */
export function satelliteResource(wanted = () => true) {
  return httpResource<SatelliteData>(() => (wanted() ? '/api/satellites' : undefined));
}
