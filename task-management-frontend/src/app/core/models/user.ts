
export enum UserRole {
  Admin = 'Admin',
  User = 'User',
}

export interface User {
  id: number;                    
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;                
  isActive: boolean;             
  profilePicture?: string | null; 
  createdAt: string | Date;      
  updatedAt: string | Date;
}


export interface UserProfile {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string | null;
}


export interface UpdateUserRequest {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  removeImage?: boolean; 
}
