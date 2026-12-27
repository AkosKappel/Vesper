import { Component, computed, inject, input } from '@angular/core';
import { Weather } from '../data/weather';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Span } from '../sky/night';
import { weatherHours } from '../sky/weather-hours';
import { clock, weatherText } from '../sky/words';

const round = (value: number | null) => (value === null ? null : Math.round(value) || 0);

/** The weather for being outside at night, first in words, then by the hour. */
@Component({
  imports: [Icon],
  selector: 'app-night-weather',
  templateUrl: './night-weather.html',
})
export class NightWeather {
  readonly night = input.required<Span>();
  readonly now = input.required<Date>();
  readonly timeZone = input.required<string>();
  readonly weather = input.required<Weather | undefined>();

  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().weather);
  /** Beside the coming nights there is room for the hours. */
  protected readonly wide = innerWidth >= 1024;

  private readonly hours = computed(() => {
    const weather = this.weather();
    return weather ? weatherHours(weather, this.night(), this.now()) : [];
  });
  protected readonly summary = computed(() =>
    weatherText(this.hours(), this.timeZone(), this.messages()),
  );
  protected readonly rows = computed(() =>
    this.hours().map((hour) => ({
      time: clock(hour.time, this.timeZone()),
      clouds: round(hour.clouds),
      layers: [hour.high ?? 0, hour.middle ?? 0, hour.low ?? 0],
      layersText: this.text().layers(hour.low ?? 0, hour.middle ?? 0, hour.high ?? 0),
      feelsLike: round(hour.feelsLike),
      wind: round(hour.wind),
      rain: round(hour.rain),
    })),
  );
}
