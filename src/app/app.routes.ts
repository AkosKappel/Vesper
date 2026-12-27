import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { ChoosePlace } from './place/choose-place';
import { fromParams, recentPlaces, rememberPlace, toParams } from './place/place';
import { Tonight } from './tonight/tonight';

/** The address holds the place. Without one, the last place is used. A damaged one leads to the search. */
const placeGuard: CanActivateFn = ({ queryParams, routeConfig }) => {
  const router = inject(Router);
  const place = fromParams(queryParams);
  if (place) {
    rememberPlace(place);
    return true;
  }
  const last = 'lat' in queryParams ? null : recentPlaces()[0];
  return last
    ? router.createUrlTree([`/${routeConfig!.path}`], { queryParams: toParams(last) })
    : router.createUrlTree(['/place']);
};

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: Tonight,
    canActivate: [placeGuard],
    runGuardsAndResolvers: 'always',
  },
  {
    path: 'sky',
    loadComponent: () => import('./sky-map/sky-map').then(({ SkyMap }) => SkyMap),
    canActivate: [placeGuard],
  },
  { path: 'place', component: ChoosePlace },
  { path: '**', redirectTo: '' },
];
