/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import React, { Dispatch, SetStateAction, useEffect, useState } from 'react'
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogOverlay,
    DialogTitle,
} from '@/components/ui/dialog'
import { X, ShoppingCart } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Image from 'next/image'
import { Button } from '../ui/button'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useUser } from '@/hooks/use-auth'
import { useCollections } from '@/hooks/useCollections'
import { useRootUser } from '@/hooks/useRootUser'
import { useAuthModal } from '@/app/contexts/auth-modal-context'

interface PageProps {
    isOpen: boolean
    setIsOpen: Dispatch<SetStateAction<boolean>>
}

export const targetedPacks = [
    {
        timeFrame: 3600,
        type: 'targeted',
        price: 50,
        icon: '/assets/targeted1h.png',
        time: '1 hour',
        name: 'Targeted Hour Pack',
        minQuantity: 2, // 👈 enforce min
    },
    {
        timeFrame: 21600,
        type: 'targeted',
        price: 275,
        icon: '/assets/targeted6h.png',
        time: '6 hours',
        name: 'Targeted 6 Hour Pack',
        minQuantity: 0,
    },
    {
        timeFrame: 43200,
        type: 'targeted',
        price: 500,
        icon: '/assets/targeted12h.png',
        time: '12 hours',
        name: 'Targeted 12 Hour Pack',
        minQuantity: 0,
    },
]

export const visibilityPacks = [
    {
        timeFrame: 3600,
        type: 'visibility',
        price: 50,
        icon: '/assets/visibility1h.png',
        time: '1 hour',
        name: 'Visibility Hour Pack',
        minQuantity: 2,
    },
    {
        timeFrame: 21600,
        type: 'visibility',
        price: 275,
        icon: '/assets/visibility6h.png',
        time: '6 hours',
        name: 'Visibility 6 Hour Pack',
        minQuantity: 0,
    },
    {
        timeFrame: 43200,
        type: 'visibility',
        price: 500,
        icon: '/assets/visibility12h.png',
        time: '12 hours',
        name: 'Visibility 12 Hour Pack',
        minQuantity: 0,
    },
]

function makeBoostPack(name: string, innerQuantity: number, base: typeof targetedPacks, icon: string, price: number) {
    return {
        name,
        type: base[0].type,
        price,
        packs: base.map(pack => ({ ...pack, quantity: innerQuantity })),
        icon,
    }
}

const targetedBoostPacks = [
    makeBoostPack('Targeted 6-Pack Bundle', 6, targetedPacks, '/assets/sixPackBundle.png', 4400),
    makeBoostPack('Targeted 12-Pack Bundle', 12, targetedPacks, '/assets/twelvePackBundle.png', 8500),
]

const visibilityBoostPacks = [
    makeBoostPack('Visibility 6-Pack Bundle', 6, visibilityPacks, '/assets/sixPackBundle.png', 4400),
    makeBoostPack('Visibility 12-Pack Bundle', 12, visibilityPacks, '/assets/sixPackBundle.png', 8500),
]

const formatPrice = (price: number) =>
    '₦' + new Intl.NumberFormat('en-NG').format(price);

