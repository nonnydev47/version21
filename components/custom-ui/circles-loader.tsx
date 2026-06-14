"use client"

import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useUser } from '@/hooks/use-auth';
import Link from 'next/link';

const LottiePlayer = dynamic(
    () => import('./LottiePlayer'),
    { ssr: false }
)

interface CirclesLoaderProps {
    statusmessage?: string | undefined
    page?: string | undefined
    url?: string | undefined
    hideDots?: boolean
}

const CirclesLoader = ({ statusmessage, page, url, hideDots }: CirclesLoaderProps) => {
    const { isSignedIn, isLoaded } = useUser();
    const showDots = hideDots ? true : false;

    return (
        (
            <div className="relative flex items-center justify-center rounded-lg h-full w-full flex-col gap-6 overflow-hidden z-100">
                {/* Content */}
                <div className={cn("relative z-10 flex flex-col items-center", page == 'reg' ? 'gap-0' : 'gap-6')}>
                    {/* Animated character/lottie */}
                    <div className="relative h-40 w-40">
                        {<LottiePlayer url={url} />}
                    </div>

                    <div className='flex flex-col items-center gap-2'>
                        {/* Fun bouncing dots */}
                        {(page !== 'reg' && !showDots) && (
                            <div className="flex gap-2">
                                {[0, 1, 2].map((i) => (
                                    <span
                                        key={i}
                                        className="w-3 h-3 rounded-full bg-linear-to-br from-[#FF6B35] to-[#FF8C61] animate-bounce"
                                        style={{ animationDelay: `${i * 0.15}s` }}
                                    />
                                ))}
                            </div>
                        )}

                        <div className='font-inter text-sm text-black/70 font-bold flex flex-col gap-2'>
                            <p className='animate-pulse'>{statusmessage}</p>

                            {(page && page == 'reg') && (!isSignedIn && isLoaded) &&
                                (
                                    <Link href="/auth?mode=login">
                                        <Button
                                        >
                                            Login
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

export default CirclesLoader