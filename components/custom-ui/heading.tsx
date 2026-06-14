import React from 'react';
import { cn } from '@/lib/utils';

interface HeadingProps {
    title: string;
    description: string;
    className?: string;
    icon?: React.ReactNode;
    badge?: {
        text: string;
        variant?: 'default' | 'success' | 'warning' | 'info';
    };
}

export const Heading: React.FC<HeadingProps> = ({
    title,
    description,
    className,
    icon,
    badge
}) => {
    const badgeStyles = {
        default: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700',
        success: 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
        warning: 'bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800',
        info: 'bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    };

    return (
        <div className={cn('shrink-0', className)}>
            <div className="flex items-center gap-3">
                {icon && (
                    <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                        {icon}
                    </div>
                )}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-lg font-semibold tracking-tight font-inter leading-tight text-gray-900 dark:text-white">
                            {title}
                        </h2>
                        {badge && (
                            <span className={cn(
                                "px-2 py-0.5 text-xs font-medium rounded-full border",
                                badgeStyles[badge.variant || 'default']
                            )}>
                                {badge.text}
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                        {description}
                    </p>
                </div>
            </div>
        </div>
    );
};