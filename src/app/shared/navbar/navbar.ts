
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  styleUrl: './navbar.less',
  templateUrl: './navbar.html',
})
export class Navbar implements OnInit {

  isLoggedIn = false;
  menuOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
  }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    this.menuOpen = false;
    this.router.navigate(['/login']);
  }
}
