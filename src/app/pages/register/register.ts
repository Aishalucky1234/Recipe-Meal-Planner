
import { Component, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  registerForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(6)
    ])
  });

  successMessage = '';
  errorMessage = '';
  isLoading = false;
  showSuccessScreen = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onRegister() {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    if (this.isLoading) {
      return;
    }

    const email = (this.registerForm.value.email || '').trim();
    const password = this.registerForm.value.password || '';

    this.isLoading = true;

    this.authService.register(email, password).subscribe({
      next: (response) => {

        this.authService.saveUserProfile(
          response.localId,
          email
        ).subscribe({
          next: () => {
            this.isLoading = false;

            localStorage.setItem('userUID', response.localId);

            this.successMessage =
              'Your account has been created successfully! Welcome to FreshBite.';

            this.showSuccessScreen = true;
            this.registerForm.reset();

            this.cdr.markForCheck();

            setTimeout(() => {
              this.router.navigate(['/home']);
            }, 7000);
          },

          error: (profileError) => {
            this.isLoading = false;

            this.errorMessage =
              'Your account was created, but we could not save your profile. Please try again.';

            console.log('Profile saving error:', profileError);
            this.cdr.markForCheck();
          }
        });

      },

      error: (error) => {
        this.isLoading = false;

        const errorCode = String(
          error.error?.error?.message ||
          error.error?.message ||
          ''
        ).toUpperCase();

        if (errorCode.includes('EMAIL_EXISTS')) {
          this.errorMessage =
            'This email is already registered. Please log in instead.';
        }
        else if (errorCode.includes('WEAK_PASSWORD')) {
          this.errorMessage =
            'Your password is too weak. Please use at least 6 characters.';
        }
        else {
          this.errorMessage =
            'Registration failed. Please try again.';
        }

        this.cdr.markForCheck();
        console.log('Registration error:', error);
      }
    });
  }
}
