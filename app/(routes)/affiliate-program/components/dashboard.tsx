'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Copy,
    ExternalLink,
    BarChart,
    Users,
    Activity,
    Crown,
    ArrowUpRight,
    Check,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export interface AffiliateDashboardPageProps {
    isAffiliateParent: boolean;
    affiliateCode: string | null;
    refCode: string | null;
    affiliateParentId: string | null;
    totalEarnings: number;
    earnings: ({
        referredUser: {
            id: string;
            email: string;
            username: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        amount: number;
        type: string;
        userId: string;
        referredUserId: string;
    })[];
    allReferrals: {
        id: string;
        email: string;
        username: string | null;
        createdAt: Date;
        storeSubscriptionStatus: string | null;
    }[];
}

function TabButton({ active, onClick, children }: any) {
    return (
        <button
            onClick={onClick}
            className={cn(
                'relative px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200',
                'flex-shrink-0 focus:outline-none',
                active
                    ? 'bg-green-500 text-black shadow-lg shadow-green-500/30'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border border-white/10'
            )}
        >
            {children}
        </button>
    )
}

export function AffiliateDashboardPro({ serverUserId }: { serverUserId?: string | null }) {
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState<AffiliateDashboardPageProps | null>(null)
    const [tab, setTab] = useState<'overview' | 'referrals' | 'earnings' | 'rules' | 'settings'>(
        'overview'
    )
    const [chartWindow, setChartWindow] = useState<number>(30)
    const [copying, setCopying] = useState(false)
    const [showPendingOnly, setShowPendingOnly] = useState(false)

    useEffect(() => {
        let mounted = true
        async function load() {
            try {
                const res = await fetch('/api/affiliate/me')
                if (!res.ok) throw new Error('Failed to load affiliate data')
                const json = await res.json()
                if (!mounted) return
                setData(json)
            } catch (err) {
                console.error(err)
                setData(null)
            } finally {
                if (mounted) setLoading(false)
            }
        }
        load()
        return () => {
            mounted = false
        }
    }, [serverUserId])

    const affiliateLink = useMemo(() => {
        const code = data?.affiliateCode ?? data?.refCode ?? ''
        if (typeof window !== 'undefined') return `${window.location.origin}/sign-up?refCode=${code}`
        return `/?aff=${code}`
    }, [data])

    // Derived metrics
    const totalReferrals = data?.allReferrals?.length ?? 0
    const paidReferrals = (data?.allReferrals ?? []).filter(
        (r) => r.storeSubscriptionStatus === 'ACTIVE'
    )
    const totalEarnings = data?.totalEarnings ?? 0
    const directCount = (data?.earnings ?? []).filter((e: any) => /DIRECT/i.test(e.type)).length
    const childCount = (data?.earnings ?? []).filter((e: any) => /CHILD|AFFILIATE_CHILD/i.test(e.type))
        .length

    const directTotal = (data?.earnings ?? [])
        .filter((e) => /DIRECT/i.test(e.type))
        .reduce((sum, e) => sum + e.amount, 0)

    const conversionRate =
        totalReferrals > 0 ? ((paidReferrals.length / totalReferrals) * 100).toFixed(1) : '0'

    const avgPerReferral =
        paidReferrals.length > 0 ? (totalEarnings / paidReferrals.length).toFixed(0) : '0'

    async function copyLink() {
        setCopying(true)
        try {
            await navigator.clipboard.writeText(affiliateLink)
            toast.success('Copied to clipboard!')
        } catch (e) {
            toast.error('Copy failed')
        } finally {
            setCopying(false)
        }
    }

    return (
        <>
            <style>{`
                @keyframes fade-in-up {
                    from {
                        opacity: 0;
                        transform: translateY(16px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                .stat-card {
                    animation: fade-in-up 0.5s ease-out forwards;
                }

                .stat-card:nth-child(2) {
                    animation-delay: 0.1s;
                }

                .stat-card:nth-child(3) {
                    animation-delay: 0.2s;
                }

                .content-fade {
                    animation: fade-in 0.4s ease-out;
                }

                .tab-content {
                    animation: fade-in-up 0.4s ease-out;
                }

                .grid-glow {
                    opacity: 0.08;
                }
            `}</style>

            <div className="relative w-full min-h-screen overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-gray-950 to-black p-4 sm:p-6 lg:p-8">
                {/* Background layers */}
                <div className="absolute inset-0 pointer-events-none">
                    {/* Radial gradient */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/8 rounded-full blur-3xl" />

                    {/* Grid overlay */}
                    <div
                        className="absolute inset-0 grid-glow"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, #22c55e44 1px, transparent 1px), linear-gradient(to bottom, #22c55e44 1px, transparent 1px)',
                            backgroundSize: '60px 60px',
                        }}
                    />
                </div>

                {/* Content */}
                <div className="relative z-10 flex flex-col gap-8">
                    {/* Header */}
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex-1">
                            <h1 className="text-4xl font-black text-white mb-3">
                                Affiliate Dashboard
                            </h1>
                            <p className="text-gray-400 max-w-2xl leading-relaxed">
                                Track your growth, earnings, and referrals in real time. Your dashboard
                                updates automatically as your network expands. Explore each tab to dive
                                deeper into activity and performance.
                            </p>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-2 flex-wrap lg:justify-end">
                            <TabButton active={tab === 'overview'} onClick={() => setTab('overview')}>
                                Overview
                            </TabButton>
                            <TabButton
                                active={tab === 'referrals'}
                                onClick={() => setTab('referrals')}
                            >
                                Referrals
                            </TabButton>
                            <TabButton
                                active={tab === 'earnings'}
                                onClick={() => setTab('earnings')}
                            >
                                Earnings
                            </TabButton>
                            <TabButton active={tab === 'rules'} onClick={() => setTab('rules')}>
                                Rules
                            </TabButton>
                            <TabButton
                                active={tab === 'settings'}
                                onClick={() => setTab('settings')}
                            >
                                Settings
                            </TabButton>
                        </div>
                    </div>

                    {/* Summary stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="stat-card rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm hover:border-green-500/40 transition-colors duration-300">
                            <CardContent className="p-6 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-gray-400 text-sm font-semibold">
                                            Total Earnings
                                        </p>
                                        <p className="text-3xl font-black text-white mt-2">
                                            ₦{Number(totalEarnings || 0).toLocaleString()}
                                        </p>
                                        <p className="text-gray-500 text-xs mt-1">All-time</p>
                                    </div>
                                    <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/30">
                                        <Activity className="w-6 h-6 text-green-400" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="stat-card rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm hover:border-green-500/40 transition-colors duration-300">
                            <CardContent className="p-6 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-gray-400 text-sm font-semibold">
                                            Paid Referrals
                                        </p>
                                        <p className="text-3xl font-black text-white mt-2">
                                            {paidReferrals.length}
                                        </p>
                                        <p className="text-gray-500 text-xs mt-1">
                                            Users who completed payment
                                        </p>
                                    </div>
                                    <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/30">
                                        <Users className="w-6 h-6 text-green-400" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="stat-card rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm hover:border-green-500/40 transition-colors duration-300">
                            <CardContent className="p-6 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-gray-400 text-sm font-semibold">
                                            Direct Earnings
                                        </p>
                                        <p className="text-3xl font-black text-white mt-2">
                                            ₦{(directTotal ?? 0).toLocaleString?.()}
                                        </p>
                                        <p className="text-gray-500 text-xs mt-1">
                                            From direct referrals
                                        </p>
                                    </div>
                                    <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/30">
                                        <BarChart className="w-6 h-6 text-green-400" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Tab content */}
                    <div className="tab-content">
                        {/* Overview */}
                        {tab === 'overview' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                                    <Activity className="w-5 h-5 text-green-400" />
                                    <h2 className="text-2xl font-bold text-white">Overview</h2>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {/* Left column */}
                                    <div className="lg:col-span-2 space-y-6">
                                        {/* Performance card */}
                                        <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm overflow-hidden">
                                            <CardContent className="p-6 space-y-6">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h3 className="text-xl font-bold text-white">
                                                            Performance
                                                        </h3>
                                                        <p className="text-gray-400 text-sm mt-1">
                                                            Recent conversions and referral trends
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <label className="text-sm text-gray-400">
                                                            Window:
                                                        </label>
                                                        <select
                                                            value={chartWindow}
                                                            onChange={(e) =>
                                                                setChartWindow(Number(e.target.value))
                                                            }
                                                            className="rounded-lg bg-white/10 border border-white/20 px-3 py-1.5 text-sm text-white focus:outline-none"
                                                        >
                                                            <option value={7}>7d</option>
                                                            <option value={30}>30d</option>
                                                            <option value={90}>90d</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                {/* Chart placeholder */}
                                                <div className="w-full h-56 bg-gradient-to-br from-green-500/10 to-emerald-500/5 rounded-xl border border-green-500/20 flex items-center justify-center">
                                                    <p className="text-gray-500">Chart placeholder</p>
                                                </div>

                                                {/* Metrics grid */}
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                                                        <p className="text-xs text-gray-400 font-semibold">
                                                            Conversion Rate
                                                        </p>
                                                        <p className="text-2xl font-black text-green-400 mt-2">
                                                            {conversionRate ?? '—'}%
                                                        </p>
                                                    </div>
                                                    <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                                                        <p className="text-xs text-gray-400 font-semibold">
                                                            Avg per Referral
                                                        </p>
                                                        <p className="text-2xl font-black text-green-400 mt-2">
                                                            ₦{avgPerReferral ?? 0}
                                                        </p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {/* Recent activity */}
                                        <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm">
                                            <CardContent className="p-6 space-y-4">
                                                <div>
                                                    <h3 className="text-xl font-bold text-white">
                                                        Recent Activity
                                                    </h3>
                                                    <p className="text-gray-400 text-sm mt-1">
                                                        Latest referral events
                                                    </p>
                                                </div>

                                                <div className="space-y-2">
                                                    {(data?.earnings ?? []).slice(0, 6).map((e: any) => (
                                                        <div
                                                            key={e.id}
                                                            className="flex items-center justify-between p-3 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
                                                        >
                                                            <div>
                                                                <p className="text-white font-semibold text-sm">
                                                                    {e.type}
                                                                </p>
                                                                <p className="text-gray-500 text-xs mt-1">
                                                                    {new Date(e.createdAt).toLocaleString()}
                                                                </p>
                                                            </div>
                                                            <p className="text-green-400 font-bold">
                                                                ₦{e.amount.toLocaleString()}
                                                            </p>
                                                        </div>
                                                    ))}

                                                    {(data?.earnings ?? []).length === 0 && (
                                                        <div className="py-8 text-center text-gray-500">
                                                            No recent activity
                                                        </div>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    {/* Right column */}
                                    <div className="space-y-6">
                                        {/* Your links */}
                                        <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm">
                                            <CardContent className="p-6 space-y-4">
                                                <div>
                                                    <h4 className="text-sm font-bold text-white">
                                                        Your Links
                                                    </h4>
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        Share to start earning
                                                    </p>
                                                </div>

                                                <div className="flex gap-2">
                                                    <Input
                                                        readOnly
                                                        value={affiliateLink}
                                                        className="bg-white/5 border-white/20 text-xs text-white"
                                                    />
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={copyLink}
                                                        className="bg-green-500/20 hover:bg-green-500/30 text-green-400"
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                    </Button>
                                                </div>

                                                <a
                                                    href={affiliateLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-2 text-sm text-green-400 hover:text-green-300 transition-colors"
                                                >
                                                    <ExternalLink className="w-4 h-4" /> Open link
                                                </a>

                                                <p className="text-xs text-gray-500">
                                                    Tip: Use your affiliate link to become an Affiliate
                                                    Parent — it upgrades commission splits.
                                                </p>
                                            </CardContent>
                                        </Card>

                                        {/* Quick stats */}
                                        <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm">
                                            <CardContent className="p-6 space-y-4">
                                                <div>
                                                    <h4 className="text-sm font-bold text-white">
                                                        Quick Stats
                                                    </h4>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-center">
                                                        <p className="text-xs text-gray-400 font-semibold">
                                                            Direct
                                                        </p>
                                                        <p className="text-2xl font-black text-white mt-2">
                                                            {directCount}
                                                        </p>
                                                    </div>
                                                    <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-center">
                                                        <p className="text-xs text-gray-400 font-semibold">
                                                            Child
                                                        </p>
                                                        <p className="text-2xl font-black text-white mt-2">
                                                            {childCount}
                                                        </p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Referrals tab */}
                        {tab === 'referrals' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                                    <Users className="w-5 h-5 text-green-400" />
                                    <h2 className="text-2xl font-bold text-white">Referrals</h2>
                                </div>

                                <div className="flex items-center justify-between">
                                    <p className="text-gray-400">
                                        {totalReferrals} total referral{totalReferrals !== 1 ? 's' : ''}
                                    </p>
                                    <label className="flex items-center gap-2 text-sm text-gray-400">
                                        Show pending only
                                        <input
                                            type="checkbox"
                                            checked={showPendingOnly}
                                            onChange={(e) => setShowPendingOnly(e.target.checked)}
                                            className="w-4 h-4 rounded"
                                        />
                                    </label>
                                </div>

                                <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm overflow-hidden">
                                    <CardContent className="p-6">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="text-left text-xs uppercase text-gray-400 font-semibold border-b border-white/10">
                                                        <th className="px-4 py-3">When</th>
                                                        <th className="px-4 py-3">User</th>
                                                        <th className="px-4 py-3">Type</th>
                                                        <th className="px-4 py-3">Status</th>
                                                        <th className="px-4 py-3 text-right">Earned</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(data?.allReferrals ?? []).map(
                                                        (r: {
                                                            id: string
                                                            email: string
                                                            username: string | null
                                                            createdAt: Date
                                                            storeSubscriptionStatus: string | null
                                                        }) => (
                                                            <tr
                                                                key={r.id}
                                                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                                            >
                                                                <td className="px-4 py-3 text-gray-300">
                                                                    {new Date(r.createdAt).toLocaleDateString()}
                                                                </td>
                                                                <td className="px-4 py-3 text-white font-medium">
                                                                    {r.username ?? r.email ?? r.id}
                                                                </td>
                                                                <td className="px-4 py-3 text-gray-300">
                                                                    Store
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <span
                                                                        className={cn(
                                                                            'px-2 py-1 rounded-md text-xs font-semibold',
                                                                            r.storeSubscriptionStatus ===
                                                                                'ACTIVE'
                                                                                ? 'bg-green-500/20 text-green-400'
                                                                                : 'bg-yellow-500/20 text-yellow-400'
                                                                        )}
                                                                    >
                                                                        {r.storeSubscriptionStatus ===
                                                                            'ACTIVE'
                                                                            ? 'Paid'
                                                                            : 'Pending'}
                                                                    </span>
                                                                </td>
                                                                <td className="px-4 py-3 text-right text-white font-semibold">
                                                                    ₦
                                                                    {(
                                                                        r.storeSubscriptionStatus ===
                                                                            'ACTIVE'
                                                                            ? 2500
                                                                            : 0
                                                                    ).toLocaleString()}
                                                                </td>
                                                            </tr>
                                                        )
                                                    )}

                                                    {totalReferrals === 0 && (
                                                        <tr>
                                                            <td colSpan={5} className="px-4 py-12 text-center">
                                                                <p className="text-gray-500">
                                                                    No referrals yet. Share your link to get
                                                                    started!
                                                                </p>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Earnings tab */}
                        {tab === 'earnings' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                                    <BarChart className="w-5 h-5 text-green-400" />
                                    <h2 className="text-2xl font-bold text-white">Earnings History</h2>
                                </div>

                                <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm overflow-hidden">
                                    <CardContent className="p-6">
                                        <p className="text-gray-400 text-sm mb-4">
                                            All recorded affiliate earnings (direct, child, overrides)
                                        </p>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="text-left text-xs uppercase text-gray-400 font-semibold border-b border-white/10">
                                                        <th className="px-4 py-3">When</th>
                                                        <th className="px-4 py-3">Who</th>
                                                        <th className="px-4 py-3">Type</th>
                                                        <th className="px-4 py-3 text-right">Amount</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(data?.earnings ?? []).map((r: any) => (
                                                        <tr
                                                            key={r.id}
                                                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                                        >
                                                            <td className="px-4 py-3 text-gray-300">
                                                                {new Date(r.createdAt).toLocaleString()}
                                                            </td>
                                                            <td className="px-4 py-3 text-white font-medium">
                                                                {r.referredUser?.username ??
                                                                    r.referredUser?.email ??
                                                                    r.referredUser?.id}
                                                            </td>
                                                            <td className="px-4 py-3 text-gray-300">
                                                                {r.type}
                                                            </td>
                                                            <td className="px-4 py-3 text-right text-green-400 font-semibold">
                                                                ₦{r.amount.toLocaleString()}
                                                            </td>
                                                        </tr>
                                                    ))}

                                                    {(data?.earnings ?? []).length === 0 && (
                                                        <tr>
                                                            <td colSpan={4} className="px-4 py-12 text-center">
                                                                <p className="text-gray-500">
                                                                    No earnings yet
                                                                </p>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Rules tab */}
                        {tab === 'rules' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                                    <Crown className="w-5 h-5 text-green-400" />
                                    <h2 className="text-2xl font-bold text-white">Program Rules</h2>
                                </div>

                                <p className="text-gray-400 mb-6">
                                    Understand how rewards work — and why Affiliates earn more.
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Standard Referral */}
                                    <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-green-500/10 to-white/[0.02] backdrop-blur-sm overflow-hidden">
                                        <CardContent className="p-6 space-y-4">
                                            <div className="flex items-center gap-2 pb-4 border-b border-white/10">
                                                <h3 className="text-lg font-bold text-white">
                                                    Standard Referral
                                                </h3>
                                            </div>

                                            <p className="text-gray-300 text-sm leading-relaxed">
                                                Earn{' '}
                                                <span className="text-green-400 font-bold">₦1,500</span>{' '}
                                                when someone signs up with your regular referral link
                                                and purchases a store.
                                            </p>

                                            <p className="text-gray-400 text-sm">
                                                Your earning power depends on your individual effort.
                                            </p>

                                            <div className="pt-2">
                                                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full"
                                                        style={{ width: '40%' }}
                                                    />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Affiliate Parent */}
                                    <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-green-500/10 to-white/[0.02] backdrop-blur-sm overflow-hidden">
                                        <CardContent className="p-6 space-y-4">
                                            <div className="flex items-center gap-2 pb-4 border-b border-white/10">
                                                <Crown className="w-5 h-5 text-green-400" />
                                                <h3 className="text-lg font-bold text-white">
                                                    Affiliate Parent
                                                </h3>
                                            </div>

                                            <p className="text-gray-300 text-sm leading-relaxed">
                                                Earn a boosted{' '}
                                                <span className="text-green-400 font-bold">₦2,500</span>{' '}
                                                per paying user when using your referral link as an
                                                official affiliate.
                                            </p>

                                            <p className="text-gray-400 text-sm">
                                                Plus, get a{' '}
                                                <span className="text-green-400 font-bold">₦500 override</span>{' '}
                                                when any of your direct children refer a paying user
                                                (they also earn{' '}
                                                <span className="text-green-400 font-bold">₦2,000</span>).
                                            </p>

                                            <div className="pt-2">
                                                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-green-600 via-green-500 to-green-400 rounded-full"
                                                        style={{ width: '100%' }}
                                                    />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Protection notice */}
                                <Card className="rounded-2xl border border-green-500/30 bg-gradient-to-br from-green-500/20 to-white/[0.02] backdrop-blur-sm">
                                    <CardContent className="p-6 flex gap-4">
                                        <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="font-bold text-white">Duplicate Protection</p>
                                            <p className="text-gray-300 text-sm mt-2">
                                                Only the earliest valid referral is credited. Circular or
                                                self-referrals won't earn rewards.
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Settings tab */}
                        {tab === 'settings' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                                    <ArrowUpRight className="w-5 h-5 text-green-400" />
                                    <h2 className="text-2xl font-bold text-white">Settings</h2>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm">
                                        <CardContent className="p-6 space-y-4">
                                            <h3 className="text-lg font-bold text-white">
                                                Payout Settings
                                            </h3>
                                            <p className="text-gray-400 text-sm">
                                                Manage where your affiliate payouts should be sent (bank
                                                details) and view payout history.
                                            </p>
                                            <Button className="w-full bg-green-500 hover:bg-green-600 text-black font-semibold">
                                                Manage Bank Details
                                            </Button>
                                        </CardContent>
                                    </Card>

                                    <Card className="rounded-2xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm">
                                        <CardContent className="p-6 space-y-4">
                                            <h3 className="text-lg font-bold text-white">Links & QR</h3>
                                            <p className="text-gray-400 text-sm">
                                                Copy your referral URLs and generate a QR for quick
                                                sharing.
                                            </p>
                                            <div className="flex gap-2">
                                                <Input
                                                    readOnly
                                                    value={affiliateLink}
                                                    className="bg-white/5 border-white/20 text-xs"
                                                />
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={copyLink}
                                                    className="bg-green-500/20 hover:bg-green-500/30 text-green-400"
                                                >
                                                    <Copy className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}