
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../shared/services/auth.service';
import { firebaseConfig } from '../../shared/services/firebase-config';

@Component({
  selector: 'app-users',
  standalone: false,
  templateUrl: './users.html',
  styleUrl: './users.less'
})
export class Users implements OnInit {

  currentUid = '';
  users: any[] = [];
  followingIds: { [key: string]: boolean } = {};

  searchText = '';
  isLoading = false;
  updatingUserId = '';

  errorMessage = '';
  successMessage = '';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.currentUid = localStorage.getItem('userUID') || '';

    if (!this.currentUid) {
      this.errorMessage = 'Please log in to discover users.';
      return;
    }

    this.loadUsers();
  }

  // Load all registered users and the current user's following list
  loadUsers() {
    this.isLoading = true;
    this.errorMessage = '';

    const usersUrl = firebaseConfig.databaseURL + '/users.json';

    this.http.get<any>(usersUrl).subscribe({
      next: (data) => {
        this.users = [];

        if (data) {
          Object.keys(data).forEach((uid) => {
            if (uid !== this.currentUid) {
              this.users.push({
                uid: uid,
                ...data[uid]
              });
            }
          });
        }

        this.loadFollowingStatus();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Could not load users. Please try again.';
        console.log('Users loading error:', error);
        this.cdr.markForCheck();
      }
    });
  }

  // Check which users the current user already follows
  loadFollowingStatus() {
    this.authService.getFollowing(this.currentUid).subscribe({
      next: (data) => {
        this.followingIds = data || {};
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Could not load following information.';
        console.log('Following status error:', error);
        this.cdr.markForCheck();
      }
    });
  }

  // Follow or unfollow a user
  toggleFollow(user: any) {
    if (!this.currentUid || !user.uid) {
      return;
    }

    if (user.uid === this.currentUid || this.updatingUserId) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.updatingUserId = user.uid;

    const alreadyFollowing = !!this.followingIds[user.uid];

    const request = alreadyFollowing
      ? this.authService.unfollowUser(this.currentUid, user.uid)
      : this.authService.followUser(this.currentUid, user.uid);

    request.subscribe({
      next: () => {
        if (alreadyFollowing) {
          delete this.followingIds[user.uid];
          this.successMessage = 'You unfollowed ' + user.username + '.';
        } else {
          this.followingIds[user.uid] = true;
          this.successMessage = 'You are now following ' + user.username + '!';
        }

        this.updatingUserId = '';
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.updatingUserId = '';
        this.errorMessage = 'Something went wrong. Please try again.';
        console.log('Follow/Unfollow error:', error);
        this.cdr.markForCheck();
      }
    });
  }

  // Filter users by username or email
  get filteredUsers(): any[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.users;
    }

    return this.users.filter((user) =>
      (user.username || '').toLowerCase().includes(search) ||
      (user.email || '').toLowerCase().includes(search)
    );
  }

}
