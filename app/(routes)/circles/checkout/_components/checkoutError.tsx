"use client"

import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useMemo } from 'react';
import { usePathname } from 'next/navigation';

const LottiePlayer = dynamic(
    () => import('@/components/custom-ui/LottiePlayer'),
    { ssr: false }
)

interface PageProps {
    error?: string;
}

const CheckoutError: React.FC<PageProps> = ({ error }) => {
    const pathname = usePathname();
    const errorMsg = error == 'missing-room' ? 'The room you are looking for cannot be found. Please contact support for more detailsd.' : 'You are not authorized to view this room!';

    const redirectUrl = useMemo(() => {
        return `/circles`;
    }, [pathname]);

    return (
        (
            <div className="relative flex items-center justify-center rounded-lg h-full w-full flex-col gap-6 overflow-hidden z-100">
                {/* Content */}
                <div className={cn("relative z-10 flex flex-col items-center gap-6",)}>
                    {/* Animated character/lottie */}
                    <div className="relative h-40 w-40">
                        {<LottiePlayer url={'/assets/no-data.lottie'} />}
                    </div>

                    <div className='flex flex-col items-center gap-2'>
                        {/* Fun bouncing dots */}
                        {<div className="flex gap-2">
                            {[0, 1, 2].map((i) => (
                                <span
                                    className={`w-3 h-3 rounded-full bg-gradient-to-br from-[#FF6B35] to-[#FF8C61] floatDot`}
                                    style={{ animationDelay: `${i * 150}ms` }}
                                />
                            ))}
                        </div>}

                        <div className='font-inter text-sm text-black/70 font-bold flex flex-col gap-2'>
                            <p className='animate-pulse'>{errorMsg}</p>

                            {(error == 'missing-room') &&
                                (
                                    <Link href={`/auth?mode=login&next=${encodeURIComponent(redirectUrl)}`}
                                        className="mb-3"
                                    >
                                        <Button
                                            size="sm"
                                            className="w-full"
                                        >
                                            Log In
                                        </Button>
                                    </Link>
                                )
                            }
                        </div>
                    </div>
                </div>
            </div>
        )
    )
}

export default CheckoutError