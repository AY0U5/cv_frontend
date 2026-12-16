import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {

    // 1. Récupération du jeton (Uniquement côté navigateur pour supporter le SSR)
    let token = null;
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('access_token');
    }

    // 2. Cloner la requête pour injecter l'en-tête d'autorisation
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    // 3. Gestion globale des erreurs HTTP (ex: redirection si 401)
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Nettoyage du token invalide
          if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem('access_token');
          }
          // Redirection vers la page de connexion
          this.router.navigate(['/sign-in']);
        }
        return throwError(() => error);
      })
    );
  }
}
