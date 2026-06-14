"use client";

import { useState } from "react";
import { X, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function NewUserBadge() {
    return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-medium rounded-full">
            <Sparkles className="w-3 h-3" />
            New Member
        </span>
    );
}

export const buttonVariants = {
    rest: {},
    hover: {},
};

export const leftIconVariants = {
    rest: { x: 0 },
    hover: { x: -2 },
};

export const rightIconVariants = {
    rest: { x: 0 },
    hover: { x: 2 },
};

export function NewUserWelcomeCard({
    userName,
    onComplete,
}: {
    userName?: string | null;
    onComplete?: () => void;
}) {
    const [isVisible, setIsVisible] = useState(true);
    const [step, setStep] = useState(1);

    const steps = [
        {
            title: `Welcome to MarketBlack${userName ? `, ${userName}` : ""}! 👋`,
            description: "We're excited to have you here. Let's get you started!",
            action: "Next",
        },
        {
            title: "Complete Your Profile",
            description:
                "Add a username, profile picture, and bio to help others connect with you.",
            action: "Next",
        },
        {
            title: "Explore Features",
            description:
                "Check out Circles, Products, and start connecting with vendors and marketers!",
            action: "Get Started",
        },
    ];

    const handleNext = () => {
        if (step < steps.length) setStep(step + 1);
        else handleComplete();
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    const handleComplete = () => {
        setIsVisible(false);
        onComplete?.();
    };

    const handleSkip = () => handleComplete();

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    key="welcome-card"
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 40, scale: 0.95 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="
            fixed z-999999 
            bottom-4 left-1/2 -translate-x-1/2 
            sm:left-auto sm:right-6 sm:translate-x-0
            w-[90%] sm:w-[22rem]
            bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800
            rounded-2xl shadow-xl p-6
            flex flex-col gap-4
            backdrop-blur-md bg-opacity-90
          "
                >
                    {/* Header */}
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                {steps[step - 1].title.replace(/[👋🎉✨]/g, "").trim()}
                            </h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 font-instrument">
                                {steps[step - 1].description}
                            </p>
                        </div>
                        <button
                            onClick={handleSkip}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Progress bar (clickable + animated) */}
                    <div className="flex gap-2 mt-2 cursor-pointer select-none">
                        {steps.map((_, idx) => {
                            const isActive = idx + 1 <= step;
                            return (
                                <motion.div
                                    key={idx}
                                    onClick={() => setStep(idx + 1)}
                                    initial={{ backgroundSize: "0% 100%" }}
                                    animate={{
                                        backgroundSize: isActive ? "100% 100%" : "0% 100%",
                                    }}
                                    transition={{ duration: 0.5, ease: "easeInOut" }}
                                    whileHover={{ scale: 1.05 }}
                                    className={`h-1.5 cursor-pointer rounded-full flex-1 bg-gray-200 dark:bg-gray-700 overflow-hidden 
                    ${isActive ? "bg-gradient-to-r from-blue-500 to-purple-500" : ""}`}
                                    style={{
                                        backgroundRepeat: "no-repeat",
                                        backgroundImage: isActive
                                            ? "linear-gradient(to right, #3b82f6, #a855f7)"
                                            : "",
                                    }}
                                />
                            );
                        })}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2 mt-1">
                        {step > 1 ? (
                            <motion.button
                                onClick={handleBack}
                                variants={buttonVariants}
                                initial="rest"
                                animate="rest"
                                whileHover="hover"
                                className="flex items-center justify-center flex-1 px-4 py-2 text-gray-600 dark:text-gray-200 bg-gray-100 hover:bg-gray-100/90 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-md transition-colors text-sm cursor-pointer"
                            >
                                <motion.span
                                    variants={leftIconVariants}
                                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                                    className="inline-flex mr-1"
                                >
                                    <ChevronLeft className="w-3 h-3 stroke-3 translate-y-[0.5px]" />
                                </motion.span>
                                Back
                            </motion.button>
                        ) : (
                            <button
                                onClick={handleSkip}
                                className="flex-1 px-4 py-2 text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-md transition-colors text-sm cursor-pointer"
                            >
                                Skip
                            </button>
                        )}

                        {/* NEXT / GET STARTED */}
                        <motion.button
                            onClick={handleNext}
                            variants={buttonVariants}
                            initial="rest"
                            animate="rest"
                            whileHover="hover"
                            className="group flex items-center justify-center flex-1 px-4 py-2 bg-gradient-to-r from-green-700 dark:from-green-600 to-green-600 dark:to-green-600/90 text-white rounded-md transition-all text-sm cursor-pointer"
                        >
                            {steps[step - 1].action}
                            {step < steps.length && (
                                <motion.span
                                    variants={rightIconVariants}
                                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                                    className="inline-flex ml-1 items-center"
                                >
                                    <ChevronRight className="w-3 h-3 stroke-3 translate-y-[0.5px]" />
                                </motion.span>
                            )}
                        </motion.button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
