export enum CredentialType {
  BADGE = 'BADGE',
  CERTIFICATE = 'CERTIFICATE'
}

export interface BadgeData {
  id: string; // Unique ID
  type: CredentialType.BADGE;
  fullName: string;
  role?: string;
  department: string;
  phone?: string;
  location: string;
  externalLink?: string;
  issuedAt: number;
}

export interface CertificateData {
  id: string; // Unique ID
  type: CredentialType.CERTIFICATE;
  institution: string; // New field
  fullName: string;
  courseName: string;
  instructor: string;
  workload: string; // Hours
  issuedAt: number;
}

export type CredentialPayload = BadgeData | CertificateData;

export interface SignedToken {
  data: CredentialPayload;
  signature: string;
}