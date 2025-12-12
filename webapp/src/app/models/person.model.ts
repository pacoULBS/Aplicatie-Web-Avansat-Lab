export interface Person {
  id?: number;
  firstName: string;
  lastName: string;
  nationalId: string;
  birthDate: string;   // ISO string
  issueDate: string;
  expiryDate: string;
  address?: string;
  nationality?: string;
  gender?: 'M' | 'F' | 'Other';
  photoUrl?: string;   // data URL or external URL
}
