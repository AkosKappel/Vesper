import { httpResource } from '@angular/common/http';
import { Place } from '../place/place';

export interface FoundPlace extends Place {
  id: number;
  /** Region and country, to tell places of the same name apart. */
  area: string;
}

export function placeSearchResource(query: () => string, language: () => string) {
  return httpResource<FoundPlace[]>(
    () =>
      query().length < 2
        ? undefined
        : {
            url: 'https://geocoding-api.open-meteo.com/v1/search',
            params: { name: query(), count: 6, language: language() },
          },
    { parse: parsePlaces },
  );
}

interface Result {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  admin1?: string;
  country?: string;
}

export function parsePlaces(answer: unknown): FoundPlace[] {
  const { results = [] } = answer as { results?: Result[] };
  return results.flatMap(({ id, name, latitude, longitude, timezone, admin1, country }) =>
    timezone
      ? [
          {
            id,
            name,
            latitude,
            longitude,
            timeZone: timezone,
            area: [admin1, country].filter(Boolean).join(', '),
          },
        ]
      : [],
  );
}
