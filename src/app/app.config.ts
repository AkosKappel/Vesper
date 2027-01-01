import { provideHttpClient } from '@angular/common/http';
import {
  ApplicationConfig,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withInMemoryScrolling,
  withNavigationErrorHandler,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { reloadForNewVersion } from './new-version';
import { enableOffline } from './offline';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    // Not awaited: the app starts without it.
    provideAppInitializer(() => void enableOffline()),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      withPreloading(PreloadAllModules),
      withNavigationErrorHandler(({ error, url }) => void reloadForNewVersion(error, url)),
      withViewTransitions({
        skipInitialTransition: true,
        // Only a change of page fades, not one of the place or the time.
        onViewTransitionCreated: ({ transition, from, to }) => {
          if (from.firstChild?.routeConfig === to.firstChild?.routeConfig) {
            transition.skipTransition();
          }
        },
      }),
    ),
  ],
};
