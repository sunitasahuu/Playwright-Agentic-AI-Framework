export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  id: number;
  username: string;
  email: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
}
