// lib/user-details-context.ts
'use client';
import { createContext, useContext } from 'react';
import { UserDetails } from './user-select';

type UserDetailsContextType = {
    userDetails: UserDetails | null;
    mutateUserDetails: (data?: UserDetails | Promise<UserDetails>, shouldRevalidate?: boolean) => Promise<UserDetails | undefined>
};

const UserDetailsContext = createContext<UserDetailsContextType | undefined>(undefined);

export function UserDetailsProvider({ value, children }: { value: UserDetailsContextType; children: React.ReactNode }) {
    return <UserDetailsContext.Provider value={value}>{children}</UserDetailsContext.Provider>;
}

export function useUserDetails() {
    const ctx = useContext(UserDetailsContext);
    if (!ctx) throw new Error('useUserDetails must be used within a UserDetailsProvider');
    return ctx;
}