import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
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
    ? router.createUrlTree([`/${routeConfig!.path}`], {
        queryParams: { ...queryParams, ...toParams(last) },
      })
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
  {
    path: 'moon',
    loadComponent: () => import('./moon/moon').then(({ Moon }) => Moon),
    canActivate: [placeGuard],
  },
  {
    path: 'asteroids',
    loadComponent: () => import('./asteroids/asteroids').then(({ AsteroidPage }) => AsteroidPage),
    canActivate: [placeGuard],
  },
  {
    path: 'crossings',
    loadComponent: () => import('./crossings/crossings').then(({ Crossings }) => Crossings),
    canActivate: [placeGuard],
  },
  {
    path: 'light',
    loadComponent: () => import('./light/light-finder').then(({ LightFinder }) => LightFinder),
    canActivate: [placeGuard],
  },
  {
    path: 'eclipses',
    loadComponent: () => import('./eclipse/eclipses').then(({ Eclipses }) => Eclipses),
    canActivate: [placeGuard],
  },
  {
    path: 'explore',
    loadComponent: () => import('./explore/explore').then(({ Explore }) => Explore),
  },
  {
    path: 'explore/planets',
    loadComponent: () => import('./explore/planets').then(({ Planets }) => Planets),
  },
  { path: 'about', loadComponent: () => import('./about/about').then(({ About }) => About) },
  {
    path: 'place',
    loadComponent: () => import('./place/choose-place').then(({ ChoosePlace }) => ChoosePlace),
  },
  { path: '**', redirectTo: '' },
];
