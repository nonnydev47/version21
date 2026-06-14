'use client'
import { usePathname } from 'next/navigation'
import React from 'react'

export const PageTitle = () => {
    const pathname = usePathname();
    let title;

    if (pathname == '/dashboard') {
        title = 'Dashboard'
    }
    if (pathname == '/dashboard/my-products') {
        title = 'Product Overview'
    }
    if (pathname == '/dashboard/my-products/new') {
        title = 'Manage Product'
    }
    if (pathname.startsWith('/dashboard/my-products/') && pathname !== '/dashboard/my-products/new') {
        title = 'Edit Product';
    }
    if (pathname == '/dashboard/messages') {
        title = 'Messages'
    }
    if (pathname == '/dashboard/my-content') {
        title = 'My Content'
    }
    if (pathname == '/dashboard/my-content/new') {
        title = 'Create content'
    }
    if (pathname == '/dashboard/my-earnings') {
        title = 'Earnings'
    }
    if (pathname.includes('/analytics')) {
        title = 'Analytics'
    }
    if (pathname == '/dashboard/scheduler') {
        title = 'Scheduler'
    }
    if (pathname.startsWith('/dashboard/my-content/') && pathname !== '/dashboard/my-content/new') {
        title = 'Edit your content';
    }

    return (
        <h4 className='font-semibold font-inter leading-tight uppercase text-blackShade truncate flex-1 dark:text-cssWhite' title={title}>{title}</h4>
    )
}