export interface AccountSecurity {
  email: string;
  mustChangePassword: boolean;
  emailVerifiedAt: string | null;
  mfaEnabledAt: string | null;
  consentVersion: string | null;
  consentAt: string | null;
  policyVersion: string;
  recoveryCodesRemaining: number;
  emailDelivery: boolean;
  mfaEnrollment: boolean;
  sessions: {
    id: string;
    createdAt: string;
    expiresAt: string;
    current: boolean;
  }[];
}
