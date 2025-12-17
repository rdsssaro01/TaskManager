import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { User, LoginCredentials } from '../models/interfaces';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentUser = signal<User | null>(null);
    private isAuthenticated = signal<boolean>(false);

    readonly user = computed(() => this.currentUser());
    readonly loggedIn = computed(() => this.isAuthenticated());

    constructor(private router: Router) {
        // Check if user is already logged in (from localStorage)
        this.checkStoredAuth();
    }

    private checkStoredAuth(): void {
        if (typeof window !== 'undefined') {
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) {
                try {
                    const user = JSON.parse(storedUser);
                    this.currentUser.set(user);
                    this.isAuthenticated.set(true);
                } catch {
                    localStorage.removeItem('currentUser');
                }
            }
        }
    }

    login(credentials: LoginCredentials): Promise<boolean> {
        return new Promise((resolve) => {
            // Simulated login - in real app, this would call an API
            setTimeout(() => {
                if (credentials.username && credentials.password) {
                    const user: User = {
                        id: 'EMPC001',
                        username: credentials.username,
                        name: 'ELanchezhian S',
                        role: 'Head'
                    };

                    this.currentUser.set(user);
                    this.isAuthenticated.set(true);

                    if (typeof window !== 'undefined') {
                        localStorage.setItem('currentUser', JSON.stringify(user));
                    }

                    resolve(true);
                } else {
                    resolve(false);
                }
            }, 500);
        });
    }

    logout(): void {
        this.currentUser.set(null);
        this.isAuthenticated.set(false);

        if (typeof window !== 'undefined') {
            localStorage.removeItem('currentUser');
        }

        this.router.navigate(['/login']);
    }

    getUserDisplayName(): string {
        const user = this.currentUser();
        return user ? user.name : '';
    }

    getUserId(): string {
        const user = this.currentUser();
        return user ? user.id : '';
    }

    getUserRole(): string {
        const user = this.currentUser();
        return user ? user.role : '';
    }
}
