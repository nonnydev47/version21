"use client";

import { useEffect, useState, useRef } from "react";
import { useUser } from "@/hooks/use-auth";
import { NewUserWelcomeCard } from "../new-user-banner";
import { useRootUser } from '@/hooks/useRootUser';

export function NewUserProvider({ children }: { children: React.ReactNode }) {
    const { user, isLoaded } = useUser();
    const [showWelcome, setShowWelcome] = useState(false);
    const [checked, setChecked] = useState(false);
    const { mutateRootUser } = useRootUser()

    const hasCheckedRef = useRef(false);

    useEffect(() => {
        if (!isLoaded || !user || hasCheckedRef.current) return;
        hasCheckedRef.current = true;

        fetch("/api/users/me")
            .then(r => r.ok ? r.json() : null)
            .then(data => {
                if (data?.isNewUser) setShowWelcome(true);
            })
            .catch(() => {

            }).finally(() => setChecked(true));
    }, [isLoaded, user]);

    const handleDismiss = async () => {
        setShowWelcome(false);
        await fetch("/api/mark-user-not-new", {
            method: "POST",
            cache: "no-store",
        });
    };

    return (
        <>
            {checked && showWelcome && (
                <NewUserWelcomeCard
                    userName={user?.firstName || null}
                    onComplete={handleDismiss}
                />
            )}
            {children}
        </>
    );
}