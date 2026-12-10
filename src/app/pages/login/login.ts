
import { Component, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  loginForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    password: new FormControl('', [
      Validators.required
    ])
  });

  successMessage = '';
  errorMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onLogin() {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    if (this.isLoading) {
      return;
    }

    const email = (this.loginForm.value.email || '').trim();
    const password = this.loginForm.value.password || '';

    this.isLoading = true;

    this.authService.login(email, password).subscribe({
      next: (response) => {

        this.isLoading = false;

        // Save the logged-in user's ID and Firebase authentication token
        localStorage.setItem('userUID', response.localId);
        localStorage.setItem('idToken', response.idToken);

        this.authService.getUserProfile(response.localId).subscribe({
          next: (profile) => {

            if (!profile) {
              this.authService.saveUserProfile(
                response.localId,
                response.email
              ).subscribe({
                next: () => {
                  console.log('User profile created successfully');
                },
                error: (error) => {
                  console.log('Profile creation error:', error);
                }
              });
            }

          },
          error: (error) => {
            console.log('Profile loading error:', error);
          }
        });

        this.successMessage =
          'Yay! Welcome back to FreshBite. We are happy to have you!';

        this.loginForm.reset();
        this.cdr.markForCheck();

        setTimeout(() => {
          this.router.navigate(['/home']);
        }, 2000);
      },

      error: (error) => {
        this.isLoading = false;

        const errorCode = String(
          error.error?.error?.message || ''
        ).toUpperCase();

        if (
          errorCode.includes('INVALID_LOGIN_CREDENTIALS') ||
          errorCode.includes('INVALID_PASSWORD') ||
          errorCode.includes('EMAIL_NOT_FOUND')
        ) {
          this.errorMessage =
            'Incorrect email or password. Please try again.';
        }
        else {
          this.errorMessage = 'Login failed. Please try again.';
        }

        this.cdr.markForCheck();
        console.log('Login error:', error);
      }
    });
  }
}
