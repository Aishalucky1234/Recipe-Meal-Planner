import { Component } from '@angular/core';

@Component({
  selector: 'app-navbar',
  standalone: false,
  styleUrl: './navbar.less',
  templateUrl: './navbar.html',
})
export class Navbar {
  menuOpen = false;
}
