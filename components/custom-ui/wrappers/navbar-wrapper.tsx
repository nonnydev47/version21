"use client"

import { Navbar } from '../navbar';
import { ResourceBundlePack, ResourcePack } from '@/lib/generated/prisma/client';
import { usePathname } from 'next/navigation';

export interface UserCollections {
    packs: ResourcePack[];
    bundles: ResourceBundlePack[];
}

export function NavbarWrapper() {
    const pathname = usePathname()
    if (pathname == '/dashboard') {
        return;
    }
    return <Navbar />;
}