export const ResourcePackModal: React.FC<PageProps> = ({ isOpen, setIsOpen }) => {
    const [cart, setCart] = useState<any[]>([])
    const [cartOpen, setCartOpen] = useState(false)
    const [processing, setProcessing] = useState(false)
    const { isLoaded, isSignedIn, user } = useUser();
    const { collections, mutateCollections } = useCollections();
    const { rootUser: userDetails } = useRootUser();
    const { openSignIn } = useAuthModal();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const refreshCollections = async () => {
            await mutateCollections();
            toast.success('Payment successful! Your packs have been added.');
        }
        if (params.get('payment') === 'success') {
            refreshCollections();
            // Clean up URL
            window.history.replaceState({}, '', window.location.pathname);
        }
    }, [mutateCollections]);

    const addToCart = (item: any) => {
        setCart(prev => {
            const exists = prev.find(p => p.name === item.name && p.type === item.type)
            if (exists) {
                return prev.map(p =>
                    p.name === item.name && p.type === item.type
                        ? { ...p, quantity: p.quantity + 1 }
                        : p
                )
            }
            return [...prev, { ...item, quantity: item.minQuantity || 1 }]
        })
        if (item.minQuantity === 2) {
            toast.success(`${item.name} added to cart.`)
        }
        else {
            toast.success(`${item.name} added to cart`)
        }
    }

    const removeFromCart = (item: any) => {
        setCart(prev =>
            prev
                .map(p => {
                    if (p.name === item.name && p.type === item.type) {

                        // special case: packs that start at 2 should go directly to 0
                        if (p.minQuantity === 2 && p.quantity === 2) {
                            return { ...p, quantity: 0 }
                        }

                        return { ...p, quantity: p.quantity - 1 }
                    }
                    return p
                })
                .filter(p => p.quantity > 0)
        )
        toast.error(`${item.name} removed from cart`)
    }

    const totalPrice: number = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const startCheckOut = () => {
        if (!isSignedIn) {
            openSignIn();
            return;
        }

        startPaystackCheckOut();
    }

    const startPaystackCheckOut = async () => {
        if (!isSignedIn) {
            toast.error('Please sign in to use this feature')
            return;
        }
        if (!user?.id || !isLoaded) {
            toast.error('Clerk is initializing. Please wait a moment and try again')
            return;
        }
        if (!userDetails) {
            toast.error('Unauthorized! Please sign in and reload the page');
            openSignIn();
            return;
        }
        setProcessing(true);

        try {
            const res = await fetch('/api/paystack/initiate-direct', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: userDetails.email,
                    itemsTotal: totalPrice,
                    sellerId: 'MARKETBLACK',
                    buyerId: userDetails.id,
                    type: 'Resource Pack',
                    status: 'Pending',
                    redirectTo: window.location.href,
                    clerkId: user?.id,
                    cart,
                }),
            });

            const data = await res.json();
            if (data?.authorization_url) {
                window.location.href = data?.authorization_url;
            } else {
                toast.error('Failed to start Checkout');
            }
        } catch (error) {
            console.log('error', error)
            toast.error('Something went wrong. Please check your network and try again.');
        } finally {
            setProcessing(false)
        }
    }

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent
                    className="border-0 max-h-[95dvh] w-[90dvw] max-w-none flex py-2 pl-3! pr-1 bg-cssWhite z-[1400]"
                >
                    <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl w-full grow overflow-y-auto space-y-4 p-6 pt-0 px-4">
                        {/* HEADER */}
                        <div className="sticky top-0 z-100 bg-gradient-to-br from-slate-50 to-blue-50 pt-2">
                            <div className="flex gap-x-6 items-center justify-between pb-4 border-b-2 border-gray-200">
                                <div className="flex-1">
                                    <DialogTitle className="font-inter font-extrabold text-2xl md:text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent uppercase">
                                        Power Up Your Contents
                                    </DialogTitle>
                                    <p className="text-sm text-gray-600 mt-1 font-medium">
                                        Boost your reach and engagement
                                    </p>
                                </div>


                                <div className="flex gap-3 items-center">
                                    {/* Cart Button */}
                                    <button
                                        className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 flex justify-center items-center shrink-0 cursor-pointer shadow-lg hover:shadow-xl transition-all"
                                        onClick={() => setCartOpen(true)}
                                    >
                                        <ShoppingCart className={cn("size-7 text-white", cart.length > 0 && 'animate-shake')} />
                                        {cart.length > 0 && (
                                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white">
                                                {cart.length}
                                            </span>
                                        )}
                                    </button>

                                    {/* Close Button */}
                                    <DialogClose asChild>
                                        <button className="w-12 h-12 rounded-xl bg-red-500 hover:bg-red-600 flex items-center justify-center text-white transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl">
                                            <X className="size-6 stroke-[2.5]" />
                                        </button>
                                    </DialogClose>
                                </div>
                            </div>
                        </div>

                        <p className="font-medium font-instrument bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center text-gray-700 shadow-sm border-2 border-gray-100">
                            🚀 Get more eyes, reach the right audience, and boost your visibility on Circles.
                        </p>

                        {/* TABS */}
                        <Tabs defaultValue="store" className="w-full mt-6">
                            <TabsList className="w-full flex gap-x-3 bg-white/90 backdrop-blur-sm font-inter relative z-10 h-fit border border-gray-200 p-2 rounded-xl shadow-sm">
                                <TabsTrigger
                                    value="store"
                                    className="flex-1 py-3 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white font-semibold transition-all"
                                >
                                    🏪 Store
                                </TabsTrigger>
                                <TabsTrigger
                                    value="collection"
                                    className="flex-1 py-3 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white font-semibold transition-all"
                                >
                                    📦 My Collections
                                </TabsTrigger>
                            </TabsList>

                            {/* STORE */}
                            <TabsContent value="store" className="space-y-6 px-1 pt-4">
                                <Tabs defaultValue="visibility" className="w-full">
                                    <TabsList className="w-full flex gap-x-3 bg-gradient-to-r from-blue-100 to-purple-100 font-inter relative z-10 h-fit border border-blue-200 p-2 rounded-xl shadow-sm">
                                        <TabsTrigger
                                            value="visibility"
                                            className="flex-1 py-2.5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md font-semibold transition-all"
                                        >
                                            👁️ Visibility
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="targeted"
                                            className="flex-1 py-2.5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md font-semibold transition-all"
                                        >
                                            🎯 Targeted
                                        </TabsTrigger>
                                    </TabsList>

                                    {/* VISIBILITY */}
                                    <TabsContent value="visibility" className="py-6 space-y-8 pb-8">
                                        <h3 className="font-extrabold text-2xl text-gray-800 font-inter flex items-center gap-2">
                                            <span className="w-1.5 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></span>
                                            Resource Packs
                                        </h3>

                                        <div className="space-y-4">
                                            {visibilityPacks.map((pack, idx) => (
                                                <div
                                                    key={idx}
                                                    className="group flex border-2 border-gray-200 py-6 bg-white hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 rounded-2xl px-4 shadow-md hover:shadow-xl transition-all duration-300 justify-between items-center gap-x-4 hover:border-blue-300"
                                                >
                                                    <div className="relative">
                                                        <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                                            <Image
                                                                alt="Resource Pack"
                                                                src={pack.icon || '/assets/bundle.png'}
                                                                width={100}
                                                                height={100}
                                                                className="object-contain rounded w-auto h-16"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className='flex-1 max-w-full'>
                                                        <p className='font-instrument font-bold text-gray-800 text-center text-lg'>{pack.name}</p>
                                                        <p className='text-sm text-gray-500 text-center mt-1'>{pack.time} boost</p>
                                                    </div>

                                                    <div className="shrink-0 flex flex-col items-end gap-y-3">
                                                        <p className="font-extrabold font-inter text-xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                                            ₦{pack.price.toLocaleString()}
                                                        </p>
                                                        <div className="flex gap-2 items-center bg-gray-50 rounded-lg p-1.5 border border-gray-200">
                                                            <Button
                                                                size="sm"
                                                                onClick={() => removeFromCart(pack)}
                                                                className='h-9 w-9 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold'
                                                            >
                                                                -
                                                            </Button>
                                                            <span className='w-8 text-center font-bold text-gray-700'>
                                                                {cart.find(c => c.name === pack.name)?.quantity || 0}
                                                            </span>
                                                            <Button
                                                                size="sm"
                                                                onClick={() => addToCart(pack)}
                                                                className='h-9 w-9 rounded-lg bg-green-500 hover:bg-green-600 text-white font-bold'
                                                            >
                                                                +
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <h3 className="font-extrabold text-2xl text-gray-800 font-inter flex items-center gap-2 mt-8">
                                            <span className="w-1.5 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></span>
                                            Resource Bundles
                                            <span className="text-sm font-normal bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">Best Value!</span>
                                        </h3>

                                        <div className="space-y-4">
                                            {visibilityBoostPacks.map((pack, idx) => (
                                                <div
                                                    key={idx}
                                                    className="group relative overflow-hidden flex border-2 border-green-200 py-6 bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 rounded-2xl px-4 shadow-lg hover:shadow-2xl transition-all duration-300 justify-between items-center gap-x-4"
                                                >
                                                    <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-bl-xl">
                                                        BUNDLE
                                                    </div>

                                                    <div className="relative">
                                                        <div className="w-24 h-24 bg-white rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-md">
                                                            <Image
                                                                alt="Resource Pack"
                                                                src={pack.icon || '/assets/bundle.png'}
                                                                width={100}
                                                                height={100}
                                                                className="object-contain rounded w-auto h-20"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className='flex-1 max-w-full'>
                                                        <p className='font-bold text-gray-800 text-center text-lg'>{pack.name}</p>
                                                        <p className='text-sm text-gray-600 text-center mt-1'>Save big on bulk!</p>
                                                    </div>

                                                    <div className="shrink-0 flex flex-col items-end gap-y-3">
                                                        <p className="font-extrabold font-inter text-2xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                                            ₦{pack.price.toLocaleString()}
                                                        </p>
                                                        <div className="flex gap-2 items-center bg-white rounded-lg p-1.5 border-2 border-green-200">
                                                            <Button
                                                                size="sm"
                                                                onClick={() => removeFromCart(pack)}
                                                                className='h-9 w-9 rounded-lg bg-red-500 hover:bg-red-600'
                                                            >
                                                                -
                                                            </Button>
                                                            <span className='w-8 text-center font-bold text-gray-700'>
                                                                {cart.find(c => c.name === pack.name)?.quantity || 0}
                                                            </span>
                                                            <Button
                                                                size="sm"
                                                                onClick={() => addToCart(pack)}
                                                                className='h-9 w-9 rounded-lg bg-green-500 hover:bg-green-600'
                                                            >
                                                                +
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </TabsContent>

                                    {/* TARGETED - Similar styling */}
                                    <TabsContent value="targeted" className="py-6 pb-8 space-y-8">
                                        <h3 className="font-extrabold text-2xl text-gray-800 font-inter flex items-center gap-2">
                                            <span className="w-1.5 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></span>
                                            Resource Packs
                                        </h3>

                                        <div className="space-y-4">
                                            {targetedPacks.map((pack, idx) => (
                                                <div
                                                    key={idx}
                                                    className="group flex border-2 border-gray-200 py-6 bg-white hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 rounded-2xl px-4 shadow-md hover:shadow-xl transition-all duration-300 justify-between items-center gap-x-4 hover:border-blue-300"
                                                >
                                                    <div className="relative">
                                                        <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                                            <Image
                                                                alt="Resource Pack"
                                                                src={pack.icon || '/assets/bundle.png'}
                                                                width={100}
                                                                height={100}
                                                                className="object-contain rounded w-auto h-16"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className='flex-1 max-w-full'>
                                                        <p className='font-bold text-gray-800 text-center text-lg'>{pack.name}</p>
                                                        <p className='text-sm text-gray-500 text-center mt-1'>{pack.time} boost</p>
                                                    </div>

                                                    <div className="shrink-0 flex flex-col items-end gap-y-3">
                                                        <p className="font-extrabold font-inter text-xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                                            ₦{pack.price.toLocaleString()}
                                                        </p>
                                                        <div className="flex gap-2 items-center bg-gray-50 rounded-lg p-1.5 border border-gray-200">
                                                            <Button
                                                                size="sm"
                                                                onClick={() => removeFromCart(pack)}
                                                                className='h-9 w-9 rounded-lg bg-red-500 hover:bg-red-600'
                                                            >
                                                                -
                                                            </Button>
                                                            <span className='w-8 text-center font-bold text-gray-700'>
                                                                {cart.find(c => c.name === pack.name)?.quantity || 0}
                                                            </span>
                                                            <Button
                                                                size="sm"
                                                                onClick={() => addToCart(pack)}
                                                                className='h-9 w-9 rounded-lg bg-green-500 hover:bg-green-600'
                                                            >
                                                                +
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <h3 className="font-extrabold text-2xl text-gray-800 font-inter flex items-center gap-2 mt-8">
                                            <span className="w-1.5 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></span>
                                            Resource Bundles
                                            <span className="text-sm font-normal bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">Best Value!</span>
                                        </h3>

                                        <div className="space-y-4">
                                            {targetedBoostPacks.map((pack, idx) => (
                                                <div
                                                    key={idx}
                                                    className="group relative overflow-hidden flex border-2 border-green-200 py-6 bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 rounded-2xl px-4 shadow-lg hover:shadow-2xl transition-all duration-300 justify-between items-center gap-x-4"
                                                >
                                                    <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-bl-xl">
                                                        BUNDLE
                                                    </div>

                                                    <div className="relative">
                                                        <div className="w-24 h-24 bg-white rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-md">
                                                            <Image
                                                                alt="Resource Pack"
                                                                src={pack.icon || '/assets/bundle.png'}
                                                                width={100}
                                                                height={100}
                                                                className="object-contain rounded w-auto h-20"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className='flex-1 max-w-full'>
                                                        <p className='font-bold text-gray-800 text-center text-lg'>{pack.name}</p>
                                                        <p className='text-sm text-gray-600 text-center mt-1'>Save big on bulk!</p>
                                                    </div>

                                                    <div className="shrink-0 flex flex-col items-end gap-y-3">
                                                        <p className="font-extrabold font-inter text-2xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                                            ₦{pack.price.toLocaleString()}
                                                        </p>
                                                        <div className="flex gap-2 items-center bg-white rounded-lg p-1.5 border-2 border-green-200">
                                                            <Button
                                                                size="sm"
                                                                onClick={() => removeFromCart(pack)}
                                                                className='h-9 w-9 rounded-lg bg-red-500 hover:bg-red-600'
                                                            >
                                                                -
                                                            </Button>
                                                            <span className='w-8 text-center font-bold text-gray-700'>
                                                                {cart.find(c => c.name === pack.name)?.quantity || 0}
                                                            </span>
                                                            <Button
                                                                size="sm"
                                                                onClick={() => addToCart(pack)}
                                                                className='h-9 w-9 rounded-lg bg-green-500 hover:bg-green-600'
                                                            >
                                                                +
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </TabsContent>
                                </Tabs>

                                {/* Proceed to Cart Button */}
                                <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-white via-white to-transparent pt-6 pb-4 -mx-1 px-1">
                                    <Button
                                        className='w-full text-lg h-fit py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-xl hover:shadow-2xl transition-all duration-300 font-bold'
                                        onClick={() => setCartOpen(true)}
                                    >
                                        <ShoppingCart className={cn("h-6 w-6 mr-2", cart.length > 0 && 'animate-shake')} />
                                        <span>Proceed to Cart {cart.length > 0 && `(${cart.length})`}</span>
                                    </Button>
                                </div>
                            </TabsContent>

                            {/* COLLECTION TAB */}
                            <TabsContent value="collection" className="space-y-6 px-1 pt-4">
                                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                                    <p className="text-sm text-blue-800">
                                        📊 View your purchased packs and bundles here
                                    </p>
                                </div>

                                <Tabs defaultValue="visibility" className="w-full">
                                    <TabsList className="w-full flex gap-x-3 bg-gradient-to-r from-blue-100 to-purple-100 font-inter relative z-10 h-fit border border-blue-200 p-2 rounded-xl shadow-sm">
                                        <TabsTrigger
                                            value="visibility"
                                            className="flex-1 py-2.5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md font-semibold transition-all"
                                        >
                                            👁️ Visibility
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="targeted"
                                            className="flex-1 py-2.5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md font-semibold transition-all"
                                        >
                                            🎯 Targeted
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="visibility" className="py-6 space-y-8 pb-8">
                                        <div>
                                            <h3 className="font-extrabold text-2xl text-gray-800 font-inter flex items-center gap-2">
                                                <span className="w-1.5 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></span>
                                                Resource Packs
                                            </h3>

                                            <div className='space-y-4 mt-6'>
                                                {visibilityPacks.map((pack, idx) => {
                                                    const userPack = collections?.packs?.find(
                                                        p => p.type === 'visibility' && p.timeSpan === pack.timeFrame
                                                    );
                                                    const availableCount = userPack ? (userPack.quantity || 0) - (userPack.used || 0) : 0;

                                                    return (
                                                        <div
                                                            key={idx}
                                                            className="flex border-2 border-gray-200 py-6 bg-white rounded-2xl px-4 shadow-md justify-between items-center gap-x-4"
                                                        >
                                                            <div className="relative">
                                                                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center">
                                                                    <Image
                                                                        alt="Resource Pack"
                                                                        src={pack.icon || '/assets/bundle.png'}
                                                                        width={100}
                                                                        height={100}
                                                                        className="object-contain rounded w-auto h-16"
                                                                    />
                                                                </div>
                                                            </div>

                                                            <p className='flex-1 max-w-full font-bold text-gray-800 text-center text-lg'>{pack.name}</p>

                                                            <div className="shrink-0 flex flex-col items-end p-2">
                                                                <span className={`font-bold text-2xl ${availableCount > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                                                    {availableCount}
                                                                </span>
                                                                <span className="text-xs text-gray-500">available</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {!collections?.packs?.some(p => p.type === 'visibility') && (
                                                <div className="mt-6 bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center">
                                                    <div className="text-6xl mb-4">📦</div>
                                                    <h4 className="font-bold text-lg text-gray-700 mb-2">No Visibility Packs Yet</h4>
                                                    <p className="text-gray-500 text-sm">Purchase packs from the Store tab to see them here</p>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <h3 className="font-extrabold text-2xl text-gray-800 font-inter flex items-center gap-2">
                                                <span className="w-1.5 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></span>
                                                Resource Bundles
                                            </h3>

                                            <div className='space-y-4 mt-6'>
                                                {visibilityBoostPacks.map((pack, idx) => {
                                                    const userBundle = collections?.bundles?.find(
                                                        b => b.name === pack.name
                                                    );
                                                    const availableCount = userBundle?.quantity || 0;

                                                    return (
                                                        <div
                                                            key={idx}
                                                            className="flex border-2 border-green-200 py-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl px-4 shadow-md justify-between items-center gap-x-4"
                                                        >
                                                            <div className="relative">
                                                                <div className="w-24 h-24 bg-white rounded-xl flex items-center justify-center shadow-md">
                                                                    <Image
                                                                        alt="Resource Pack"
                                                                        src={pack.icon || '/assets/bundle.png'}
                                                                        width={100}
                                                                        height={100}
                                                                        className="object-contain rounded w-auto h-20"
                                                                    />
                                                                </div>
                                                            </div>

                                                            <p className='flex-1 max-w-full font-bold text-gray-800 text-center text-lg'>
                                                                {pack.name}
                                                            </p>

                                                            <div className="shrink-0 flex flex-col items-end p-2">
                                                                <span className={`font-bold text-2xl ${availableCount > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                                                    {availableCount}
                                                                </span>
                                                                <span className="text-xs text-gray-500">available</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {!collections?.bundles?.some(b => visibilityBoostPacks.some(p => p.name === b.name)) && (
                                                <div className="mt-6 bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center">
                                                    <div className="text-6xl mb-4">🎁</div>
                                                    <h4 className="font-bold text-lg text-gray-700 mb-2">No Visibility Bundles Yet</h4>
                                                    <p className="text-gray-500 text-sm">Purchase bundles from the Store tab for better value</p>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>

                                    {/* TARGETED */}
                                    <TabsContent value="targeted" className="py-6 pb-8 space-y-8">
                                        <div>
                                            <h3 className="font-extrabold text-2xl text-gray-800 font-inter flex items-center gap-2">
                                                <span className="w-1.5 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></span>
                                                Resource Packs
                                            </h3>

                                            <div className='space-y-4 mt-6'>
                                                {targetedPacks.map((pack, idx) => {
                                                    const userPack = collections?.packs?.find(
                                                        p => p.type === 'targeted' && p.timeSpan === pack.timeFrame
                                                    );
                                                    const availableCount = userPack ? (userPack.quantity || 0) - (userPack.used || 0) : 0;

                                                    return (
                                                        <div
                                                            key={idx}
                                                            className="flex border-2 border-gray-200 py-6 bg-white rounded-2xl px-4 shadow-md justify-between items-center gap-x-4"
                                                        >
                                                            <div className="relative">
                                                                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center">
                                                                    <Image
                                                                        alt="Resource Pack"
                                                                        src={pack.icon || '/assets/bundle.png'}
                                                                        width={100}
                                                                        height={100}
                                                                        className="object-contain rounded w-auto h-16"
                                                                    />
                                                                </div>
                                                            </div>

                                                            <p className='flex-1 max-w-full font-bold text-gray-800 text-center text-lg'>{pack.name}</p>

                                                            <div className="shrink-0 flex flex-col items-end p-2">
                                                                <span className={`font-bold text-2xl ${availableCount > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                                                    {availableCount}
                                                                </span>
                                                                <span className="text-xs text-gray-500">available</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {!collections?.packs?.some(p => p.type === 'targeted') && (
                                                <div className="mt-6 bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center">
                                                    <div className="text-6xl mb-4">📦</div>
                                                    <h4 className="font-bold text-lg text-gray-700 mb-2">No Targeted Packs Yet</h4>
                                                    <p className="text-gray-500 text-sm">Purchase packs from the Store tab to see them here</p>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <h3 className="font-extrabold text-2xl text-gray-800 font-inter flex items-center gap-2">
                                                <span className="w-1.5 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></span>
                                                Resource Bundles
                                            </h3>

                                            <div className='space-y-4 mt-6'>
                                                {targetedBoostPacks.map((pack, idx) => {
                                                    const userBundle = collections?.bundles?.find(
                                                        b => b.name === pack.name
                                                    );
                                                    const availableCount = userBundle?.quantity || 0;

                                                    return (
                                                        <div
                                                            key={idx}
                                                            className="flex border-2 border-green-200 py-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl px-4 shadow-md justify-between items-center gap-x-4"
                                                        >
                                                            <div className="relative">
                                                                <div className="w-24 h-24 bg-white rounded-xl flex items-center justify-center shadow-md">
                                                                    <Image
                                                                        alt="Resource Pack"
                                                                        src={pack.icon || '/assets/bundle.png'}
                                                                        width={100}
                                                                        height={100}
                                                                        className="object-contain rounded w-auto h-20"
                                                                    />
                                                                </div>
                                                            </div>

                                                            <p className='flex-1 max-w-full font-bold text-gray-800 text-center text-lg'>
                                                                {pack.name}
                                                            </p>

                                                            <div className="shrink-0 flex flex-col items-end p-2">
                                                                <span className={`font-bold text-2xl ${availableCount > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                                                    {availableCount}
                                                                </span>
                                                                <span className="text-xs text-gray-500">available</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {!collections?.bundles?.some(b => targetedBoostPacks.some(p => p.name === b.name)) && (
                                                <div className="mt-6 bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center">
                                                    <div className="text-6xl mb-4">🎁</div>
                                                    <h4 className="font-bold text-lg text-gray-700 mb-2">No Targeted Bundles Yet</h4>
                                                    <p className="text-gray-500 text-sm">Purchase bundles from the Store tab for better value</p>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </TabsContent>
                        </Tabs>
                    </div>
                </DialogContent>
            </Dialog>

            {/* CART MODAL */}
            <Dialog open={cartOpen} onOpenChange={setCartOpen}>
                <DialogOverlay className="bg-black/70 fixed inset-0" />
                <DialogContent className="bg-gradient-to-br from-white to-gray-50 rounded-2xl max-w-lg w-full py-4 pb-2 px-6 space-y-2 shadow-2xl border-2 border-gray-200 h-[95dvh] w-[95dvw] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] duration-200">
                    {/* Close Button */}
                    <DialogClose asChild className="absolute right-4 top-4">
                        <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-red-100 flex items-center justify-center text-gray-600 hover:text-red-600 transition-all duration-200 hover:scale-110">
                            <X className="size-5 stroke-[2.5]" />
                        </button>
                    </DialogClose>

                    {/* Header */}
                    <div className="space-y-5 shrink-0">
                        <DialogTitle className="font-inter font-extrabold text-3xl bg-gradient-to-r from-blue-600 via-green-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
                            <ShoppingCart className="size-8 text-blue-600" />
                            Your Cart
                        </DialogTitle>
                        <div className="flex justify-between items-center bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4">
                            <span className="text-gray-700 font-semibold">Total Amount:</span>
                            <span className="text-2xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                {formatPrice(totalPrice)}
                            </span>
                        </div>
                    </div>

                    {/* Cart Items */}
                    <div className="space-y-3 grow overflow-y-auto overflow-x-hidden px-1 pr-2 pt-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                        {cart.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 px-4">
                                <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-4">
                                    <ShoppingCart className="size-12 text-gray-400" />
                                </div>
                                <h3 className="font-bold text-xl text-gray-700 mb-2">Your cart is empty</h3>
                                <p className="text-gray-500 text-center text-sm">
                                    Add some packs or bundles to get started!
                                </p>
                            </div>
                        ) : (
                            cart.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="group relative bg-white hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 border-2 border-gray-200 hover:border-blue-300 rounded-xl p-4 transition-all duration-300 shadow-sm hover:shadow-md"
                                >
                                    {/* Remove button */}
                                    <button
                                        onClick={() => {
                                            // Remove all items of this type
                                            setCart(prev => prev.filter(p => !(p.name === item.name && p.type === item.type)))
                                        }}
                                        className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white opacity-80 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
                                        title="Remove from cart"
                                    >
                                        <X className="size-4 stroke-[3]" />
                                    </button>

                                    <div className="flex justify-between items-start gap-4">
                                        {/* Item Details */}
                                        <div className="flex-1 space-y-3">
                                            <div>
                                                <h4 className="font-bold text-gray-800 text-base leading-tight">{item.name}</h4>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {formatPrice(item.price)} each
                                                </p>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div className="flex gap-2 items-center">
                                                <Button
                                                    size="sm"
                                                    onClick={() => removeFromCart(item)}
                                                    className="h-9 w-9 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold shadow-sm"
                                                >
                                                    -
                                                </Button>
                                                <div className="flex flex-col items-center min-w-[50px]">
                                                    <span className="text-xl font-bold text-gray-800">{item.quantity}</span>
                                                    <span className="text-[10px] text-gray-500">qty</span>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    onClick={() => addToCart(item)}
                                                    className="h-9 w-9 rounded-lg bg-green-500 hover:bg-green-600 text-white font-bold shadow-sm"
                                                >
                                                    +
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Item Total Price */}
                                        <div className="flex flex-col items-end justify-between h-full">
                                            <div className="text-right">
                                                <div className="text-xs text-gray-500 mb-1">Subtotal</div>
                                                <div className="text-xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                                    {formatPrice(item.price * item.quantity)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Action Buttons */}
                    {cart.length > 0 && (
                        <div className="space-y-3 pt-4 border-t-2 border-gray-200 shrink-0">
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    onClick={() => setCart([])}
                                    className='flex-1 h-12 rounded-xl border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-semibold transition-all'
                                    disabled={processing}
                                >
                                    <X className="mr-2 h-5 w-5" />
                                    Clear Cart
                                </Button>
                                <Button
                                    onClick={() => startCheckOut()}
                                    disabled={processing}
                                    className="flex-1 h-12 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold shadow-lg hover:shadow-xl transition-all duration-300"
                                >
                                    {processing ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart className="mr-2 h-5 w-5" />
                                            Checkout
                                        </>
                                    )}
                                </Button>
                            </div>

                            {/* Cart Summary */}
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex justify-between items-center">
                                <span className="text-sm text-gray-700">
                                    <span className="font-bold">{cart.length}</span> item{cart.length !== 1 ? 's' : ''} in cart
                                </span>
                                <span className="text-sm text-gray-700">
                                    <span className="font-bold">{cart.reduce((acc, item) => acc + item.quantity, 0)}</span> total units
                                </span>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

        </>
    )
}
