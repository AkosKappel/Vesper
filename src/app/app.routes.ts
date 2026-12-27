import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { ChoosePlace } from './place/choose-place';
import { fromParams, recentPlaces, rememberPlace, toParams } from './place/place';
import { Tonight } from './tonight/tonight';

/** The address holds the place. Without one, the last place is used. A damaged one leads to the search. */
const placeGuard: CanActivateFn = ({ queryParams }) => {
  const router = inject(Router);
  const place = fromParams(queryParams);
  if (place) {
    rememberPlace(place);
    return true;
  }
  const last = 'lat' in queryParams ? null : recentPlaces()[0];
  return last
    ? router.createUrlTree(['/'], { queryParams: toParams(last) })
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
  { path: 'place', component: ChoosePlace },
  { path: '**', redirectTo: '' },
];
