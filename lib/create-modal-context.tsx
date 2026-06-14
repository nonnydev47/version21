"use client";

import React, { createContext, useContext, useState } from "react";

type CreateModalContextType = {
    isOpen: boolean;
    open: () => void;
    close: () => void;
};

const CreateModalContext = createContext<CreateModalContextType | null>(null);

export const CreateModalProvider = ({ children }: { children: React.ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <CreateModalContext.Provider
            value={{
                isOpen,
                open: () => setIsOpen(true),
                close: () => setIsOpen(false),
            }}
        >
            {children}
        </CreateModalContext.Provider>
    );
};

export const useCreateModal = () => {
    const ctx = useContext(CreateModalContext);
    if (!ctx) throw new Error("useCreateModal must be used inside CreateModalProvider");
    return ctx;
};
