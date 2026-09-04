import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ThemeService } from "../../shared/services/theme.service";
import {AuthService} from "../../shared/services/auth.service";

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  currentLang: string = 'fr';

  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  isLoading: boolean = false;
  errorMessage: string | null = null;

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

    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(passwordPattern)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (password && confirmPassword && password !== confirmPassword) {
      control.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  switchLang(lang: string): void {
    this.currentLang = lang;
    this.translate.use(lang);
  }

  toggleShowPassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleShowConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    const payload = {
      email: this.registerForm.value.email,
      password: this.registerForm.value.password
    };

    this.authService.signup(payload).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response?.access_token) {
          localStorage.setItem('access_token', response.access_token);
        }
        this.router.navigate(['/builder']);
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 409) {
          this.errorMessage = this.translate.instant('AUTH.EMAIL_ALREADY_EXISTS');
        } else {
          this.errorMessage = err.error?.message || this.translate.instant('AUTH.GENERIC_ERROR');
        }
      }
    });
  }
}
