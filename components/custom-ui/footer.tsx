'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'
import { FaInstagram, FaTiktok, FaXTwitter } from 'react-icons/fa6'
import { Button } from '../ui/button'
import { FaFacebookSquare } from 'react-icons/fa'
import { IoLogoWhatsapp } from 'react-icons/io5'
import { Input } from '../ui/input'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { ArrowRight } from 'lucide-react'
import { createEmailSubscriber } from '@/app/actions/subscribe-email'

const footerLinks = [
    { label: 'Home', href: '/' },
    { label: 'Our Products', href: '/products' },
    { label: 'Circles', href: '/circles' },
    { label: 'Affiliate Program', href: '/affiliate-program' },
    { label: 'About Us', href: '/about-us' },
    { label: 'Contact Us', href: '/contact-us' },
]

const footerSocials = [
    { label: 'Facebook', icon: FaFacebookSquare, href: 'https://www.facebook.com/share/1GH5jciiVw/' },
    { label: 'Instagram', icon: FaInstagram, href: 'https://www.instagram.com/marketblackng?igsh=YzljYTk1ODg3Zg==' },
    { label: 'Twitter', icon: FaXTwitter, href: 'https://x.com/MarketBlackNG?t=nALzVfN6FvZmcRCfDDW8nA&s=09' },
    { label: 'Tiktok', icon: FaTiktok, href: 'https://www.tiktok.com/@marketblackng?_t=ZM-8yt9OVCbERB&_r=1' },
    { label: 'Whatsapp', icon: IoLogoWhatsapp, href: 'https://wa.me/message/VJDHTF3ZRSXJD1' },
]

