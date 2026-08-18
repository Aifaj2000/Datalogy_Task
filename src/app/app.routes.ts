import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tabs',
    pathMatch: 'full',
  },
  {
    path: 'tabs',
    loadComponent: () =>
      import('./tabs/tabs/tabs.page').then(m => m.TabsPage),
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./tabs/home/home.page').then(m => m.HomePage),
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./tabs/history/history.page').then(m => m.HistoryPage),
      },
      {
        path: 'earbuds-detect',
        loadComponent: () => import('./tabs/earbuds-detect/earbuds-detect.page').then( m => m.EarbudsDetectPage)
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
    ],
  },

  {
    path: '**',
    redirectTo: 'tabs',
  }
];