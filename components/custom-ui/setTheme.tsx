'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '../ui/button'
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

export const ThemeButton = () => {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);
    if (!mounted) return null;

    const isDarkMode = resolvedTheme === 'dark';

    return (
        <Button
            size={'icon'}
            onClick={() => setTheme(isDarkMode ? 'ourWhite' : 'dark')}
            variant={isDarkMode ? 'outline' : 'default'}
            className='cursor-pointer dark:bg-neutral-800 dark:hover:bg-neutral-700'
        >
            {isDarkMode ? <Sun className="text-yellow-300" /> : <Moon />}
        </Button>
    )
}