export interface SocialSignInResponse {
  redirect?: boolean;
  url?: string;
}

export type StoredCookie = Record<
  string,
  {
    value?: string;
    expires?: string | null;
  }
>;
