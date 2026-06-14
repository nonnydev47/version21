// lib/env.ts
export const env = {
  clerkPublishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  clerkSecretKey: process.env.CLERK_SECRET_KEY,
};

if (process.env.NODE_ENV === 'development') {
  if (!env.clerkPublishableKey) {
    throw new Error(
      '❌ Missing NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local'
    );
  }
  if (!env.clerkSecretKey) {
    throw new Error('❌ Missing CLERK_SECRET_KEY in .env.local');
  }
}
