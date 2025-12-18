import { Routes } from '@angular/router';
import { authGuard, loginGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () => import('./pages/login/login').then(m => m.LoginComponent),
        canActivate: [loginGuard]
    },
    {
        path: '',
        loadComponent: () => import('./layouts/main-layout/main-layout').then(m => m.MainLayoutComponent),
        canActivate: [authGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardComponent)
            },
            {
                path: 'masters/employee',
                loadComponent: () => import('./pages/masters/employee/employee').then(m => m.EmployeeComponent)
            },
            {
                path: 'transaction',
                loadComponent: () => import('./pages/transaction/transaction').then(m => m.TransactionComponent)
            },
            {
                path: 'reports',
                loadComponent: () => import('./pages/reports/reports').then(m => m.ReportsComponent)
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'login'
    }
];
