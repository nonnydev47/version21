export {};

// Create a type for the roles
export type Roles = 'Admin' | 'Moderator';

declare global {
  interface CustomJwtSessionClaims {
    metadata: {
      role?: Roles;
    };
  }
}