const Footer = () => {
    const pathname = usePathname()
    const [email, setEmail] = useState('')
    const [status, setStatus] = useState<null | string>(null)
    const [hoveredLink, setHoveredLink] = useState<string | null>(null)
    const isDashboard = pathname.startsWith("/dashboard")

    const subscribeUser = async (e: React.FormEvent) => {
        e.preventDefault()
        setStatus('loading')

        if (email == '') {
            toast.error('Who goes!. Enter your email joor!')
            setStatus('')
            return
        }

        try {
            const result = await createEmailSubscriber(email)
            if (result) {
                setStatus('success')
                setEmail('')
                toast.success('Congrats!. Your email has been subscribed to our monthly mailer.')
            } else {
                setStatus('error')
            }
        } catch (err) {
            setStatus('error')
            toast.error('Failed to subscribe your email. Please check your network and try again.')
        } finally {
            setStatus('')
        }
    }

    return (
        <footer
            className={cn(
                'relative bg-gradient-to-b from-slate-950 via-slate-900 to-black text-white overflow-hidden',
                (pathname.startsWith('/circles') || isDashboard) && 'hidden!',
            )}
        >
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Gradient orbs with CSS animations */}
                <style>{`
                    @keyframes float-left {
                        0%, 100% { transform: translate(0, 0); }
                        50% { transform: translate(50px, -50px); }
                    }
                    @keyframes float-right {
                        0%, 100% { transform: translate(0, 0); }
                        50% { transform: translate(-50px, 50px); }
                    }
                    .animate-float-left {
                        animation: float-left 15s ease-in-out infinite;
                    }
                    .animate-float-right {
                        animation: float-right 20s ease-in-out infinite;
                    }
                `}</style>
                <div className="animate-float-left absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/15 blur-3xl rounded-full" />
                <div className="animate-float-right absolute -bottom-40 -right-40 w-96 h-96 bg-teal-500/10 blur-3xl rounded-full" />
                {/* Grid pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
            </div>

            {/* Main content */}
            <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                {/* Top section - Brand & Newsletter */}
                <style>{`
                    @keyframes slideUp {
                        from {
                            opacity: 0;
                            transform: translateY(30px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                    @keyframes slideDown {
                        from {
                            opacity: 0;
                            transform: translateY(-20px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                    @keyframes slideRight {
                        from {
                            opacity: 0;
                            transform: translateX(30px);
                        }
                        to {
                            opacity: 1;
                            transform: translateX(0);
                        }
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    @keyframes scaleIn {
                        from {
                            opacity: 0;
                            transform: scale(0.8);
                        }
                        to {
                            opacity: 1;
                            transform: scale(1);
                        }
                    }
                    .animate-in-up {
                        animation: slideUp 0.8s ease-out forwards;
                    }
                    .animate-in-right {
                        animation: slideRight 0.8s ease-out forwards;
                        animation-delay: 0.2s;
                    }
                    .animate-in-fade {
                        animation: fadeIn 0.6s ease-out forwards;
                    }
                    .animate-in-scale {
                        animation: scaleIn 0.6s ease-out forwards;
                    }
                    .stagger-1 { animation-delay: 0.1s; }
                    .stagger-2 { animation-delay: 0.2s; }
                    .stagger-3 { animation-delay: 0.3s; }
                    .stagger-4 { animation-delay: 0.4s; }
                    .stagger-5 { animation-delay: 0.5s; }
                    .stagger-6 { animation-delay: 0.6s; }
                `}</style>
                <div className="pt-24 pb-16 border-b border-white/5 animate-in-up">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        {/* Brand section */}
                        <div className="space-y-8">
                            <div className="w-fit animate-in-scale stagger-1">
                                <div className="relative group">
                                    <div className="absolute -inset-3 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 blur-lg opacity-0 group-hover:opacity-100 transition duration-500" />
                                    <Image
                                        alt="MarketBlack Logo"
                                        src="/logos/mb_white_text_transparent.svg"
                                        height={100}
                                        width={100}
                                        className="relative object-cover drop-shadow-[0_0_30px_rgba(16,185,129,0.25)]"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3 max-w-sm animate-in-fade stagger-2">
                                <p className="text-sm font-light text-gray-300 leading-relaxed tracking-wide">
                                    MarketBlack is revolutionizing how you discover, create, and share quality content.
                                    Join thousands of creators building their legacy.
                                </p>
                            </div>

                            {/* Social Links */}
                            <div className="flex items-center gap-3 pt-4 animate-in-fade stagger-3">
                                {footerSocials.map((social, index) => {
                                    const Icon = social.icon
                                    return (
                                        <div
                                            key={social.label}
                                            style={{ animation: `scaleIn 0.6s ease-out forwards`, animationDelay: `${0.3 + index * 0.1}s` }}
                                        >
                                            <Link
                                                href={social.href}
                                                target="_blank"
                                                aria-label={social.label}
                                                className="relative group inline-flex items-center justify-center w-11 h-11 rounded-lg bg-white/5 border border-white/10 hover:border-emerald-500/50 transition-all duration-300 hover:bg-emerald-500/10 backdrop-blur-sm hover:scale-125 hover:-translate-y-1"
                                            >
                                                <Icon className="w-5 h-5 text-white group-hover:text-emerald-300 transition-colors" />
                                                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-500/0 to-teal-500/0 group-hover:from-emerald-500/10 group-hover:to-teal-500/10 transition-all" />
                                            </Link>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Newsletter section */}
                        <div className="space-y-6 lg:pl-8 animate-in-right">
                            <div className="space-y-3">
                                <h3 className="text-2xl font-light tracking-tight">
                                    Stay In The <span className="font-semibold text-emerald-400">Know</span>
                                </h3>
                                <p className="text-sm text-gray-400 font-light leading-relaxed">
                                    Get exclusive access to new products, insider tips, and special offers delivered to your inbox.
                                </p>
                            </div>

                            <form
                                className="space-y-3 group"
                                onSubmit={subscribeUser}
                            >
                                <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-md transition-all duration-300 focus-within:border-emerald-500/50 focus-within:bg-white/8 hover:border-white/20">
                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/5 to-teal-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity" />
                                    <div className="relative flex items-center px-5 py-3.5">
                                        <Input
                                            className="border-none bg-transparent text-white placeholder:text-gray-500 focus-visible:ring-0 text-sm font-light flex-1"
                                            placeholder="your@email.com"
                                            value={email}
                                            disabled={status === 'loading'}
                                            type="email"
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                        <Button
                                            type="submit"
                                            disabled={status === 'loading'}
                                            className="ml-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium text-sm px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 shadow-lg hover:shadow-emerald-500/25"
                                        >
                                            {status === 'loading' ? (
                                                <>
                                                    <style>{`
                                                        @keyframes spin {
                                                            to { transform: rotate(360deg); }
                                                        }
                                                        .animate-spin-custom {
                                                            animation: spin 1s linear infinite;
                                                        }
                                                    `}</style>
                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-custom" />
                                                </>
                                            ) : status === 'success' ? (
                                                <>
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                    Sent
                                                </>
                                            ) : (
                                                <>
                                                    <ArrowRight className="w-4 h-4" />
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </form>

                            <p className="text-xs text-gray-500 font-light">
                                We respect your privacy. Unsubscribe anytime.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Middle section - Links Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 py-16 border-b border-white/5 animate-in-fade">
                    {footerLinks.map((link, index) => (
                        <div
                            key={link.label}
                            style={{
                                animation: `slideUp 0.8s ease-out forwards`,
                                animationDelay: `${0.3 + index * 0.05}s`,
                            }}
                            onMouseEnter={() => setHoveredLink(link.label)}
                            onMouseLeave={() => setHoveredLink(null)}
                        >
                            <Link
                                href={link.href}
                                className="relative group text-sm font-light text-gray-300 hover:text-emerald-300 transition-colors duration-300 flex flex-col gap-2"
                            >
                                <span className="relative w-fit">
                                    {link.label}
                                    <div
                                        className="absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-300"
                                        style={{
                                            width: hoveredLink === link.label ? '100%' : '0%',
                                        }}
                                    />
                                </span>
                            </Link>
                        </div>
                    ))}
                </div>

                {/* Bottom section - Copyright & Info */}
                <div className="py-10 flex flex-col sm:flex-row items-center justify-between gap-6 animate-in-fade">
                    <div className="text-xs text-gray-500 font-light tracking-wide">
                        <span className="text-emerald-400 font-semibold">©</span> 2025 MarketBlack. All rights reserved.
                    </div>

                    <div className="flex items-center gap-6">
                        <a href="#" className="text-xs text-gray-500 hover:text-emerald-300 transition-colors font-light">
                            Privacy Policy
                        </a>
                        <div className="w-px h-4 bg-white/10" />
                        <a href="#" className="text-xs text-gray-500 hover:text-emerald-300 transition-colors font-light">
                            Terms of Service
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer