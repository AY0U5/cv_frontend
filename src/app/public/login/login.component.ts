import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Router } from '@angular/router';
import { TranslateService } from "@ngx-translate/core";
import { ThemeService } from "../../shared/services/theme.service";
import {AuthService} from "../../shared/services/auth.service";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;
  resetPasswordForm: FormGroup;

  currentLang: string = 'fr';
  isForgotPasswordMode: boolean = false;
  resetStep: 1 | 2 = 1; // Étape 1: Demande du code / Étape 2: Saisie du code + nouveau mot de passe
  showPassword: boolean = false;

  isLoading: boolean = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private translate: TranslateService,
    private authService: AuthService,
    private router: Router,
    public themeService: ThemeService
  ) {
    this.translate.setDefaultLang('fr');
    this.translate.use('fr');
    this.currentLang = this.translate.currentLang || 'fr';

    const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });

    this.resetPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      code: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      new_password: ['', [Validators.required, Validators.pattern(passwordPattern)]]
    });
  }

  toggleShowPassword(): void {
    this.showPassword = !this.showPassword;
  }

  switchLang(lang: string): void {
    this.currentLang = lang;
    this.translate.use(lang);
  }

  toggleForgotPassword(): void {
    this.isForgotPasswordMode = !this.isForgotPasswordMode;
    this.resetStep = 1;
    this.errorMessage = null;
    this.successMessage = null;

    // Transférer l'email saisi vers le formulaire de réinitialisation si présent
    const emailValue = this.loginForm.get('email')?.value;
    if (emailValue) {
      this.resetPasswordForm.patchValue({ email: emailValue });
    }
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.authService.signin(this.loginForm.value).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response?.access_token) {
          localStorage.setItem('access_token', response.access_token);
        }
        this.router.navigate(['/builder']);
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) {
          this.errorMessage = this.translate.instant('AUTH.INVALID_CREDENTIALS');
        } else {
          this.errorMessage = err.error?.message || this.translate.instant('AUTH.GENERIC_ERROR');
        }
      }
    });
  }

  // --- Étape 1 : Demande d'envoi du code à 6 chiffres par e-mail ---
  onRequestResetCode(): void {
    const emailControl = this.resetPasswordForm.get('email');
    if (!emailControl?.value || emailControl.invalid) {
      emailControl?.markAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.authService.forgotPassword(emailControl.value).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.resetStep = 2; // Passer à l'étape de saisie du code
        this.successMessage = this.translate.instant('AUTH.RESET_CODE_SENT');

        // Mode développement : pré-remplir le code si renvoyé par le backend
        if (response?.reset_code) {
          this.resetPasswordForm.patchValue({ code: response.reset_code });
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || this.translate.instant('AUTH.GENERIC_ERROR');
      }
    });
  }

  // --- Étape 2 : Confirmation du code et enregistrement du nouveau mot de passe ---
  onConfirmResetPassword(): void {
    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.authService.resetPassword(this.resetPasswordForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = this.translate.instant('AUTH.PASSWORD_RESET_SUCCESS');
        setTimeout(() => {
          this.isForgotPasswordMode = false;
          this.resetStep = 1;
          this.successMessage = null;
        }, 2000);
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 400) {
          this.errorMessage = this.translate.instant('AUTH.INVALID_RESET_CODE');
        } else {
          this.errorMessage = err.error?.message || this.translate.instant('AUTH.GENERIC_ERROR');
        }
      }
    });
  }
}
