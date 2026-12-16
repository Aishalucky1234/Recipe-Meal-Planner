
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { firebaseConfig } from './firebase-config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private signupUrl =
    'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='
    + firebaseConfig.apiKey;

  private loginUrl =
    'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='
    + firebaseConfig.apiKey;

  constructor(private http: HttpClient) { }

  register(email: string, password: string): Observable<any> {
    return this.http.post(this.signupUrl, {
      email: email,
      password: password,
      returnSecureToken: true
    });
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(this.loginUrl, {
      email: email,
      password: password,
      returnSecureToken: true
    });
  }

  saveUserProfile(uid: string, email: string): Observable<any> {
    const username = email.split('@')[0];

    const profileUrl =
      firebaseConfig.databaseURL + '/users/' + uid + '.json';

    return this.http.put(profileUrl, {
      uid: uid,
      email: email,
      username: username,
      createdAt: new Date().toISOString()
    });
  }

  updateProfilePicture(uid: string, imageUrl: string): Observable<any> {
    const profileUrl =
      firebaseConfig.databaseURL + '/users/' + uid + '.json';

    return this.http.patch(profileUrl, {
      profilePicture: imageUrl
    });
  }

  getUserProfile(uid: string): Observable<any> {
    const profileUrl =
      firebaseConfig.databaseURL + '/users/' + uid + '.json';

    return this.http.get(profileUrl);
  }

  // Follow a user
  followUser(followerUid: string, followedUid: string): Observable<any> {
    const databaseUrl = firebaseConfig.databaseURL + '/.json';

    const updates: any = {};

    updates['followers/' + followedUid + '/' + followerUid] = true;
    updates['following/' + followerUid + '/' + followedUid] = true;

    return this.http.patch(databaseUrl, updates);
  }

  // Unfollow a user
  unfollowUser(followerUid: string, followedUid: string): Observable<any> {
    const databaseUrl = firebaseConfig.databaseURL + '/.json';

    const updates: any = {};

    updates['followers/' + followedUid + '/' + followerUid] = null;
    updates['following/' + followerUid + '/' + followedUid] = null;

    return this.http.patch(databaseUrl, updates);
  }

  // Get followers
  getFollowers(uid: string): Observable<any> {
    const url =
      firebaseConfig.databaseURL + '/followers/' + uid + '.json';

    return this.http.get(url);
  }

  // Get following
  getFollowing(uid: string): Observable<any> {
    const url =
      firebaseConfig.databaseURL + '/following/' + uid + '.json';

    return this.http.get(url);
  }




  // Check if the user is logged in
isLoggedIn(): boolean {
  return !!localStorage.getItem('userUID') &&
         !!localStorage.getItem('idToken');
}

// Log out the current user
logout(): void {
  localStorage.removeItem('userUID');
  localStorage.removeItem('idToken');
}

// Get the current user's ID
getCurrentUserId(): string | null {
  return localStorage.getItem('userUID');
}

}
