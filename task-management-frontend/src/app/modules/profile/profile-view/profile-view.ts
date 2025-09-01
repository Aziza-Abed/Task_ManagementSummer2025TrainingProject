import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil, finalize } from 'rxjs';
import { UserService } from '../../../core/services/user.service';
import { User, UpdateUserRequest } from '../../../core/models/user';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-profile-view',
  templateUrl: './profile-view.html',
  styleUrls: ['./profile-view.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ProfileViewComponent implements OnInit, OnDestroy {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  private destroy$ = new Subject<void>();

  user: User | null = null;
  form!: FormGroup;
  errorMessage = '';
  loading = false;
  editMode = false;
  imageUploading = false;
  selectedImageFile: File | null = null;
  imagePreview: string | null = null;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadProfile();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  private withCacheBust(url: string | null | undefined): string | null {
    if (!url) return null;
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}t=${Date.now()}`;
  }

  loadProfile(): void {
    this.loading = true;
    this.userService.getCurrentUserProfile()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => { this.loading = false; this.cdr.markForCheck(); })
      )
      .subscribe({
        next: (user) => {
          this.user = user;
          this.form.patchValue({
            username: user.username,
            email: user.email
          });

          this.imagePreview = this.withCacheBust(user.profilePicture);

          this.cdr.markForCheck();
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to load profile';
          this.snackBar.open('Failed to load profile', 'Close', { duration: 5000 });
          this.cdr.markForCheck();
        }
      });
  }

  enableEdit(): void {
    this.editMode = true;
    this.errorMessage = '';
  }

  onImageSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;


    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      this.snackBar.open('Please select a valid image file (JPG, PNG, GIF, WebP)', 'Close', {
        duration: 5000,
        panelClass: ['error-snackbar']
      });
      this.resetFileInput();
      return;
    }


    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      this.snackBar.open(`Image size (${sizeMB}MB) exceeds the 5MB limit`, 'Close', {
        duration: 5000,
        panelClass: ['error-snackbar']
      });
      this.resetFileInput();
      return;
    }


    this.validateImageDimensions(file).then(isValid => {
      if (!isValid) {
        this.snackBar.open('Image dimensions too large. Please use an image smaller than 4000x4000 pixels.', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.resetFileInput();
        return;
      }

      this.selectedImageFile = file;


      const reader = new FileReader();
      reader.onload = (e) => {
      this.imagePreview = e.target?.result as string;
      this.cdr.markForCheck();
      };
      reader.onerror = () => {
        this.snackBar.open('Error reading the selected file', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.resetFileInput();
      };
      reader.readAsDataURL(file);
    }).catch(() => {
      this.snackBar.open('Error validating the selected image', 'Close', {
        duration: 5000,
        panelClass: ['error-snackbar']
      });
      this.resetFileInput();
    });
  }

  private resetFileInput(): void {
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
    this.selectedImageFile = null;
  }

  onImageError(): void {
    // If the image fails to load (e.g., 404/CORS), fall back to default avatar icon
    this.imagePreview = null;
    this.cdr.markForCheck();
  }

  private validateImageDimensions(file: File): Promise<boolean> {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        const maxDimension = 4000;
        resolve(img.width <= maxDimension && img.height <= maxDimension);
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };

      img.src = url;
    });
  }

  private uploadImageWithRetry(file: File, updatedUser: User): void {
    this.imageUploading = true;
    this.snackBar.open('Uploading image...', '', { duration: 2000 });


    this.userService.uploadProfilePicture(file)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.loading = false;
          this.imageUploading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (userWithImage) => {
          // Update user data with the new image
          this.user = { ...userWithImage };
          this.editMode = false;
          this.selectedImageFile = null;

          // Force update the image preview with cache busting
          this.imagePreview = this.withCacheBust(userWithImage.profilePicture);

          // Also update the user's profile picture to ensure it's stored correctly
          if (this.user && userWithImage.profilePicture) {
            this.user.profilePicture = userWithImage.profilePicture;
          }

          this.snackBar.open('Profile and image updated successfully!', 'Close', {
            duration: 5000,
            panelClass: ['success-snackbar']
          });

          // Force UI update
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Primary image upload failed:', err);


          if (this.userService.uploadProfileImage) {
            this.snackBar.open('Retrying image upload...', '', { duration: 2000 });

            this.userService.uploadProfileImage(file)
              .pipe(
                takeUntil(this.destroy$)
              )
              .subscribe({
                next: (response) => {
                  // Update user data with the new image
                  this.user = { ...updatedUser, profilePicture: response.profilePictureUrl };
                  this.editMode = false;
                  this.selectedImageFile = null;

                  // Force update the image preview with cache busting
                  this.imagePreview = this.withCacheBust(response.profilePictureUrl);

                  this.snackBar.open('Profile updated successfully!', 'Close', {
                    duration: 5000,
                    panelClass: ['success-snackbar']
                  });

                  // Force UI update
                  this.cdr.detectChanges();
                },
                error: (retryErr) => {
                  console.error('Retry image upload also failed:', retryErr);
                  this.handleUploadError(retryErr, updatedUser);
                }
              });
          } else {
            this.handleUploadError(err, updatedUser);
          }
        }
      });
  }

  private handleUploadError(err: any, updatedUser: User): void {
    const errorMessage = err.message || err.error?.message || 'Failed to upload profile image';
    this.errorMessage = errorMessage;


    this.user = updatedUser;
    this.editMode = false;

    this.snackBar.open(
      `Profile updated, but image upload failed: ${errorMessage}`,
      'Close',
      {
        duration: 8000,
        panelClass: ['warning-snackbar']
      }
    );


    this.cdr.markForCheck();
  }

  triggerImageUpload(): void {
    this.fileInput.nativeElement.click();
  }

  removeImage(): void {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '400px',
        data: {
          title: 'Remove Profile Image',
          message: 'Are you sure you want to remove your profile image?',
          confirmText: 'Remove',
          cancelText: 'Cancel',
          color: 'warn'
        }
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.imagePreview = null;
        this.selectedImageFile = null;
        if (this.fileInput) {
          this.fileInput.nativeElement.value = '';
        }
        this.cdr.markForCheck();
      }
    });
  }

  requestCancel(): void {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '400px',
        data: {
          title: 'Discard Changes',
          message: 'Are you sure you want to discard your changes?',
          confirmText: 'Discard',
          cancelText: 'Keep Editing',
          color: 'warn'
        }
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.cancelEdit();
      }
    });
  }

  cancelEdit(): void {
    this.editMode = false;
    this.errorMessage = '';
    this.selectedImageFile = null;

    if (this.user) {
      this.form.patchValue({
        username: this.user.username,
        email: this.user.email
      });
      this.imagePreview = this.withCacheBust(this.user.profilePicture);
    }

    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
    this.cdr.markForCheck();
  }

  saveChanges(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const removedImage = this.imagePreview === null && !!this.user?.profilePicture;

    const runUpdate = () => {
      this.userService.updateUserProfile({
        username: this.form.value.username,
        email: this.form.value.email
      })
        .pipe(
          takeUntil(this.destroy$)
        )
        .subscribe({
          next: (user) => {
            if (this.selectedImageFile) {
              this.uploadImageWithRetry(this.selectedImageFile, user);
            } else {
              this.user = user;
              this.editMode = false;
              this.loading = false;
              this.snackBar.open('Profile updated successfully!', 'Close', {
                duration: 5000,
                panelClass: ['success-snackbar']
              });
              this.cdr.markForCheck();
            }
          },
          error: (err) => {
            this.loading = false;
            this.errorMessage = err.error?.message || 'Failed to update profile';
            this.snackBar.open(this.errorMessage, 'Close', { duration: 5000 });
            this.cdr.markForCheck();
          }
        });
    };


    if (removedImage) {
      this.userService.deleteProfilePicture()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => { runUpdate(); },
          error: () => { runUpdate(); }
        });
    } else {
      runUpdate();
    }
  }


  get username() {
    return this.form.get('username');
  }

  get email() {
    return this.form.get('email');
  }

  get hasUnsavedChanges(): boolean {
    return this.form.dirty || this.selectedImageFile !== null;
  }

}
