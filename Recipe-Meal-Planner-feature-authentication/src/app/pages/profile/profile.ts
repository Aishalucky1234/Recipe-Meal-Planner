
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../shared/services/auth.service';
import { RecipeService } from '../../shared/services/recipe.service';
import { Recipe } from '../../shared/models/recipe.model';

@Component({
  selector: 'app-profile',
  standalone: false,
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  username = '';
  email = '';
  profilePicture = '';
  imageUrl = '';

  errorMessage = '';
  successMessage = '';

  uid = '';
  selectedFile: File | null = null;

  followers: any[] = [];
  following: any[] = [];

  recipes: Recipe[] = [];

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private recipeService: RecipeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.uid = localStorage.getItem('userUID') || '';

    if (this.uid) {
      this.loadProfile();
      this.loadFollowers();
      this.loadFollowing();
      this.loadMyRecipes();
    } else {
      this.errorMessage = 'Please log in to view your profile.';
    }
  }

  // Load current user's profile
  loadProfile() {
    this.authService.getUserProfile(this.uid).subscribe({
      next: (data) => {
        if (data) {
          this.username = data.username || '';
          this.email = data.email || '';
          this.profilePicture = data.profilePicture || '';
          this.imageUrl = this.profilePicture;
        }

        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load your profile.';
        this.cdr.markForCheck();
      }
    });
  }

  // Load current user's recipes
  loadMyRecipes() {
    this.recipeService.getUserRecipes(this.uid).subscribe({
      next: (data) => {
        this.recipes = data;
        console.log('My profile recipes:', this.recipes);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.log('Recipes loading error:', error);
        this.cdr.markForCheck();
      }
    });
  }

  // Load followers
  loadFollowers() {
    this.authService.getFollowers(this.uid).subscribe({
      next: (data) => {
        this.followers = [];

        if (data) {
          const followerIds = Object.keys(data);

          followerIds.forEach((followerId) => {
            this.authService.getUserProfile(followerId).subscribe({
              next: (user) => {
                if (user) {
                  this.followers.push(user);
                  this.cdr.markForCheck();
                }
              },
              error: (error) => {
                console.log('Could not load follower:', error);
              }
            });
          });
        }

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.log('Followers loading error:', error);
      }
    });
  }

  // Load following
  loadFollowing() {
    this.authService.getFollowing(this.uid).subscribe({
      next: (data) => {
        this.following = [];

        if (data) {
          const followingIds = Object.keys(data);

          followingIds.forEach((userId) => {
            this.authService.getUserProfile(userId).subscribe({
              next: (user) => {
                if (user) {
                  this.following.push(user);
                  this.cdr.markForCheck();
                }
              },
              error: (error) => {
                console.log('Could not load followed user:', error);
              }
            });
          });
        }

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.log('Following loading error:', error);
      }
    });
  }

  // Select a new profile picture
  onFileSelected(event: any) {
    const file = event.target.files[0];

    this.errorMessage = '';
    this.successMessage = '';

    if (!file) {
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.errorMessage = 'Please select a JPG, PNG, or WebP image.';
      event.target.value = '';
      this.cdr.markForCheck();
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      this.errorMessage = 'Image size must be less than 2 MB.';
      event.target.value = '';
      this.cdr.markForCheck();
      return;
    }

    this.selectedFile = file;
    this.uploadProfilePicture();

    event.target.value = '';
  }

  // Upload profile picture to Cloudinary
  uploadProfilePicture() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.uid || !this.selectedFile) {
      this.errorMessage = 'Please log in and choose a picture.';
      return;
    }

    const formData = new FormData();

    formData.append('file', this.selectedFile);
    formData.append('upload_preset', 'freshbite_profile_pictures');

    this.http.post<any>(
      'https://api.cloudinary.com/v1_1/mxtvn5gx/image/upload',
      formData
    ).subscribe({
      next: (response) => {

        this.authService.updateProfilePicture(
          this.uid,
          response.secure_url
        ).subscribe({
          next: () => {
            this.profilePicture = response.secure_url;
            this.imageUrl = response.secure_url;

            this.successMessage =
              'Profile picture updated successfully!';

            this.selectedFile = null;
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.errorMessage =
              'Image uploaded, but profile saving failed.';

            console.log('Profile saving error:', error);
            this.cdr.markForCheck();
          }
        });

      },
      error: (error) => {
        this.errorMessage = 'Image upload failed. Please try again.';

        console.log('Image upload error:', error);
        this.cdr.markForCheck();
      }
    });
  }
}
