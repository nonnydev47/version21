// app/(routes)/circles/_components/circles-inner-layout-wrapper.tsx

"use client";

import React from "react";
import { FeedProvider } from "@/contexts/feed-context";
import { UsernameModal } from "./username-modal";
import { RootUser } from "@/lib/server/getUserCached";

interface CirclesInnerLayoutWrapperProps {
    children: React.ReactNode;
    userDetails: RootUser | null;
}

export default function CirclesInnerLayoutWrapper({
    children,
    userDetails
}: CirclesInnerLayoutWrapperProps) {

    const shouldShowUsernameModal =
        !userDetails?.username || userDetails.username.toLowerCase() === 'Guest';
    return (
        <FeedProvider>
            {children}

            {userDetails && shouldShowUsernameModal && (
                <UsernameModal
                    userDetails={userDetails}
                />
            )}
        </FeedProvider>
    );
}