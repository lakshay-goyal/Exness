export interface AuthUserRecord {
  id: string;
  name: string;
  email: string;
  image: string | null;
  mobilePinHash: string | null;
}
