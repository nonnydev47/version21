/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Check, Loader2, Menu, ArrowLeft, X, TrendingUp, AlertTriangle, Package, Minus, Plus, Eye, UserIcon, AlertCircle, HeadsetIcon, LogOut, MapPin, CheckCircle } from 'lucide-react'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { TransactionChatRoomForCheckout } from '../page'
import { User } from '@/types/finalSchema'
import { TbCurrencyNaira } from 'react-icons/tb'
import { toast } from 'sonner'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useSupabaseClient } from '@/lib/supabaseClient'
import { useTransactionChatRoom } from '@/hooks/use-TransactionChatRoom'
import { useUser } from '@/hooks/use-auth'
import CirclesLoader from '@/components/custom-ui/circles-loader'
import CheckOutFooter from './checkoutFooter'

type MessageStatus = 'sending' | 'sent' | 'failed';

interface PageProps {
    transactionRoom: TransactionChatRoomForCheckout | null;
    buyerId?: string;
    transactionType: string;
}

interface SecurityWarning {
    id: number;
    text: string;
}

const SECURITY_WARNINGS: SecurityWarning[] = [
    {
        id: 1,
        text: "MarketBlack is not liable for any product purchase made outside the platform.",
    },
    {
        id: 2,
        text: "Make sure you agree on delivery terms before making payment.",
    },
    {
        id: 3,
        text: "Beware of fraud. Make payments only to MarketBlack International Limited Account.",
    },
];

type Message = {
    id: string;
    content: string;
    senderId: string;
    recipientId: string;
    createdAt?: Date;
    sender?: { id: string; username?: string | null };
    recipient?: { id: string; username?: string | null };
    status?: MessageStatus;
};

const normalizeMessages = (dbMessages: any[]): Message[] => {
    return dbMessages.map(msg => ({
        id: msg.id,
        content: msg.content,
        senderId: msg.senderId,
        recipientId: msg.recipientId,
        createdAt: msg.createdAt ? new Date(msg.createdAt) : undefined,
        sender: msg.sender ? { id: msg.sender.id, username: msg.sender.username } : undefined,
        recipient: msg.recipient ? { id: msg.recipient.id, username: msg.recipient.username } : undefined,
        status: (msg.status as MessageStatus) || 'sent',
    }));
};

const getAllowedRecipients = (role: string, participants: any[], transactionType: string) => {
    if (transactionType === 'Upsell') {
        switch (role) {
            case "BUYER":
                return participants.filter((p) => p.role === "UPSELLER");
            case "VENDOR":
                return participants.filter((p) => p.role === "UPSELLER");
            case "UPSELLER":
                return participants.filter((p) => p.role !== "UPSELLER");
            default:
                return [];
        }
    }
    else {
        switch (role) {
            case "BUYER":
                return participants.filter((p) => p.role !== "VENDOR");
            case "VENDOR":
                return participants.filter((p) => p.role !== "BUYER");
            default:
                return [];
        }
    }
};

const toDate = (d?: Date | string | number): Date | undefined => {
    if (!d) return undefined;
    const date = typeof d === 'string' || typeof d === 'number' ? new Date(d) : d;
    if (isNaN(date.getTime())) return undefined;
    return date;
};

const formatTime = (d?: Date | string | number): string => {
    const date = toDate(d);
    if (!date) return '';
    return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
};

export const CheckOutClient: React.FC<PageProps> = ({ transactionRoom, buyerId, transactionType }) => {

    const supabase = useSupabaseClient();
    const { user, isLoaded } = useUser();
    const router = useRouter()
    const participants = useMemo(
        () => transactionRoom?.participants ?? [],
        [transactionRoom?.participants]
    );
    const participant = useMemo(
        () => participants.find((p) => p.user.id === user?.id) ?? null,
        [participants, user?.id]
    );

    // Transaction content
    const roomContent =
        transactionType === 'Buy'
            ? transactionRoom?.buy?.content
            : transactionType === 'Resell'
                ? transactionRoom?.resell?.content
                : transactionRoom?.upsell?.content;

    // Local mutable states for pricing/content
    const [localUpsell, setLocalUpsell] = useState(transactionRoom?.upsell);
    const [localResell, setLocalResell] = useState(transactionRoom?.resell);
    const [quantity, setQuantity] = useState(1);

    const [currentWarningIdx, setCurrentWarningIdx] = useState(0);

    const [isLoadingRequests, setIsLoadingRequests] = useState(false)

    // Chat & negotiation states
    const [messages, setMessages] = useState<Message[]>(normalizeMessages(transactionRoom?.transactionMessages ?? []));
    const [allowedRecipients, setAllowedRecipients] = useState<User[]>([]);
    const [selectedRecipient, setSelectedRecipient] = useState<User | null>(null);

    const [pendingPriceRequest, setPendingPriceRequest] = useState<any>(null);
    const [outgoingRequest, setOutgoingRequest] = useState<any>(null);
    const [hasPendingRequest, setHasPendingRequest] = useState(false);
    const [counterOfferMode, setCounterOfferMode] = useState(false);

    // Realtime
    const { status: chatRoomStatus, latestNegotiation, negotiations, payments, messages: transactionMessages, hasPending, incoming: hasIncomingRequest, paymentStatus } = useTransactionChatRoom(transactionRoom?.id, supabase, participant?.user.id)

    // Derived UI states
    const [canAcceptPrice, setCanAcceptPrice] = useState(false);

    // Payment & checkout

    const isPaymentCompleted = paymentStatus && ['success', 'completed', 'verified'].includes(paymentStatus.toLowerCase());
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [fundsReleased, setFundsReleased] = useState(false);
    const [releasingFunds, setReleasingFunds] = useState(false);

    // UI / dialog states
    const [adjustPriceOpen, setAdjustPriceOpen] = useState(false);
    const [viewRequestsOpen, setViewRequestsOpen] = useState(false);
    const [securityCheck, setSecurityCheck] = useState(false);
    const [reportIssueOpen, setReportIssueOpen] = useState(false);
    const [contactSupportOpen, setContactSupportOpen] = useState(false);

    // Forms
    const [issueType, setIssueType] = useState('');
    const [issueDescription, setIssueDescription] = useState('');
    const [submittingIssue, setSubmittingIssue] = useState(false);

    const [supportSubject, setSupportSubject] = useState('');
    const [supportMessage, setSupportMessage] = useState('');
    const [supportName, setSupportName] = useState('');
    const [supportEmail, setSupportEmail] = useState('');
    const [submittingSupport, setSubmittingSupport] = useState(false);

    const [newPrice, setNewPrice] = useState('');
    const [newUpsellPrice, setNewUpsellPrice] = useState('');
    const [priceChangeReason, setPriceChangeReason] = useState('');
    const [submittingPriceChange, setSubmittingPriceChange] = useState(false);
    const [decliningRequest, setDecliningRequest] = useState(false);
    const [justSentCounter, setJustSentCounter] = useState(false);

    // Scroll & refs
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const [isAtBottom, setIsAtBottom] = useState(true);
    const [unreadSinceTop, setUnreadSinceTop] = useState(0);

    const subscribedRoomIdRef = useRef<string | null>(null);
    const lastPollTimeRef = useRef<Date>(new Date());

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentWarningIdx((prev) => (prev + 1) % SECURITY_WARNINGS.length);
        }, 7000); // Rotate every 7 seconds
        return () => clearInterval(interval);
    }, []);

    const leftSideNavItems = [
        {
            label: 'Report Issue',
            icon: AlertCircle,
            action: () => setReportIssueOpen(true),
        },
        {
            label: 'Contact Support',
            icon: HeadsetIcon,
            action: () => setContactSupportOpen(true),
        },
        {
            label: 'Exit Room',
            icon: LogOut,
            action: () => router.push('/circles'),
        },
    ];

    // Update local upsell/resell whenever transactionRoom changes
    useEffect(() => {
        setLocalUpsell(transactionRoom?.upsell);
        setLocalResell(transactionRoom?.resell);
    }, [transactionRoom?.upsell, transactionRoom?.resell]);

    // Security check on mount
    useEffect(() => setSecurityCheck(true), []);

    // Compute allowed recipients whenever participant, participants or transaction type changes
    useEffect(() => {
        if (!participant) return;

        const recipients = [];

        if (transactionType === 'Upsell') {
            if (participant.role === 'UPSELLER') {
                const buyer = participants.find(p => p.role === 'BUYER');
                const vendor = participants.find(p => p.role === 'VENDOR');
                if (buyer) recipients.push(buyer.user);
                if (vendor) recipients.push(vendor.user);
            } else {
                const recipient = participants.find(p =>
                    participant.role === 'BUYER' ? p.role === 'UPSELLER' : participant.role === 'VENDOR' ? p.role === 'UPSELLER' : false
                );
                if (recipient) recipients.push(recipient.user);
            }
        } else {
            const targetRole = participant.role === 'BUYER' ? 'VENDOR' : 'BUYER';
            recipients.push(...getAllowedRecipients(targetRole, participants, transactionType).map(p => p.user));
        }

        setAllowedRecipients(recipients);
        if (recipients.length > 0) setSelectedRecipient(recipients[0]);
    }, [participant, participants, transactionType]);

    // Helper to treat only active/pending negotiation requests as visible
    const isPendingRequest = (r: any) => {
        if (!r) return false;
        const terminalFlags = ['isCancelled', 'cancelled', 'cancelledAt', 'approved', 'resolved', 'status', 'state'];
        return !terminalFlags.some(f => f in r && (typeof r[f] === 'string' ? r[f].toLowerCase() !== 'pending' : !!r[f]));
    };

    const mapNegotiationItem = useCallback((neg: any) => {
        const proposer = participants.find(p => p.user.id === neg.proposedByUserId);
        return { ...neg, requestedBy: proposer?.role, requestedByUserId: neg.proposedByUserId };
    }, [participants]);

    const showRequestAlert = (participant?.role === 'UPSELLER' || participant?.role === 'VENDOR') && hasIncomingRequest;

    // participants -> recipients
    useEffect(() => {
        if (!participant) return;

        let recipients: any[] = [];

        if (transactionType === 'Upsell') {
            if (participant.role === "UPSELLER") {
                // Upseller can chat with both buyer and vendor
                const buyerRecipient = participants.find((p) => p.role === "BUYER");
                const vendorRecipient = participants.find((p) => p.role === "VENDOR");
                if (buyerRecipient) recipients.push(buyerRecipient.user);
                if (vendorRecipient) recipients.push(vendorRecipient.user);
            }
            else {
                const recipient = participants.find((p) =>
                    participant.role === "BUYER"
                        ? p.role === "UPSELLER"
                        : participant.role === "VENDOR"
                            ? p.role === "UPSELLER"
                            : false
                );
                if (recipient) recipients = [recipient?.user];
            }
        }
        else if (transactionType === 'Resell') {
            if (participant.role == 'BUYER') {
                recipients = getAllowedRecipients("VENDOR", participants, transactionType).map(p => p.user)
            }
            else if (participant.role == 'VENDOR') {
                recipients = getAllowedRecipients("BUYER", participants, transactionType).map(p => p.user)
            }
        }
        else if (transactionType == 'Buy') {
            if (participant.role == 'BUYER') {
                recipients = getAllowedRecipients("VENDOR", participants, transactionType).map(p => p.user)
            }
            else if (participant.role == 'VENDOR') {
                recipients = getAllowedRecipients("BUYER", participants, transactionType).map(p => p.user)
            }
        }

        setAllowedRecipients(recipients);
        if (recipients.length > 0) setSelectedRecipient(recipients[0]);
    }, [participant, participants, transactionType]);

    useEffect(() => {
        if (adjustPriceOpen && transactionRoom?.id && participant) {
            fetch(`/api/checkout/get-negotiations?transactionRoomId=${transactionRoom.id}`)
                .then(res => res.json())
                .then(data => {
                    const pending: any[] = (data.priceNegotiations || []).map(mapNegotiationItem).filter(isPendingRequest);
                    if (pending.length > 0) {
                        // If there's a pending offer, user is in counter mode
                        const parseDate = (r: any) => {
                            const d = r.updatedAt || r.createdAt;
                            return d ? new Date(d).getTime() : 0;
                        };
                        const sorted = [...pending].sort((a, b) => parseDate(b) - parseDate(a));
                        const latest = sorted[0];
                        setPendingPriceRequest(latest);
                        setCounterOfferMode(true);
                        setNewPrice(latest.proposedPrice?.toString?.() || '');
                        if (latest.proposedUpsellPrice) {
                            setNewUpsellPrice(latest.proposedUpsellPrice.toString());
                        }
                        setPriceChangeReason(latest.reason || '');
                    } else {
                        // No pending offer; user is making initial proposal
                        setPendingPriceRequest(null);
                        setCounterOfferMode(false);
                    }
                })
                .catch(err => console.error('Error checking pending requests:', err));
        }
    }, [adjustPriceOpen, participant?.role, transactionRoom?.id, mapNegotiationItem, participant]);

    // subscribe realtime -
    useEffect(() => {
        if (!transactionRoom?.id) {
            return;
        }

        const roomId = transactionRoom.id;

        // Polling function
        const pollForMessages = async () => {
            if (document.hidden) return;

            try {
                const afterTime = lastPollTimeRef.current.toISOString();
                const response = await fetch(`/api/checkout/getMessages?roomId=${roomId}&after=${afterTime}`);

                if (response.ok) {
                    const data = await response.json();

                    if (data.messages && data.messages.length > 0) {
                        lastPollTimeRef.current = new Date();

                        setMessages(prev => {
                            // Replace optimistic messages with real ones, or add truly new messages
                            const updated = [...prev];

                            data.messages.forEach((newMsg: any) => {
                                // Check if this is replacing an optimistic message
                                const optimisticIndex = updated.findIndex(m =>
                                    String(m.id).startsWith('temp-') &&
                                    m.content === newMsg.content &&
                                    m.senderId === newMsg.senderId &&
                                    m.recipientId === newMsg.recipientId
                                );

                                if (optimisticIndex !== -1) {
                                    // Replace optimistic with real message
                                    updated[optimisticIndex] = normalizeMessages([newMsg])[0];
                                } else if (!updated.some(m => m.id === newMsg.id)) {
                                    // Only add if it's a genuinely new message (not sent by current user)
                                    const normalized = normalizeMessages([newMsg])[0];
                                    if (normalized.senderId !== participant?.user.id) {
                                        updated.push(normalized);
                                    }
                                }
                            });

                            return updated;
                        });
                    }
                }
            } catch (error) {
                console.error('❌ Polling error:', error);
            }
        };

        // Poll every 4 seconds for near-instant message delivery
        const pollInterval = setInterval(pollForMessages, 4000);

        // Expose poll function globally for immediate checks
        (window as any).__pollMessages = pollForMessages;

        return () => {
            clearInterval(pollInterval);
            delete (window as any).__pollMessages;
            subscribedRoomIdRef.current = null;
        };
    }, [transactionRoom?.id, participant?.user.id]);

    // Price polling: detect price adjustment messages and update local UI immediately
    useEffect(() => {
        if (!transactionRoom?.id || !participant) return;

        const pollForPriceUpdates = async () => {
            if (document.hidden) return;

            // Always poll for Resell price updates, regardless of role
            if (transactionType === "Resell" && transactionRoom?.id) {
                try {
                    const res = await fetch(`/api/checkout/getResell?roomId=${transactionRoom.id}`);
                    if (res.ok) {
                        const { resell } = await res.json();
                        if (transactionRoom?.resell && resell) {
                            setLocalResell(prev => prev ? {
                                ...prev,
                                originalPrice: resell.originalPrice,
                                fixedCommission: resell.fixedCommission,
                                commission: resell.commission,
                                commissionType: resell.commissionType,
                                resellFinalPrice: resell.resellFinalPrice,
                            } : prev);
                        }
                    }
                } catch (error) {
                    // silent
                }
            }

            try {
                const response = await fetch(`/api/checkout/getMessages?roomId=${transactionRoom.id}&after=${new Date(Date.now() - 60000).toISOString()}`);

                if (!response.ok) return;
                const data = await response.json();
                if (!data.messages || !data.messages.length) return;

                const priceMsgs = data.messages.filter((msg: any) => msg.content.includes('💰 Price adjusted'));
                if (!priceMsgs.length) return;

                const sortedPriceMsgs = [...priceMsgs].sort(
                    (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );

                const matchesRoleContent = (msg: any) => {
                    if (participant.role === 'VENDOR') return msg.content.includes('Vendor gets');
                    if (participant.role === 'BUYER') return msg.content.includes('Buyer pays') || msg.content.includes('Price adjusted to');
                    if (participant.role === 'UPSELLER') return msg.content.includes('Upseller margin');
                    return false;
                };

                const isForMe = (msg: any) => msg.recipientId === participant.user.id || msg.senderId === participant.user.id;

                const pickLatest = () => {
                    const relevant = sortedPriceMsgs.filter(isForMe);
                    const preferredRelevant = relevant.find(matchesRoleContent);
                    if (preferredRelevant) return preferredRelevant;
                    if (relevant.length) return relevant[0];

                    const preferredAny = sortedPriceMsgs.find(matchesRoleContent);
                    if (preferredAny) return preferredAny;

                    return sortedPriceMsgs[0];
                };

                const latest = pickLatest();
                if (!latest) return;

                const extractAmounts = (text: string) => {
                    const nairaRegex = /₦\s*([\d,]+)/g;
                    const amounts: number[] = [];
                    let m;
                    while ((m = nairaRegex.exec(text)) !== null) {
                        const val = parseFloat(m[1].replace(/,/g, ''));
                        if (!isNaN(val)) amounts.push(val);
                    }
                    return amounts;
                };

                const amounts = extractAmounts(latest.content);

                // Default to existing prices
                if (transactionType === 'Upsell' && amounts.length > 0) {
                    setLocalUpsell(prev => {
                        if (!prev) return prev;

                        let vendorGets = prev.originalPrice;
                        let buyerPays = prev.upsellPrice;

                        if (latest.content.includes('Upseller margin') && amounts.length >= 2) {
                            vendorGets = amounts[0];
                            buyerPays = amounts[1];
                        } else if (latest.content.includes('Vendor gets') && amounts.length >= 1) {
                            vendorGets = amounts[0];
                            if (amounts.length >= 2) buyerPays = amounts[1];
                        } else if (latest.content.includes('Price adjusted to')) {
                            buyerPays = amounts[0];
                            if (vendorGets == null) vendorGets = amounts[0];
                        } else {
                            vendorGets = amounts[0];
                            buyerPays = amounts[0];
                        }

                        return {
                            ...prev,
                            originalPrice: vendorGets,
                            upsellPrice: buyerPays,
                        };
                    });
                }

                // If message came from another user, also refresh to ensure full consistency
                const createdByOther = latest.senderId !== participant.user.id;
                if (createdByOther) {
                    setTimeout(() => router.refresh(), 100);
                }
            } catch (error) {
                // silent
            }
        };

        const priceInterval = setInterval(pollForPriceUpdates, 1000);
        return () => clearInterval(priceInterval);
    }, [transactionRoom?.id, participant?.user.id, transactionType, participant, router, transactionRoom?.resell]);

    const getUsername = (userId: string) => {
        const participant = transactionRoom?.participants.find((p: any) => p.user.id === userId);
        return participant?.user?.username || "Unknown";
    };

    const visibleMessages = messages.filter((msg) => {
        // Filter out JSON system messages (used for internal tracking only)
        try {
            const parsed = JSON.parse(msg.content);
            if (parsed.type === "PRICE_NEGOTIATION_REQUEST") {
                return false; // Hide JSON system messages
            }
        } catch {
            // Not JSON, continue with normal filtering
        }

        if (!participant) {
            return false;
        }

        const sender = transactionRoom?.participants.find(p => p.user.id === msg.senderId);
        const recipient = transactionRoom?.participants.find(p => p.user.id === msg.recipientId);

        // Hide outgoing price-adjusted system messages so the sender doesn't see the other party's breakdown
        if (msg.content.includes('💰 Price adjusted') && msg.senderId === participant.user.id && msg.recipientId !== participant.user.id) {
            return false;
        }

        if (transactionType === 'Upsell') {

            if (participant.role === "UPSELLER") {
                // Always show system messages only if related to selected recipient
                const isSystemMessage = msg.content.startsWith('❌') || msg.content.startsWith('💰') || msg.content.startsWith('✅') || msg.content.startsWith('🔄');

                if (isSystemMessage) {
                    // If a recipient is selected, only show system messages between upseller and that recipient
                    if (selectedRecipient) {
                        return (
                            (msg.senderId === participant.user.id && msg.recipientId === selectedRecipient.id) ||
                            (msg.senderId === selectedRecipient.id && msg.recipientId === participant.user.id)
                        );
                    }
                    // If no recipient selected, show all system messages involving the upseller
                    return (msg.recipientId === participant.user.id || msg.senderId === participant.user.id);
                }

                if (selectedRecipient) {
                    const shouldShow = (
                        (msg.senderId === participant.user.id && msg.recipientId === selectedRecipient.id) ||
                        (msg.senderId === selectedRecipient.id && msg.recipientId === participant.user.id)
                    );

                    return shouldShow;
                }
                return true;
            } if (participant.role === "BUYER" || participant.role === "VENDOR") {
                // Always show system messages (decline, proposal, counter-offer notifications) for both sender and recipient
                const isSystemMessage = msg.content.startsWith('❌') || msg.content.startsWith('💰') || msg.content.startsWith('✅') || msg.content.startsWith('🔄');
                if (isSystemMessage && (msg.recipientId === participant.user.id || msg.senderId === participant.user.id)) {
                    return true;
                }

                // Only show messages where I'm involved AND the other party is the upseller
                const isSender = msg.senderId === participant.user.id;
                const isRecipient = msg.recipientId === participant.user.id;
                const otherPartyIsUpseller = isSender ? recipient?.role === "UPSELLER" : sender?.role === "UPSELLER";

                return (isSender || isRecipient) && otherPartyIsUpseller;
            }
        }
        else if (transactionType === 'Resell') {
            if (participant.role === "BUYER") {
                if (selectedRecipient) {
                    return (
                        msg.senderId === selectedRecipient.id ||
                        msg.recipientId === selectedRecipient.id
                    );
                }
                return true;
            }

            if (participant.role === "VENDOR") {
                return msg.senderId === participant.user.id || sender?.role === "BUYER";
            }
        }
        else if (transactionType == 'Buy') {
            if (participant.role === "BUYER") {
                if (selectedRecipient) {
                    return (
                        msg.senderId === selectedRecipient.id ||
                        msg.recipientId === selectedRecipient.id
                    );
                }
                return true;
            }
            if (participant.role === "VENDOR") {
                return msg.senderId === participant.user.id || sender?.role === "BUYER";
            }
        }

        return false;
    });

    // price logic
    let vendorBreakdown = null;
    const priceToShow = React.useMemo(() => {
        if (transactionType === 'Upsell') {
            const originalPrice = localUpsell?.upsellPrice ?? 0;
            const contentPrice = localUpsell?.originalPrice ?? 0;

            if (participant?.role === 'BUYER') {
                return originalPrice;
            } else if (participant?.role === 'UPSELLER') {
                const buyer = transactionRoom?.participants.find(p => p.role === 'BUYER');
                const vendor = transactionRoom?.participants.find(p => p.role === 'VENDOR');

                // If chatting with buyer, show originalPrice
                if (selectedRecipient?.id === buyer?.user.id) {
                    return originalPrice;
                }
                // if with vendor, show contentPrice
                else if (selectedRecipient?.id === vendor?.user.id) {
                    return contentPrice;
                } else {
                    return originalPrice; // fallback
                }
            } else if (participant?.role === 'VENDOR') {
                return contentPrice;
            }
        } else if (transactionType === 'Resell') {
            const originalPrice = localResell?.originalPrice ?? 0;

            return originalPrice
        } else if (transactionType === 'Buy') {
            if (!participant) {
                return 0;
            }
            const originalPrice = (transactionRoom?.buy?.content?.salePrice && Number(transactionRoom?.buy?.content?.salePrice) > 0) ? Number(transactionRoom?.buy?.content?.salePrice) : transactionRoom?.buy?.content?.price
            return originalPrice ?? 0;
        }
    }, [transactionType, participant, selectedRecipient, localUpsell?.originalPrice, localResell?.originalPrice, transactionRoom?.buy?.content?.price, transactionRoom?.buy?.content?.salePrice, transactionRoom?.participants, localUpsell?.upsellPrice]);

    if (transactionType === 'Resell' && participant?.role === 'VENDOR') {
        const originalPrice = localResell?.originalPrice ?? 0;
        const fixedCommission = localResell?.fixedCommission ?? 0;
        const finalPrice = originalPrice + fixedCommission;
        const platformFee = Math.round(finalPrice * 0.015) + 150;
        const customerPaysTotal = finalPrice + platformFee;
        vendorBreakdown = (
            <div className='bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800 space-y-3 my-4'>
                <div className='flex items-center justify-between'>
                    <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>Original Price:</span>
                    <span className='text-sm font-semibold text-gray-900 dark:text-white'>₦{originalPrice.toLocaleString()}</span>
                </div>
                <div className='flex items-center justify-between'>
                    <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>Commission:</span>
                    <span className='text-sm font-semibold text-blue-600 dark:text-blue-400'>₦{fixedCommission.toLocaleString()}</span>
                </div>
                <div className='border-t border-blue-200 dark:border-blue-700 pt-3 flex items-center justify-between'>
                    <span className='text-sm font-semibold text-gray-900 dark:text-white'>Customer Pays (before fee):</span>
                    <span className='text-lg font-bold text-blue-700 dark:text-blue-300'>₦{finalPrice.toLocaleString()}</span>
                </div>
                <div className='flex items-center justify-between bg-white/50 dark:bg-black/20 p-2 rounded'>
                    <span className='text-xs text-gray-600 dark:text-gray-400'>Platform Fee (1.5% + ₦150):</span>
                    <span className='text-xs font-semibold text-gray-700 dark:text-gray-300'>₦{platformFee.toLocaleString()}</span>
                </div>
                <div className='border-t border-blue-200 dark:border-blue-700 pt-3 flex items-center justify-between'>
                    <span className='text-sm font-bold text-gray-900 dark:text-white'>Total Customer Pays:</span>
                    <span className='text-lg font-bold text-green-600 dark:text-green-400'>₦{customerPaysTotal.toLocaleString()}</span>
                </div>
            </div>
        );
    }

    const handleCheckout = async () => {
        const upsellCheckout = transactionType == 'Upsell';
        const resellCheckout = transactionType == 'Resell';

        if (!user) {
            toast.error("Please log in");
            return;
        }
        setIsCheckingOut(true);
        try {
            const originalPrice = upsellCheckout && transactionRoom ? (localUpsell?.originalPrice ?? 0) : resellCheckout ? ((localResell?.resellFinalPrice && localResell?.resellFinalPrice > 0) ? localResell?.resellFinalPrice : localResell?.originalPrice) : transactionRoom?.buy?.content?.price;
            const upsellPrice = localUpsell?.upsellPrice ?? 0;
            const commission = localResell?.fixedCommission ?? 0;

            if (!originalPrice) {
                toast.error("Invalid checkout process. Please restart the checkout process.");
                return;
            }

            if (upsellCheckout && originalPrice) {
                if (originalPrice == 0 || upsellPrice == 0 || !originalPrice) {
                    toast.error("Invalid checkout process. Please restart the checkout process.");
                    return;
                }
            }

            if (!upsellCheckout && resellCheckout && !commission) {
                toast.error("Invalid checkout process. Please check your network and try again.");
                return;
            }

            if (transactionType == 'Upsell') {

                const itemsTotal = upsellPrice;

                const platformFee = Math.round(upsellPrice * 0.015) + 150;
                const vendorShare = originalPrice;
                const upsellerShare = upsellPrice - originalPrice;

                const body = {
                    email: user?.email ?? null,
                    itemsTotal,
                    transactionRoomId: transactionRoom?.id,
                    vendorId: roomContent?.user.id ?? null,
                    upsellerId: localUpsell?.upsellerId ?? null,
                    upsellFinalPrice: upsellPrice,
                    buyerId,
                    type: 'Upsell',
                    splits: {
                        vendorShare,
                        upsellerShare,
                        platformFee,
                    },
                };

                const r = await fetch("/api/paystack/initiate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                });

                const json = await r.json();
                if (!r.ok) {
                    toast.error("initiate failed", json);
                    // show toast or UI error
                    return;
                }

                // redirect buyer to Paystack payment page
                if (json.authorization_url) {
                    window.location.href = json.authorization_url;
                } else {
                    toast.error("No authorization_url returned", json);
                }
            }
            else if (transactionType == 'Resell') {
                const resellFinalPrice = localResell?.resellFinalPrice ?? 0;
                const resellOriginalPrice = localResell?.originalPrice ?? 0;
                const resellCommission = localResell?.fixedCommission ?? 0;
                const resellTruePrice = resellFinalPrice > 0 ? resellFinalPrice : resellOriginalPrice

                if (resellTruePrice < 1) {
                    toast.error("Invalid resell price. Please try again.");
                    return;
                }

                if (!resellCommission) {
                    toast.error("Invalid commission. Please try again.");
                    return;
                }

                const itemsTotal = resellTruePrice

                if (!itemsTotal || itemsTotal <= 0) {
                    toast.error("Invalid total amount. Please try again.");
                    return;
                }

                const platformFee = Math.round(itemsTotal * 0.015) + 150;

                const resellerShare = resellCommission
                const vendorShare = itemsTotal - resellerShare // Vendor gets original price

                const body = {
                    email: user.email ?? null,
                    itemsTotal,
                    transactionRoomId: transactionRoom?.id,
                    vendorId: roomContent?.user.id ?? null,
                    resellerId: localResell?.resellerId ?? null,
                    buyerId,
                    type: 'Resell',
                    splits: {
                        vendorShare,
                        resellerShare,
                        platformFee,
                    },
                };

                const r = await fetch("/api/paystack/resell/initiate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                });

                const json = await r.json();
                if (!r.ok) {
                    toast.error("initiate failed");
                    // show toast or UI error
                    return;
                }

                if (json.authorization_url) {
                    window.location.href = json.authorization_url;
                } else {
                    toast.error("No authorization_url returned", json);
                }
            }
            else if (transactionType === 'Buy') {
                const buyOriginalPrice = ((transactionRoom?.buy?.content?.salePrice || 0) > 0) ? transactionRoom?.buy?.content?.salePrice : transactionRoom?.buy?.content?.price;

                if (!buyOriginalPrice) {
                    toast.error("Invalid price. Please try again.");
                    return;
                }

                const itemsTotal = buyOriginalPrice;
                const platformFee = Math.round(itemsTotal * 0.015) + 150;
                const vendorShare = itemsTotal - platformFee;

                const body = {
                    email: user.email ?? null,
                    itemsTotal,
                    transactionRoomId: transactionRoom?.id,
                    vendorId: transactionRoom?.buy?.content?.user.id ?? null,
                    buyerId,
                    type: 'Buy',
                    splits: {
                        vendorShare,
                        platformFee,
                    },
                };

                const response = await fetch("/api/paystack/buy/initiate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                });

                const json = await response.json();

                if (!response.ok) {
                    toast.error(json.error || "Payment initiation failed");
                    return;
                }

                if (json.authorization_url) {
                    window.location.href = json.authorization_url;
                } else {
                    toast.error("No authorization URL returned");
                }
            }
        } catch (err: any) {
            toast.error(err.message || "An error occurred while initiating checkout. Please try again later.");
        }
        finally {
            setIsCheckingOut(false);
        }
    };

    // scrolling behaviour
    // 1) track scroll position
    useEffect(() => {
        const el = messagesContainerRef.current;
        if (!el) return;

        const onScroll = () => {
            const threshold = 80; // px from bottom considered "at bottom"
            const bottom = el.scrollHeight - el.scrollTop - el.clientHeight;
            const atBottom = bottom <= threshold;
            setIsAtBottom(atBottom);

            if (atBottom) {
                setUnreadSinceTop(0);
            }
        };

        el.addEventListener('scroll', onScroll, { passive: true });
        // run once
        onScroll();

        return () => el.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!participant) {
            return;
        }
        if (!messagesEndRef.current || !messagesContainerRef.current) return;
        const last = visibleMessages[visibleMessages.length - 1];
        if (!last) return;

        const lastIsMine = last.senderId === participant.user.id || String(last.id).startsWith('temp');
        if (isAtBottom || lastIsMine) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
            setUnreadSinceTop(0);
        }
        // otherwise do not scroll; show "jump to latest" badge
    }, [visibleMessages, isAtBottom, participant?.user.id, participant]);

    const handleReportIssue = async () => {
        if (!issueType || !issueDescription.trim()) {
            toast.error('Please select an issue type and provide a description');
            return;
        }

        setSubmittingIssue(true);

        try {
            const response = await fetch('/api/checkout/report-issue', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transactionChatRoomId: transactionRoom?.id,
                    issueType,
                    description: issueDescription,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to report issue');
            }

            toast.success('Issue reported successfully! Our team will review it shortly.');
            setReportIssueOpen(false);
            setIssueType('');
            setIssueDescription('');
        } catch (error: any) {
            console.error('Error reporting issue:', error);
            toast.error(error.message || 'Failed to report issue. Please try again.');
        } finally {
            setSubmittingIssue(false);
        }
    };

    const handleContactSupport = async () => {
        if (!supportSubject.trim() || !supportMessage.trim() || !supportName.trim() || !supportEmail.trim()) {
            toast.error('Please fill in all fields');
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(supportEmail)) {
            toast.error('Please enter a valid email address');
            return;
        }

        setSubmittingSupport(true);

        try {
            const response = await fetch('/api/contact-us', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: supportName,
                    email: supportEmail,
                    subject: `[Checkout Support] ${supportSubject}`,
                    message: `Transaction Room: ${transactionRoom?.id}\nTransaction Type: ${transactionType}\n\n${supportMessage}`,
                    consent: 'yes',
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to send message');
            }

            toast.success('Message sent! Our support team will get back to you soon.');
            setContactSupportOpen(false);
            setSupportSubject('');
            setSupportMessage('');
            setSupportName('');
            setSupportEmail('');
        } catch (error: any) {
            console.error('Error contacting support:', error);
            toast.error(error.message || 'Failed to send message. Please try again.');
        } finally {
            setSubmittingSupport(false);
        }
    };

    // Release funds handler for buyer
    const handleReleaseFunds = async () => {
        if (!transactionRoom?.id || participant?.role !== 'BUYER') return;

        setReleasingFunds(true);
        try {
            const response = await fetch('/api/checkout/release-funds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transactionRoomId: transactionRoom.id,
                    transactionType,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to release funds');
            }

            setFundsReleased(true);
            toast.success('Funds released successfully! The vendor can now access the payment.');
        } catch (error: any) {
            console.error('Error releasing funds:', error);
            toast.error(error.message || 'Failed to release funds. Please try again.');
        } finally {
            setReleasingFunds(false);
        }
    };

    const handleContinue = () => {
        setSecurityCheck(false)
    }

    useEffect(() => {
        if (!negotiations.length) {
            setCanAcceptPrice(false);
            return;
        }

        // If the latest negotiation was proposed by the other party and not yet accepted
        const latest = negotiations[0];
        setCanAcceptPrice(latest.proposedByUserId !== user?.id);
    }, [negotiations, user?.id]);

    // Actions
    const proposePrice = async (price: number) => {
        if (!supabase || !transactionRoom?.id || !user?.id) return;

        const { error } = await supabase.from("price_negotiations").insert([
            {
                transaction_room_id: transactionRoom.id,
                proposed_by_user_id: user.id,
                proposed_price: price,
                accepted: false,
            },
        ]);

        if (error) console.error("Error proposing price:", error);
    };

    const acceptPrice = async () => {
        if (!supabase || !transactionRoom?.id || !negotiations.length) return;

        const latest = negotiations[0];
        const { error } = await supabase
            .from("price_negotiations")
            .update({ accepted: true })
            .eq("id", latest.id);

        if (error) console.error("Error accepting price:", error);
    };


    // ensure we always have participant selected (defensive)
    if (!isLoaded || !user || !participant) return (
        <div className='h-screen flex justify-center items-center bg-[#fffaf0] relative h-full w-full'>
            <CirclesLoader
                statusmessage="Initializing the transaction chat room..."
                url="/assets/hourglass.lottie"
            />
        </div>
    );

    return (
        <div className='flex flex-col overflow-hidden relative px-0 gap-y-1 h-full w-full'>

            {/* ── TOP BAR ── */}
            <div className="shrink-0 flex items-center justify-between gap-4 bg-white dark:bg-gray-300 px-2 sm:px-3 py-2 rounded shadow-sm z-10 w-full max-w-[1300px] mx-auto">
                {/* Left: back + avatar + name */}
                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                        className="dark:hover:text-neutral-500 bg-white rounded-full cursor-pointer shrink-0"
                    >
                        <ArrowLeft size={16} className="stroke-2 dark:text-blackShade" />
                    </Button>

                    <div className="flex items-center gap-2 min-w-0 flex-1">
                        <Avatar className="w-9 h-9 sm:w-10 sm:h-10 shrink-0">
                            <AvatarImage src={selectedRecipient?.profilePicture ?? '/assets/user-avatar.png'} />
                            <AvatarFallback>
                                {selectedRecipient?.username?.charAt(0).toUpperCase() ?? participant.user.email?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                            <span className="text-xs sm:text-sm font-semibold dark:text-blackShade truncate">
                                {selectedRecipient?.username ?? 'Participant'}
                            </span>
                            <span className="text-[10px] sm:text-xs text-gray-500 truncate">
                                {(() => {
                                    const recipientParticipant = participants.find(p => p.user.id === selectedRecipient?.id);
                                    const role = recipientParticipant?.role;
                                    if (transactionType === 'Upsell' && participant?.role === 'BUYER' && role === 'UPSELLER') return 'Vendor';
                                    if (role === 'BUYER') return 'Buyer';
                                    if (role === 'VENDOR') return 'Vendor';
                                    if (role === 'UPSELLER') return 'Upseller';
                                    if (role === 'RESELLER') return 'Reseller';
                                    return 'Participant';
                                })()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Right: status badges + checkout + dropdown */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Price — mobile/tablet only; desktop shows in sidebar */}
                    {priceToShow && (
                        <div className="hidden xs:flex flex-col items-end">
                            <span className="font-bold bg-green-600 text-white h-8.5 text-xs px-4 inline-flex items-center dark:text-green-500 font-inter rounded-lg">
                                ₦{(priceToShow * quantity).toLocaleString()}
                            </span>
                        </div>
                    )}

                    {showRequestAlert && (
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border border-red-200 bg-red-50 text-red-600 text-xs font-semibold shadow-sm">
                            <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                            <span>New request</span>
                        </div>
                    )}

                    {isPaymentCompleted && (
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-green-300 bg-green-50 text-green-700 text-xs font-semibold shadow-sm">
                            <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
                            <span>Completed</span>
                        </div>
                    )}

                    {/* Checkout — mobile/tablet only; desktop shows in sidebar */}
                    {participant.role === 'BUYER' && !isPaymentCompleted && (
                        <Button
                            className="h-8.5 text-xs px-3 sm:px-4 dark:bg-white hover:bg-black/80 dark:hover:text-white"
                            onClick={handleCheckout}
                            disabled={isCheckingOut}
                        >
                            {isCheckingOut ? (
                                <>
                                    <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 animate-spin mr-1 sm:mr-2" />
                                    <span className="hidden xs:inline">Processing...</span>
                                    <span className="xs:hidden">...</span>
                                </>
                            ) : 'Checkout'}
                        </Button>
                    )}

                    {/* Dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-white dark:hover:bg-gray-100 transition cursor-pointer text-gray-700 relative shrink-0">
                                <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
                                {hasIncomingRequest && (
                                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                                    </span>
                                )}
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="bottom" align="end" className="bg-white border border-gray-200 shadow-xl rounded-xl p-2 min-w-[200px]">
                            {participant.role === 'UPSELLER' && allowedRecipients.length > 1 && (
                                <>
                                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">Switch Chat</div>
                                    {allowedRecipients.map((recipient) => {
                                        const recipientParticipant = participants.find(p => p.user.id === recipient.id);
                                        const isSelected = selectedRecipient?.id === recipient.id;
                                        return (
                                            <DropdownMenuItem
                                                key={recipient.id}
                                                onClick={() => setSelectedRecipient(recipient)}
                                                className={cn(
                                                    "text-sm rounded-lg cursor-pointer px-3 py-2 flex items-center gap-2",
                                                    isSelected ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-700 hover:bg-gray-50"
                                                )}
                                            >
                                                <Avatar className="w-6 h-6">
                                                    <AvatarImage src={recipient.profilePicture ?? '/assets/user-avatar.png'} />
                                                    <AvatarFallback className="text-xs">{recipient.username?.charAt(0).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="text-sm">{recipient.username}</span>
                                                    <span className="text-xs text-gray-500">
                                                        {recipientParticipant?.role === 'BUYER' ? 'Buyer' : recipientParticipant?.role === 'VENDOR' ? 'Vendor' : recipientParticipant?.role}
                                                    </span>
                                                </div>
                                                {isSelected && <span className="ml-auto">✓</span>}
                                            </DropdownMenuItem>
                                        );
                                    })}
                                    <div className="h-px bg-gray-200 my-2" />
                                </>
                            )}

                            {(participant.role === 'VENDOR' || participant.role === 'UPSELLER') && !hasIncomingRequest && !hasPendingRequest && !isPaymentCompleted && (
                                <DropdownMenuItem onClick={() => setAdjustPriceOpen(true)} className="text-gray-700 text-sm hover:bg-purple-50 hover:text-purple-600 rounded-lg cursor-pointer px-3 py-2 flex items-center gap-2">
                                    <span className="text-lg">💰</span>
                                    {participant.role === 'UPSELLER' ? 'Propose Price' : 'Adjust Price'}
                                </DropdownMenuItem>
                            )}

                            {(participant.role === 'VENDOR' || participant.role === 'UPSELLER') && !isPaymentCompleted && (
                                <DropdownMenuItem onClick={() => setViewRequestsOpen(true)} className="text-gray-700 text-sm hover:bg-green-50 hover:text-green-600 rounded-lg cursor-pointer px-3 py-2 flex items-center gap-2 relative">
                                    <span className="text-lg">📥</span>
                                    <span className="flex-1">View Requests</span>
                                    {hasIncomingRequest && (
                                        <span className="flex items-center justify-center w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full animate-pulse">1</span>
                                    )}
                                </DropdownMenuItem>
                            )}

                            {leftSideNavItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <DropdownMenuItem
                                        onClick={item.action}
                                        className="text-gray-700 text-sm hover:bg-blue-50 hover:text-blue-600 rounded-lg cursor-pointer px-3 py-2 flex items-center gap-2"
                                    >
                                        <Icon />
                                        <span>{item.label}</span>
                                    </DropdownMenuItem>
                                )
                            })}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* ── BODY: chat + sidebars ── */}
            <div className="flex-1 flex gap-1 overflow-hidden min-h-0 md:px-1.5 md:pb-1.5">

                {/* LEFT COLUMN */}
                <div className='hidden md:flex flex-col md:w-65 lg:w-68 shrink-0 gap-2 overflow-y-auto'>
                    <div className='h-full bg-white dark:bg-slate-900 rounded-lg md:px-2.5 md:pt-4 lg:p-4 flex flex-col gap-3'>
                        {/* Checkout button */}
                        {participant.role === 'BUYER' && !isPaymentCompleted && (
                            <Button
                                className="w-full dark:bg-white hover:bg-black/80 dark:hover:text-white"
                                onClick={handleCheckout}
                                disabled={isCheckingOut}
                            >
                                {isCheckingOut ? (
                                    <><Loader2 className="w-4 h-4 animate-spin mr-2" />Processing...</>
                                ) : 'Checkout'}
                            </Button>
                        )}

                        {/* Navigation Items */}
                        <div className='flex flex-col gap-2 flex-1'>
                            {leftSideNavItems.map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={idx}
                                        onClick={item.action}
                                        className='flex items-center gap-3 px-3 py-2.5 rounded-md text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors duration-200 text-sm font-medium group'
                                    >
                                        <Icon className='w-4 h-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors' />
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Vendor/upseller actions */}
                        {(participant.role === 'VENDOR' || participant.role === 'UPSELLER') && !isPaymentCompleted && (
                            <div className="space-y-2">
                                {!hasIncomingRequest && !hasPendingRequest && (
                                    <Button
                                        variant="outline"
                                        className="w-full text-sm gap-2"
                                        onClick={() => setAdjustPriceOpen(true)}
                                    >
                                        💰 {participant.role === 'UPSELLER' ? 'Propose Price' : 'Adjust Price'}
                                    </Button>
                                )}
                                {transactionType !== 'Buy' && <Button
                                    variant="outline"
                                    className="w-full text-sm gap-2 relative"
                                    onClick={() => setViewRequestsOpen(true)}
                                >
                                    📥 View Requests
                                    {hasIncomingRequest && (
                                        <span className="ml-auto flex items-center justify-center w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full animate-pulse">1</span>
                                    )}
                                </Button>}
                            </div>
                        )}

                        {/* Security Warnings Footer */}
                        <div className='flex flex-col p-2 gap-3 pt-3 border-t border-gray-200 dark:border-slate-700'>
                            <div className='relative w-8 h-8 flex items-center justify-center'>
                                {/* Rotating background */}
                                <div className='absolute inset-0 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 animate-pulse' />

                                {/* Icon with animation */}
                                <AlertCircle className='w-3.5 h-3.5 text-amber-500 relative z-10 animate-bounce' style={{ animationDuration: '2s' }} />
                            </div>

                            {/* Warning text - centered and stacked */}
                            <div className='text-center relative'>
                                {SECURITY_WARNINGS.map((warning, idx) => (
                                    <p
                                        key={warning.id}
                                        className='text-xs text-gray-600 dark:text-gray-400 leading-snug px-2'
                                        style={{
                                            opacity: idx === currentWarningIdx ? 1 : 0,
                                            transition: 'opacity 0.5s ease-in-out',
                                            pointerEvents: 'none',
                                            position: 'absolute',
                                            width: '100%',
                                            left: 0,
                                        }}
                                    >
                                        {warning.text}
                                    </p>
                                ))}
                                <div className='h-12' /> {/* Space holder for text */}
                            </div>

                            {/* Dot indicators */}
                            <div className='flex items-center gap-1.5'>
                                {SECURITY_WARNINGS.map((warning, idx) => (
                                    <button
                                        key={warning.id}
                                        onClick={() => setCurrentWarningIdx(idx)}
                                        className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentWarningIdx
                                            ? 'bg-amber-500 w-3'
                                            : 'bg-gray-300 dark:bg-gray-600 hover:text-neutral-500'
                                            }`}
                                        aria-label={`Warning ${idx + 1}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── CHAT COLUMN ── */}
                <div className="flex-1 flex flex-col overflow-hidden rounded lg:rounded-r-lg bg-white dark:bg-gray-300 relative min-w-0">
                    {/* Doodle bg */}
                    <div className="absolute inset-0 z-0 bg-[url('/assets/doodle.png')] bg-repeat opacity-16 pointer-events-none dark:opacity-16" />

                    {/* PriceBar — mobile/tablet only */}
                    <div className="lg:hidden relative z-10 shrink-0">
                        <PriceBar
                            content={roomContent ?? null}
                            price={priceToShow ?? 0}
                            quantity={quantity}
                            priceLabel="Product Price"
                            setQuantity={setQuantity}
                            role={participant.role}
                            maxQuantity={roomContent?.product?.quantity ?? 1}
                            product={roomContent?.product ?? undefined}
                        />
                    </div>

                    {/* Messages — the only scrollable area */}
                    <div className="flex-1 overflow-y-auto relative z-10 px-4 py-3 space-y-3">
                        {/* Payment confirmation */}
                        {isPaymentCompleted && participant.role === 'BUYER' && (
                            <div className="flex justify-center">
                                <div className="max-w-[90%] sm:max-w-[80%] px-5 py-4 rounded-2xl bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 shadow-md">
                                    <div className="space-y-3">
                                        <div className="flex items-start gap-3">
                                            <div className="text-2xl mt-1">✅</div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-blue-900 mb-1">Payment Received</h3>
                                                <p className="text-sm text-blue-800 leading-relaxed">
                                                    Your payment has been received and is now being held securely.
                                                    <br /><br />
                                                    <strong>Next Step:</strong> Once you receive delivery verification from the{' '}
                                                    {participant.role === 'BUYER' && transactionType === 'Upsell' ? 'upseller' : 'vendor'}, click the button below to release the funds.
                                                </p>
                                            </div>
                                        </div>
                                        {!fundsReleased && (
                                            <Button
                                                onClick={handleReleaseFunds}
                                                disabled={releasingFunds}
                                                className="w-full mt-3 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition"
                                            >
                                                {releasingFunds ? (
                                                    <><Loader2 className="w-4 h-4 animate-spin mr-2" />Releasing...</>
                                                ) : 'Release Funds to Vendor'}
                                            </Button>
                                        )}
                                        {fundsReleased && (
                                            <div className="w-full mt-3 bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-lg text-sm font-semibold text-center">
                                                ✓ Funds Released
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {visibleMessages.map((msg) => {
                            const isSender = msg.senderId === participant.user.id;
                            const hasImage = msg.content.startsWith("data:image") || msg.content.startsWith("https://") || msg.content.endsWith(".png") || msg.content.endsWith(".jpg");
                            const isSystemMessage = msg.content.startsWith("❌") || msg.content.startsWith("💰") || msg.content.startsWith("✅") || msg.content.startsWith("🔄");

                            if (isSystemMessage) {
                                return (
                                    <div key={msg.id} className="flex justify-center my-3">
                                        <div className="max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-xl bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 shadow-sm">
                                            <p className="text-sm text-center text-gray-800 leading-relaxed break-words whitespace-pre-wrap">
                                                {msg.content}
                                            </p>
                                            <div className="flex justify-center mt-2 text-[10px] text-gray-500">
                                                <span className="font-medium">{formatTime(msg.createdAt)}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div key={msg.id} className={`flex ${isSender ? "justify-end" : "justify-start"} group`}>
                                    <div className={`relative px-4 py-3 max-w-[85%] sm:max-w-[300px] rounded-2xl shadow-sm transition-all ${isSender
                                        ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-sm"
                                        : "bg-white dark:bg-gray-100 text-gray-800 rounded-bl-sm border border-gray-200"
                                        }`}>
                                        {!isSender && !hasImage && (
                                            <p className="text-[10px] font-semibold mb-1.5 text-blue-600 uppercase tracking-wide">
                                                {getUsername(msg.senderId)}
                                            </p>
                                        )}
                                        {hasImage ? (
                                            <img src={msg.content} alt="sent image" className="rounded-xl max-h-64 w-full object-cover shadow-md" />
                                        ) : (
                                            <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{msg.content}</p>
                                        )}
                                        <div className={`flex items-center gap-1.5 mt-2 text-[10px] ${isSender ? 'justify-end text-blue-100' : 'justify-end text-gray-500'}`}>
                                            <span className="font-medium">{formatTime(msg.createdAt)}</span>
                                            {isSender && msg.status === 'sending' && <Loader2 className="w-3 h-3 animate-spin" />}
                                            {isSender && msg.status === 'sent' && <Check className="w-3.5 h-3.5" />}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* ── MESSAGE INPUT — pinned inside the chat column ── */}
                    <div className="relative z-10 shrink-0 border-t border-gray-200 dark:border-gray-400 bg-white dark:bg-white/90 px-2 py-2">
                        <CheckOutFooter
                            transactionRoomId={transactionRoom?.id}
                            recipientId={selectedRecipient?.id}
                            senderId={participant?.user.id}
                            onSend={(msg) =>
                                setMessages((prev) => [
                                    ...prev,
                                    {
                                        id: String(Date.now()),
                                        content: msg.content,
                                        senderId: msg.senderId,
                                        recipientId: msg.recipientId,
                                        createdAt: new Date(),
                                        sender: { id: msg.senderId },
                                        recipient: { id: msg.recipientId },
                                    },
                                ])
                            }
                        />
                    </div>
                </div>

                {/* ── RIGHT SIDEBAR ── */}
                <div className="hidden lg:flex flex-col w-80 shrink-0 gap-2 overflow-y-auto">

                    {/* Order summary card */}
                    <div className="w-full bg-white dark:bg-gray-200 rounded-lg p-3 sm:p-4 space-y-3 shrink-0">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                            Order Summary
                        </p>

                        <PriceBar
                            content={roomContent ?? null}
                            price={priceToShow ?? 0}
                            quantity={quantity}
                            priceLabel="Product Price"
                            setQuantity={setQuantity}
                            role={participant.role}
                            maxQuantity={roomContent?.product?.quantity ?? 1}
                            product={roomContent?.product ?? undefined}
                        />
                    </div>

                    {/* Recent activity card */}
                    <div className="bg-white dark:bg-gray-200 rounded-lg p-4 space-y-3 flex-1 max-h-80 overflow-y-auto">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Recent Activity</p>

                        {/* Payment completed badge */}
                        {isPaymentCompleted && (
                            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-green-300 bg-green-50 text-green-700 text-xs font-semibold">
                                <span className="h-2 w-2 rounded-full bg-green-600" />
                                Payment completed
                            </div>
                        )}

                        {/* Incoming request alert */}
                        {showRequestAlert && (
                            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-red-200 bg-red-50 text-red-600 text-xs font-semibold">
                                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                                New request incoming
                            </div>
                        )}
                    </div>

                    {/* Participants card */}
                    <div className="bg-white dark:bg-gray-200 rounded-lg p-4 space-y-3 shrink-0">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Participants</p>
                        <div className="space-y-2">
                            {participants.map((p) => (
                                <div key={p.user.id} className="flex items-center gap-2.5">
                                    <Avatar className="w-8 h-8 shrink-0">
                                        <AvatarImage src={p.user.profilePicture ?? '/assets/user-avatar.png'} />
                                        <AvatarFallback className="text-xs">{p.user.username?.charAt(0).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-semibold text-gray-800 dark:text-gray-900 truncate">
                                            {p.user.username ?? p.user.email}
                                            {p.user.id === participant.user.id && (
                                                <span className="ml-1 text-[10px] font-normal text-gray-400">(you)</span>
                                            )}
                                        </p>
                                        <p className="text-[10px] text-gray-500">
                                            {p.role === 'BUYER' ? 'Buyer' : p.role === 'VENDOR' ? 'Vendor' : p.role === 'UPSELLER' ? 'Upseller' : p.role === 'RESELLER' ? 'Reseller' : p.role}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <SecurityDialog
                open={securityCheck}
                onOpenChange={setSecurityCheck}
                onContinue={handleContinue}
            />

            {/* Report Issue Dialog */}
            <Dialog open={reportIssueOpen} onOpenChange={setReportIssueOpen}>
                <DialogContent className='max-w-md bg-white'>
                    <button
                        onClick={() => setReportIssueOpen(false)}
                        className='absolute right-4 top-4 rounded-full p-1.5 hover:bg-gray-100 transition-colors z-10'
                    >
                        <X className='w-5 h-5 text-gray-500' />
                    </button>
                    <DialogTitle className='text-2xl font-bold text-gray-900 mb-2'>Report an Issue</DialogTitle>
                    <div className='space-y-4'>
                        <p className='text-sm text-gray-600'>
                            Having trouble with this transaction? Let us know and we&apos;ll help resolve it.
                        </p>

                        {/* Issue Type Selection */}
                        <div className='space-y-2'>
                            <label className='text-sm font-semibold text-gray-700'>Issue Type</label>
                            <select
                                value={issueType}
                                onChange={(e) => setIssueType(e.target.value)}
                                className='w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition'
                            >
                                <option value=''>Select an issue type</option>
                                <option value='Payment Issue'>Payment Issue</option>
                                <option value='Product Not as Described'>Product Not as Described</option>
                                <option value='Delivery Problem'>Delivery Problem</option>
                                <option value='Communication Issue'>Communication Issue</option>
                                <option value='Fraudulent Activity'>Fraudulent Activity</option>
                                <option value='Other'>Other</option>
                            </select>
                        </div>

                        {/* Description */}
                        <div className='space-y-2'>
                            <label className='text-sm font-semibold text-gray-700'>Description</label>
                            <textarea
                                value={issueDescription}
                                onChange={(e) => setIssueDescription(e.target.value)}
                                placeholder='Please describe the issue in detail...'
                                rows={5}
                                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition resize-none'
                            />
                            <p className='text-xs text-gray-500'>
                                {issueDescription.length} / 500 characters
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className='flex gap-3 pt-2'>
                            <Button
                                onClick={() => {
                                    setReportIssueOpen(false);
                                    setIssueType('');
                                    setIssueDescription('');
                                }}
                                variant='outline'
                                className='flex-1'
                                disabled={submittingIssue}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleReportIssue}
                                className='flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600'
                                disabled={submittingIssue || !issueType || !issueDescription.trim()}
                            >
                                {submittingIssue ? (
                                    <>
                                        <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                        Submitting...
                                    </>
                                ) : (
                                    'Submit Report'
                                )}
                            </Button>
                        </div>

                        {/* Help Text */}
                        <div className='bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4'>
                            <p className='text-xs text-blue-800'>
                                <span className='font-semibold'>💡 Tip:</span> Our support team typically responds within 24 hours. For urgent issues, you can also contact us directly through the Contact Support option.
                            </p>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* View Requests Dialog - For Vendor/Upseller to view incoming requests */}
            <Dialog open={viewRequestsOpen} onOpenChange={(open) => {
                setViewRequestsOpen(open);
            }}>
                <DialogContent className='max-w-md bg-white max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0'>
                    <button
                        onClick={() => {
                            setViewRequestsOpen(false);
                            setPendingPriceRequest(null);
                            setCounterOfferMode(false);
                            setNewPrice('');
                            setNewUpsellPrice('');
                            setPriceChangeReason('');
                        }}
                        className='absolute right-4 top-4 rounded-full p-1.5 hover:bg-white/20 transition-colors z-10'
                    >
                        <X className='w-5 h-5 text-white' />
                    </button>
                    {/* Gradient Header */}
                    <div className='bg-gradient-to-r from-green-600 via-green-500 to-emerald-500 px-6 py-4'>
                        <DialogTitle className='text-2xl font-bold text-white mb-1'>
                            {isLoadingRequests
                                ? '🔍 Searching...'
                                : hasPendingRequest
                                    ? (pendingPriceRequest?.requestedByUserId === participant.user.id ? '📤 Your Offer' : '📥 Pending Offer')
                                    : '📭 No Active Offers'}
                        </DialogTitle>
                        <p className='text-sm text-green-100'>
                            {isLoadingRequests
                                ? 'Loading offer details...'
                                : hasPendingRequest
                                    ? (pendingPriceRequest?.requestedByUserId === participant.user.id
                                        ? 'Waiting for their response to your offer'
                                        : 'Review and respond to this offer')
                                    : 'No price negotiations in progress'}
                        </p>
                    </div>
                    <div className='flex-1 overflow-y-auto scrollbar-thin px-6 py-4 space-y-4'>
                        {/* Loading state */}
                        {isLoadingRequests ? (
                            <div className='flex flex-col items-center justify-center py-12 space-y-3'>
                                <Loader2 className='w-8 h-8 animate-spin text-green-600' />
                                <p className='text-sm text-gray-500'>Loading offer...</p>
                            </div>
                        ) : pendingPriceRequest && !counterOfferMode && pendingPriceRequest.requestedByUserId !== participant.user.id ? (
                            <>
                                {/* Recipient view: Show offer from other party with action buttons */}
                                <div className='bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-300 rounded-lg p-3'>
                                    <p className='text-sm text-blue-800'>
                                        <span className='font-semibold'>📋 Offer from {pendingPriceRequest.requestedBy}</span>
                                    </p>
                                </div>

                                {/* Current vs Proposed Price Comparison */}
                                {transactionType === 'Upsell' && pendingPriceRequest.proposedUpsellPrice && participant.role === 'VENDOR' ? (
                                    <>
                                        {/* Vendor only sees vendor prices */}
                                        <div className='space-y-3'>
                                            <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-gray-500 uppercase'>Current - Your Price</label>
                                                <div className='text-lg font-bold text-gray-900 mt-1'>
                                                    ₦{localUpsell?.originalPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-purple-50 border border-purple-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-purple-600 uppercase'>Proposed Price</label>
                                                <div className='text-lg font-bold text-purple-700 mt-1'>
                                                    ₦{pendingPriceRequest.proposedPrice.toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : transactionType === 'Upsell' && pendingPriceRequest.proposedUpsellPrice ? (
                                    <>
                                        {/* Upseller sees all prices */}
                                        <div className='space-y-3'>
                                            <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-gray-500 uppercase'>Current - Vendor Gets</label>
                                                <div className='text-lg font-bold text-gray-900 mt-1'>
                                                    ₦{localUpsell?.originalPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-purple-50 border border-purple-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-purple-600 uppercase'>Proposed - Vendor Gets</label>
                                                <div className='text-lg font-bold text-purple-700 mt-1'>
                                                    ₦{pendingPriceRequest.proposedPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-gray-500 uppercase'>Current - Buyer Pays</label>
                                                <div className='text-lg font-bold text-gray-900 mt-1'>
                                                    ₦{localUpsell?.upsellPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-blue-50 border border-blue-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-blue-600 uppercase'>Proposed - Buyer Pays</label>
                                                <div className='text-lg font-bold text-blue-700 mt-1'>
                                                    ₦{pendingPriceRequest.proposedUpsellPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-green-50 border border-green-200 rounded-xl p-3'>
                                                <p className='text-sm text-green-700'>
                                                    <span className='font-semibold'>Upseller Margin:</span> ₦{(pendingPriceRequest.proposedUpsellPrice - pendingPriceRequest.proposedPrice).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className='grid grid-cols-2 gap-3 mr-3'>
                                        <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                            <label className='text-xs font-semibold text-gray-500 uppercase'>Current Price</label>
                                            <div className='text-xl font-bold text-gray-900 mt-1'>
                                                ₦{priceToShow?.toLocaleString()}
                                            </div>
                                        </div>
                                        <div className='bg-purple-50 border border-purple-200 rounded-xl p-4'>
                                            <label className='text-xs font-semibold text-purple-600 uppercase'>Proposed Price</label>
                                            <div className='text-xl font-bold text-purple-700 mt-1'>
                                                ₦{pendingPriceRequest.proposedPrice.toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Reason */}
                                <div className='bg-gray-50 border border-gray-200 rounded-xl p-4 mr-3'>
                                    <label className='text-xs font-semibold text-gray-500 uppercase'>Reason</label>
                                    <p className='text-sm text-gray-700 mt-2'>{pendingPriceRequest.reason}</p>
                                </div>

                                {/* Action Buttons */}
                                <div className='flex flex-col gap-2 mr-3'>
                                    <Button
                                        onClick={async () => {
                                            setSubmittingPriceChange(true);
                                            try {
                                                const requestBody: any = {
                                                    transactionRoomId: transactionRoom?.id,
                                                    negotiationId: pendingPriceRequest.id,
                                                    proposedPrice: pendingPriceRequest.proposedPrice,
                                                    transactionType,
                                                };

                                                if (pendingPriceRequest.proposedUpsellPrice) {
                                                    requestBody.proposedUpsellPrice = pendingPriceRequest.proposedUpsellPrice;
                                                }

                                                const response = await fetch('/api/checkout/accept-price', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify(requestBody),
                                                });

                                                if (!response.ok) {
                                                    const errorData = await response.json().catch(() => ({}));
                                                    throw new Error(errorData.error || 'Failed to accept offer');
                                                }

                                                const data = await response.json();

                                                toast.success('Price offer accepted! Prices updated successfully.');
                                                setPendingPriceRequest(null);
                                                setViewRequestsOpen(false);
                                                setHasPendingRequest(false);

                                                // Small delay to allow database to be fully written before refresh
                                                setTimeout(() => {
                                                    router.refresh();
                                                }, 100);
                                            } catch (error: any) {
                                                console.error('Error accepting price:', error);
                                                toast.error(error.message || 'Failed to accept price offer');
                                            } finally {
                                                setSubmittingPriceChange(false);
                                            }
                                        }}
                                        className='w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                                        disabled={submittingPriceChange || decliningRequest}
                                    >
                                        {submittingPriceChange ? (
                                            <>
                                                <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                                Accepting...
                                            </>
                                        ) : (
                                            <>✓ Accept ₦{pendingPriceRequest.proposedPrice.toLocaleString()}</>
                                        )}
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            setCounterOfferMode(true);
                                            setNewPrice(pendingPriceRequest.proposedPrice.toString());
                                            if (pendingPriceRequest.proposedUpsellPrice) {
                                                setNewUpsellPrice(pendingPriceRequest.proposedUpsellPrice.toString());
                                            }
                                            setPriceChangeReason('');
                                        }}
                                        variant='outline'
                                        className='w-full'
                                        disabled={submittingPriceChange || decliningRequest}
                                    >
                                        Counter Offer
                                    </Button>
                                    <Button
                                        onClick={async () => {
                                            if (!confirm('Are you sure you want to decline this price request?')) return;

                                            setDecliningRequest(true);
                                            try {
                                                // First, send a notification message to the requester
                                                const otherParty = participants.find(p => p.user.id === pendingPriceRequest.requestedByUserId);
                                                const proposerUsername = otherParty?.user?.username || 'Someone';

                                                if (otherParty) {
                                                    // Generic message for both parties
                                                    const declineMessage = `❌ ${participant.user.username} declined ${proposerUsername}'s proposal of ₦${pendingPriceRequest.proposedPrice.toLocaleString()}`;

                                                    // Send notification to the requester
                                                    const notificationMessage = {
                                                        content: declineMessage,
                                                        senderId: participant.user.id,
                                                        recipientId: pendingPriceRequest.requestedByUserId,
                                                        transactionRoomId: transactionRoom?.id,
                                                    };

                                                    const messageResponse = await fetch('/api/checkout/sendMessage', {
                                                        method: 'POST',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify(notificationMessage),
                                                    });

                                                    if (messageResponse.ok) {
                                                        const messageData = await messageResponse.json();

                                                        // Add message to decliner's local state immediately
                                                        if (messageData.newMessage) {
                                                            const newMessageObj = {
                                                                id: messageData.newMessage.id,
                                                                content: declineMessage,
                                                                senderId: messageData.newMessage.senderId,
                                                                recipientId: messageData.newMessage.recipientId,
                                                                createdAt: new Date(messageData.newMessage.createdAt),
                                                                status: 'sent' as MessageStatus,
                                                            };
                                                            setMessages(prev => [...prev, newMessageObj]);
                                                        }
                                                    } else {
                                                        const errorText = await messageResponse.text();
                                                        console.error('Failed to send notification message:', errorText);
                                                    }
                                                }

                                                // Then cancel the pending request
                                                const response = await fetch('/api/checkout/cancel-price-request', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({
                                                        transactionRoomId: transactionRoom?.id,
                                                        userId: participant.user.id,
                                                        cancelOthersRequest: true,
                                                        targetUserId: pendingPriceRequest.requestedByUserId,
                                                    }),
                                                });

                                                if (!response.ok) {
                                                    const errorData = await response.json().catch(() => ({}));
                                                    throw new Error(errorData.error || 'Failed to decline request');
                                                }

                                                toast.success('Price request declined successfully');
                                                setPendingPriceRequest(null);
                                                setViewRequestsOpen(false);
                                                setHasPendingRequest(false); // Also reset in case we had sent a counter-offer
                                                router.refresh();
                                            } catch (error: any) {
                                                console.error('Error declining request:', error);
                                                toast.error(error.message || 'Failed to decline request');
                                            } finally {
                                                setDecliningRequest(false);
                                            }
                                        }}
                                        variant='ghost'
                                        className='w-full text-red-600 hover:text-red-700 hover:bg-red-50'
                                        disabled={submittingPriceChange || decliningRequest}
                                    >
                                        {decliningRequest ? (
                                            <>
                                                <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                                Declining...
                                            </>
                                        ) : (
                                            'Decline'
                                        )}
                                    </Button>
                                </div>
                            </>
                        ) : pendingPriceRequest && !counterOfferMode && pendingPriceRequest.requestedByUserId === participant.user.id ? (
                            <>
                                {/* Sender view: You sent the offer, waiting for response */}
                                <div className='py-6 space-y-4'>
                                    <div className='bg-yellow-50 border border-yellow-300 rounded-lg p-4'>
                                        <p className='text-sm text-yellow-800'>
                                            <span className='font-semibold'>⏳ Your offer is pending</span>
                                        </p>
                                        <p className='text-xs text-yellow-700 mt-2'>
                                            Please wait for {participant.role === 'VENDOR' ? 'the upseller' : 'the vendor'} to respond to your offer.
                                        </p>
                                    </div>

                                    {/* Show what was sent */}
                                    {transactionType === 'Upsell' && pendingPriceRequest.proposedUpsellPrice ? (
                                        <div className='space-y-3'>
                                            <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-gray-500 uppercase'>Current - Vendor Gets</label>
                                                <div className='text-lg font-bold text-gray-900 mt-1'>
                                                    ₦{localUpsell?.originalPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-purple-50 border border-purple-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-purple-600 uppercase'>Your Offered - Vendor Gets</label>
                                                <div className='text-lg font-bold text-purple-700 mt-1'>
                                                    ₦{pendingPriceRequest.proposedPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-gray-500 uppercase'>Current - Buyer Pays</label>
                                                <div className='text-lg font-bold text-gray-900 mt-1'>
                                                    ₦{localUpsell?.upsellPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-blue-50 border border-blue-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-blue-600 uppercase'>Your Offered - Buyer Pays</label>
                                                <div className='text-lg font-bold text-blue-700 mt-1'>
                                                    ₦{pendingPriceRequest.proposedUpsellPrice.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-green-50 border border-green-200 rounded-xl p-3'>
                                                <p className='text-sm text-green-700'>
                                                    <span className='font-semibold'>Margin:</span> ₦{(pendingPriceRequest.proposedUpsellPrice - pendingPriceRequest.proposedPrice).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className='grid grid-cols-2 gap-3 mr-3'>
                                            <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-gray-500 uppercase'>Current Price</label>
                                                <div className='text-xl font-bold text-gray-900 mt-1'>
                                                    ₦{priceToShow?.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className='bg-purple-50 border border-purple-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-purple-600 uppercase'>Your Offer</label>
                                                <div className='text-xl font-bold text-purple-700 mt-1'>
                                                    ₦{pendingPriceRequest.proposedPrice.toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Reason */}
                                    <div className='bg-gray-50 border border-gray-200 rounded-xl p-4 mr-3'>
                                        <label className='text-xs font-semibold text-gray-500 uppercase'>Your Reason</label>
                                        <p className='text-sm text-gray-700 mt-2'>{pendingPriceRequest.reason}</p>
                                    </div>
                                </div>
                            </>
                        ) : counterOfferMode && pendingPriceRequest ? (
                            <>
                                {/* Counter Offer Form */}
                                <div className='space-y-4'>
                                    <div className='bg-blue-50 border border-blue-300 rounded-lg p-3'>
                                        <p className='text-sm text-blue-800'>
                                            <span className='font-semibold'>🔄 Send Counter Offer</span>
                                        </p>
                                        <p className='text-xs text-blue-700 mt-1'>
                                            Modify the price and provide your reason below
                                        </p>
                                    </div>

                                    {/* Current vs Their Proposed */}
                                    <div className='space-y-3'>
                                        <div className='bg-gray-50 border border-gray-200 rounded-xl p-3'>
                                            <label className='text-xs font-semibold text-gray-500 uppercase'>Their Proposed Price</label>
                                            <div className='text-base font-bold text-gray-900 mt-1'>
                                                ₦{pendingPriceRequest.proposedPrice.toLocaleString()}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Your Counter Offer Price Input */}
                                    <div className='space-y-2'>
                                        <label className='text-sm font-semibold text-gray-700'>Your Counter Offer Price</label>
                                        <div className='relative'>
                                            <span className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold'>₦</span>
                                            <input
                                                type='number'
                                                value={newPrice}
                                                onChange={(e) => setNewPrice(e.target.value)}
                                                placeholder='Enter your counter price'
                                                className='w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition'
                                            />
                                        </div>
                                    </div>

                                    {/* Reason for Counter Offer */}
                                    <div className='space-y-2'>
                                        <label className='text-sm font-semibold text-gray-700'>Reason for Counter Offer</label>
                                        <textarea
                                            value={priceChangeReason}
                                            onChange={(e) => setPriceChangeReason(e.target.value)}
                                            placeholder='Explain why you are proposing this counter price...'
                                            rows={4}
                                            className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition resize-none'
                                        />
                                    </div>

                                    {/* Action Buttons */}
                                    <div className='flex gap-3 pt-2'>
                                        <Button
                                            onClick={() => {
                                                setCounterOfferMode(false);
                                                setNewPrice('');
                                                setNewUpsellPrice('');
                                                setPriceChangeReason('');
                                            }}
                                            variant='outline'
                                            className='flex-1'
                                            disabled={submittingPriceChange}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            onClick={async () => {
                                                if (!newPrice || !priceChangeReason.trim()) {
                                                    toast.error('Please enter counter price and reason');
                                                    return;
                                                }

                                                const priceValue = parseFloat(newPrice);
                                                if (isNaN(priceValue) || priceValue <= 0) {
                                                    toast.error('Please enter a valid price');
                                                    return;
                                                }

                                                setSubmittingPriceChange(true);

                                                try {
                                                    // SINGLE OFFER RULE: Cancel all pending negotiations before creating counter-offer
                                                    try {
                                                        await fetch('/api/checkout/cancel-price-request', {
                                                            method: 'POST',
                                                            headers: { 'Content-Type': 'application/json' },
                                                            body: JSON.stringify({
                                                                transactionRoomId: transactionRoom?.id,
                                                                cancelAllPending: true,
                                                            }),
                                                        });
                                                    } catch (err) {
                                                        console.error('Error cancelling other negotiations:', err);
                                                    }

                                                    // Create counter-offer using the new server action
                                                    const { createPriceNegotiation } = await import('@/app/actions/createPriceNegotiation');

                                                    const result = await createPriceNegotiation({
                                                        transactionChatRoomId: transactionRoom?.id || '',
                                                        proposedPrice: priceValue,
                                                        proposedUpsellPrice: undefined,
                                                        reason: priceChangeReason,
                                                    });

                                                    if (!result.success) {
                                                        throw new Error(typeof result.error === 'string' ? result.error : 'Failed to send counter offer');
                                                    }

                                                    // Send counter-offer notification message
                                                    const senderName = participant?.user?.username || 'Someone';
                                                    const counterMessage = `🔄 ${senderName} counter-offered ₦${priceValue.toLocaleString()}\n\n📝 Reason:\n${priceChangeReason}`;

                                                    const recipientParticipant = transactionRoom?.participants.find(
                                                        (p: any) => p.user.id === pendingPriceRequest?.requestedByUserId
                                                    );

                                                    if (recipientParticipant) {
                                                        await fetch('/api/checkout/sendMessage', {
                                                            method: 'POST',
                                                            headers: { 'Content-Type': 'application/json' },
                                                            body: JSON.stringify({
                                                                content: counterMessage,
                                                                senderId: participant.user.id,
                                                                recipientId: recipientParticipant.user.id,
                                                                transactionRoomId: transactionRoom?.id,
                                                            }),
                                                        });

                                                        setMessages(prev => [...prev, {
                                                            id: `temp-${Date.now()}`,
                                                            content: counterMessage,
                                                            senderId: participant.user.id,
                                                            recipientId: recipientParticipant.user.id,
                                                            createdAt: new Date(),
                                                            status: 'sent' as MessageStatus,
                                                        }]);
                                                    }

                                                    toast.success('Counter-offer sent successfully!');

                                                    // Update states: vendor now has outgoing request, no incoming

                                                    setHasPendingRequest(true);

                                                    // Set the counter-offer as pending request so it shows when reopening modal
                                                    if (result.negotiation) {
                                                        const mapped = mapNegotiationItem(result.negotiation);
                                                        setPendingPriceRequest(mapped);
                                                    }

                                                    // Reset form and close modal
                                                    setCounterOfferMode(false);
                                                    setNewPrice('');
                                                    setNewUpsellPrice('');
                                                    setPriceChangeReason('');
                                                    setViewRequestsOpen(false);
                                                    router.refresh();
                                                } catch (error: any) {
                                                    console.error('Error sending counter offer:', error);
                                                    toast.error(error.message || 'Failed to send counter offer');
                                                } finally {
                                                    setSubmittingPriceChange(false);
                                                }
                                            }}
                                            className='flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700'
                                            disabled={submittingPriceChange || !newPrice || !priceChangeReason.trim()}
                                        >
                                            {submittingPriceChange ? (
                                                <>
                                                    <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                                    Sending...
                                                </>
                                            ) : (
                                                'Send Counter Offer'
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </>
                        ) : hasPendingRequest && !pendingPriceRequest ? (
                            /* User is the one who sent the active offer, waiting for response */
                            <div className='py-6 space-y-4'>
                                <div className='bg-yellow-50 border border-yellow-300 rounded-lg p-4'>
                                    <p className='text-sm text-yellow-800'>
                                        <span className='font-semibold'>⏳ Waiting for Response</span>
                                    </p>
                                    <p className='text-xs text-yellow-700 mt-2'>
                                        Your offer is pending. {participant.role === 'VENDOR' ? 'The upseller' : 'The vendor'} will respond with their decision.
                                    </p>
                                </div>

                                {/* Show the sender's proposed values */}
                                {transactionType === 'Upsell' && outgoingRequest?.proposedUpsellPrice ? (
                                    <div className='space-y-3'>
                                        <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                            <label className='text-xs font-semibold text-gray-500 uppercase'>Current - Vendor Gets</label>
                                            <div className='text-lg font-bold text-gray-900 mt-1'>
                                                ₦{localUpsell?.originalPrice.toLocaleString()}
                                            </div>
                                        </div>
                                        <div className='bg-purple-50 border border-purple-200 rounded-xl p-4'>
                                            <label className='text-xs font-semibold text-purple-600 uppercase'>Proposed - Vendor Gets</label>
                                            <div className='text-lg font-bold text-purple-700 mt-1'>
                                                ₦{outgoingRequest?.proposedPrice?.toLocaleString()}
                                            </div>
                                        </div>
                                        <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                            <label className='text-xs font-semibold text-gray-500 uppercase'>Current - Buyer Pays</label>
                                            <div className='text-lg font-bold text-gray-900 mt-1'>
                                                ₦{localUpsell?.upsellPrice.toLocaleString()}
                                            </div>
                                        </div>
                                        <div className='bg-blue-50 border border-blue-200 rounded-xl p-4'>
                                            <label className='text-xs font-semibold text-blue-600 uppercase'>Proposed - Buyer Pays</label>
                                            <div className='text-lg font-bold text-blue-700 mt-1'>
                                                ₦{outgoingRequest?.proposedUpsellPrice?.toLocaleString()}
                                            </div>
                                        </div>
                                        <div className='bg-green-50 border border-green-200 rounded-xl p-3'>
                                            <p className='text-sm text-green-700'>
                                                <span className='font-semibold'>Upseller Margin:</span> ₦{((outgoingRequest?.proposedUpsellPrice || 0) - (outgoingRequest?.proposedPrice || 0)).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className='grid grid-cols-2 gap-3 mr-3'>
                                        <div className='bg-gray-50 border border-gray-200 rounded-xl p-4'>
                                            <label className='text-xs font-semibold text-gray-500 uppercase'>Current Price</label>
                                            <div className='text-xl font-bold text-gray-900 mt-1'>
                                                ₦{priceToShow?.toLocaleString()}
                                            </div>
                                        </div>
                                        <div className='bg-purple-50 border border-purple-200 rounded-xl p-4'>
                                            <label className='text-xs font-semibold text-purple-600 uppercase'>{justSentCounter ? 'Your Counter Offer' : 'Proposed Price'}</label>
                                            <div className='text-xl font-bold text-purple-700 mt-1'>
                                                ₦{outgoingRequest?.proposedPrice?.toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Hide accept/counter/decline for sender; keep optional cancel */}
                                <Button
                                    onClick={async () => {
                                        if (!confirm(`Are you sure you want to cancel your ${participant.role === 'VENDOR' ? 'counter-offer' : 'request'}?`)) return;

                                        setSubmittingPriceChange(true);
                                        try {
                                            const response = await fetch('/api/checkout/cancel-price-request', {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({
                                                    transactionRoomId: transactionRoom?.id,
                                                    userId: participant.user.id,
                                                }),
                                            });

                                            if (!response.ok) throw new Error('Failed to cancel request');

                                            toast.success(`${participant.role === 'VENDOR' ? 'Counter-offer' : 'Request'} cancelled successfully`);
                                            setHasPendingRequest(false);
                                            setViewRequestsOpen(false);
                                            router.refresh();
                                        } catch (error: any) {
                                            toast.error(error.message || 'Failed to cancel request');
                                        } finally {
                                            setSubmittingPriceChange(false);
                                        }
                                    }}
                                    variant='outline'
                                    className='w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-300'
                                    disabled={submittingPriceChange}
                                >
                                    {submittingPriceChange ? (
                                        <>
                                            <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                            Cancelling...
                                        </>
                                    ) : (
                                        `✕ Cancel ${participant.role === 'VENDOR' ? 'Counter Offer' : 'Request'}`
                                    )}
                                </Button>
                            </div>
                        ) : !isLoadingRequests ? (
                            <div className='text-center py-8 mr-3'>
                                <div className='text-6xl mb-4'>📭</div>
                                <p className='text-gray-500 font-medium'>No pending price requests</p>
                                <p className='text-xs text-gray-400 mt-2'>New requests will appear here</p>
                            </div>
                        ) : null}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Propose Price / Adjust Price Dialog - For Vendor/Upseller to propose new prices */}
            <Dialog open={adjustPriceOpen} onOpenChange={(open) => {
                setAdjustPriceOpen(open);
                if (!open) {
                    setNewPrice('');
                    setNewUpsellPrice('');
                    setPriceChangeReason('');
                }
            }}>
                <DialogContent className='max-w-md bg-white max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0'>
                    <button
                        onClick={() => {
                            setAdjustPriceOpen(false);
                            setNewPrice('');
                            setNewUpsellPrice('');
                            setPriceChangeReason('');
                        }}
                        className='absolute right-4 top-4 rounded-full p-1.5 hover:bg-white/20 transition-colors z-10'
                    >
                        <X className='w-5 h-5 text-white' />
                    </button>
                    {/* Gradient Header */}
                    <div className='bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 px-6 py-4'>
                        <DialogTitle className='text-2xl font-bold text-white mb-1'>
                            {counterOfferMode && participant.role === 'VENDOR' ? '🔄 Counter Offer' : participant.role === 'UPSELLER' ? '💰 Propose Price' : '💰 Adjust Price'}
                        </DialogTitle>

                        <p className='text-sm text-purple-100'>
                            {counterOfferMode && participant.role === 'VENDOR'
                                ? 'Respond to the upseller\'s price request'
                                : participant.role === 'VENDOR'
                                    ? 'Adjust your price'
                                    : 'Negotiate the content price with the vendor'}
                        </p>
                    </div>
                    <div className='flex-1 overflow-y-auto scrollbar-thin px-6 py-4 space-y-4'>
                        {
                            <>
                                {/* Show if vendor has incoming request - counter offer mode */}
                                {participant.role === 'VENDOR' && counterOfferMode && pendingPriceRequest ? (
                                    <div className='space-y-4'>
                                        <div className='bg-blue-50 border border-blue-300 rounded-lg p-3'>
                                            <p className='text-sm text-blue-800'>
                                                <span className='font-semibold'>📨 Request from {pendingPriceRequest.requestedBy}</span>
                                            </p>
                                            <p className='text-xs text-blue-700 mt-1'>
                                                You can modify the proposed prices below and send a counter-offer
                                            </p>
                                        </div>

                                        {/* Show proposed prices */}
                                        {transactionType === 'Upsell' && pendingPriceRequest.proposedUpsellPrice ? (
                                            <div className='space-y-3'>
                                                <div className='bg-gray-50 border border-gray-200 rounded-xl p-3'>
                                                    <label className='text-xs font-semibold text-gray-500 uppercase'>Current - Your Price</label>
                                                    <div className='text-base font-bold text-gray-900 mt-1'>
                                                        ₦{localUpsell?.originalPrice.toLocaleString()}
                                                    </div>
                                                </div>
                                                <div className='bg-purple-50 border border-purple-200 rounded-xl p-3'>
                                                    <label className='text-xs font-semibold text-purple-600 uppercase'>They Proposed</label>
                                                    <div className='text-base font-bold text-purple-700 mt-1'>
                                                        ₦{pendingPriceRequest.proposedPrice.toLocaleString()}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className='bg-purple-50 border border-purple-200 rounded-xl p-3'>
                                                <label className='text-xs font-semibold text-purple-600 uppercase'>Proposed Price</label>
                                                <div className='text-lg font-bold text-purple-700 mt-1'>
                                                    ₦{pendingPriceRequest.proposedPrice.toLocaleString()}
                                                </div>
                                            </div>
                                        )}

                                        <div className='bg-gray-50 border border-gray-200 rounded-xl p-3'>
                                            <label className='text-xs font-semibold text-gray-500 uppercase'>Their Reason</label>
                                            <p className='text-sm text-gray-700 mt-1'>{pendingPriceRequest.reason}</p>
                                        </div>
                                    </div>
                                ) : null}

                                {/* Show if vendor or upseller has pending outgoing request */}
                                {((participant.role === 'UPSELLER' || participant.role === 'VENDOR') && hasPendingRequest) ? (
                                    <div className='py-6 space-y-4'>
                                        <div className='bg-yellow-50 border border-yellow-300 rounded-lg p-4'>
                                            <p className='text-sm text-yellow-800'>
                                                <span className='font-semibold'>⏳ Pending Request</span>
                                            </p>
                                            <p className='text-xs text-yellow-700 mt-2'>
                                                You have a pending price negotiation request. Please wait for {participant.role === 'VENDOR' ? 'the upseller' : 'the vendor'} to respond before submitting another request.
                                            </p>
                                        </div>

                                        {/* Cancel Request Button */}
                                        <Button
                                            onClick={async () => {
                                                if (!confirm('Are you sure you want to cancel this price request?')) return;

                                                setSubmittingPriceChange(true);
                                                try {
                                                    const response = await fetch('/api/checkout/cancel-price-request', {
                                                        method: 'POST',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify({
                                                            transactionRoomId: transactionRoom?.id,
                                                            userId: participant.user.id,
                                                        }),
                                                    });

                                                    if (!response.ok) throw new Error('Failed to cancel request');

                                                    toast.success('Price request cancelled successfully');
                                                    setHasPendingRequest(false);
                                                    setAdjustPriceOpen(false);
                                                    router.refresh();
                                                } catch (error: any) {
                                                    toast.error(error.message || 'Failed to cancel request');
                                                } finally {
                                                    setSubmittingPriceChange(false);
                                                }
                                            }}
                                            variant='outline'
                                            className='w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-300'
                                            disabled={submittingPriceChange}
                                        >
                                            {submittingPriceChange ? (
                                                <>
                                                    <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                                    Cancelling...
                                                </>
                                            ) : (
                                                '✕ Cancel Request'
                                            )}
                                        </Button>
                                    </div>
                                ) : (
                                    <>
                                        <p className='text-sm text-gray-600 pr-3'>
                                            {counterOfferMode
                                                ? 'Send a counter offer to the upseller.'
                                                : participant.role === 'VENDOR'
                                                    ? 'Adjust the price as needed. Look at the breakdown to help guide your decision.'
                                                    : 'Haggle the content price with the vendor. Request a lower price and wait for their response.'}
                                        </p>

                                        {/* Current Content Price + Fixed Commission stacked */}
                                        <div className="flex gap-2">
                                            <div className='bg-gray-50 flex-1 shrink-0 border border-gray-200 rounded-xl p-4'>
                                                <label className='text-xs font-semibold text-gray-500 uppercase'>
                                                    {participant.role === 'UPSELLER' ? 'Current Vendor Price (What You Pay)' : 'Current Price'}
                                                </label>
                                                <div className='text-2xl font-bold text-gray-900 mt-1'>
                                                    ₦{(transactionType === 'Upsell'
                                                        ? localUpsell?.originalPrice
                                                        : priceToShow)?.toLocaleString()}
                                                </div>
                                            </div>
                                            {participant.role === "VENDOR" && transactionType === "Resell" && (
                                                <div className="flex flex-1 items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zm0 0V4m0 16v-4m8-4a8 8 0 11-16 0 8 8 0 0116 0z" />
                                                    </svg>
                                                    <span className="font-semibold text-green-700 text-sm">Reseller&apos;s Fixed Commission:</span>
                                                    <span className="font-bold text-green-900 ml-1">₦{(localResell?.fixedCommission || 0).toLocaleString()}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* New Content Price Input */}
                                        <div className='space-y-2 mr-3'>
                                            <label className='text-sm font-semibold text-gray-700'>
                                                {counterOfferMode
                                                    ? 'Counter Offer - Content Price'
                                                    : participant.role === 'UPSELLER'
                                                        ? 'Proposed Content Price (Haggle Down)'
                                                        : 'New Price'}
                                            </label>
                                            <div className='relative'>
                                                <span className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold'>₦</span>
                                                <input
                                                    type='number'
                                                    value={newPrice}
                                                    onChange={(e) => setNewPrice(e.target.value)}
                                                    placeholder='Enter lower price'
                                                    className='w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition'
                                                />
                                            </div>
                                            {participant.role === 'UPSELLER' && transactionType === 'Upsell' && newPrice && (
                                                <p className='text-xs text-gray-500'>
                                                    Current margin: ₦{((localUpsell?.upsellPrice || 0) - (localUpsell?.originalPrice || 0)).toLocaleString()}
                                                </p>
                                            )}

                                            {participant.role === "VENDOR" && transactionType === "Resell" && Number(newPrice) >= (localResell?.fixedCommission || 0) ?
                                                (
                                                    <div className='bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800 space-y-3'>
                                                        <div className='flex items-center gap-2 mb-2'>
                                                            <TrendingUp className='size-5 text-green-600 dark:text-green-400' />
                                                            <h3 className='font-semibold text-green-900 dark:text-green-100'>
                                                                New Earnings Breakdown
                                                            </h3>
                                                        </div>

                                                        <div className='space-y-2.5'>
                                                            <div className='flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800'>
                                                                <span className='text-sm text-gray-600 dark:text-gray-300'>
                                                                    New Price
                                                                </span>
                                                                <span className='font-bold text-green-600 dark:text-green-400 text-lg'>
                                                                    ₦{(Number(newPrice ?? 0)).toLocaleString()}
                                                                </span>
                                                            </div>

                                                            <div className='flex justify-between items-center text-sm'>
                                                                <span className='text-gray-600 dark:text-gray-400'>
                                                                    Reseller&apos;s Fixed Commission
                                                                </span>
                                                                <span className='font-medium text-gray-900 dark:text-white'>
                                                                    ₦{(transactionRoom?.resell?.fixedCommission || 0).toLocaleString()}
                                                                </span>
                                                            </div>

                                                            <div className='flex justify-between items-center text-sm'>
                                                                <span className='text-gray-600 dark:text-gray-400'>
                                                                    You receive
                                                                </span>
                                                                <span className='font-medium text-gray-900 dark:text-white'>
                                                                    ₦{((Number(newPrice ?? 0)) - (transactionRoom?.resell?.fixedCommission || 0)).toLocaleString()}
                                                                </span>
                                                            </div>

                                                            <div className='flex justify-between items-center text-sm pt-2 border-t border-green-200 dark:border-green-800'>
                                                                <span className='text-gray-600 dark:text-gray-400'>
                                                                    Platform Fee (1.5% + ₦150)
                                                                </span>
                                                                <span className='font-medium text-gray-900 dark:text-white'>
                                                                    ₦{(((1.5 / 100) * (Number(newPrice ?? 0))) + 150).toLocaleString()}
                                                                </span>
                                                            </div>

                                                            <div className='flex justify-between items-center pt-2 border-t-2 border-green-300 dark:border-green-700'>
                                                                <span className='font-semibold text-gray-900 dark:text-white'>
                                                                    Customer Pays
                                                                </span>
                                                                <span className='font-bold text-lg text-gray-900 dark:text-white'>
                                                                    ₦{((Number(newPrice ?? 0)) + (((1.5 / 100) * (Number(newPrice ?? 0))) + 150)).toLocaleString()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 my-2">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z" />
                                                        </svg>
                                                        <span className="font-semibold text-red-700 text-sm">Adjusted price must be more than the fixed commission:</span>
                                                        <span className="font-bold text-red-900 ml-1">₦{(transactionRoom?.resell?.fixedCommission || 0).toLocaleString()}</span>
                                                    </div>
                                                )
                                            }
                                        </div>

                                        {/* Buyer Price Input - Only for Upseller in Upsell transactions */}
                                        {participant.role === 'UPSELLER' && transactionType === 'Upsell' && (
                                            <div className='space-y-2 mr-3'>
                                                <label className='text-sm font-semibold text-gray-700'>
                                                    New Buyer Price (What Buyer Pays)
                                                </label>
                                                <div className='relative'>
                                                    <span className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold'>₦</span>
                                                    <input
                                                        type='number'
                                                        value={newUpsellPrice}
                                                        onChange={(e) => setNewUpsellPrice(e.target.value)}
                                                        placeholder='Enter buyer price'
                                                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition'
                                                    />
                                                </div>
                                                {newPrice && newUpsellPrice && (
                                                    <p className='text-xs text-green-600'>
                                                        💡 New profit margin: ₦{(parseFloat(newUpsellPrice) - parseFloat(newPrice)).toLocaleString()}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {/* Reason */}
                                        {participant.role === "UPSELLER" && <div className='space-y-2 mr-3'>
                                            <label className='text-sm font-semibold text-gray-700'>Reason for Change</label>
                                            <textarea
                                                value={priceChangeReason}
                                                onChange={(e) => setPriceChangeReason(e.target.value)}
                                                placeholder='Explain why the price needs to be adjusted...'
                                                rows={4}
                                                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition resize-none'
                                            />
                                        </div>}

                                        {/* Action Buttons */}
                                        <div className='flex gap-3 pt-2 mr-3'>
                                            <Button
                                                onClick={() => {
                                                    setAdjustPriceOpen(false);
                                                    setNewPrice('');
                                                    setNewUpsellPrice('');
                                                    setPriceChangeReason('');
                                                }}
                                                variant='outline'
                                                className='flex-1'
                                                disabled={submittingPriceChange}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                onClick={async () => {
                                                    if (transactionType === 'Resell' || (transactionType === 'Buy' && participant.role === 'VENDOR')) {
                                                        setPriceChangeReason('Direct price adjustment by vendor');
                                                    }

                                                    if (transactionType === "Upsell" && (!newPrice || !priceChangeReason.trim())) {
                                                        toast.error('Please enter new price and reason');
                                                        return;
                                                    }

                                                    // For upsell transactions with upseller, validate both prices
                                                    if (participant.role === 'UPSELLER' && transactionType === 'Upsell' && (!newUpsellPrice || newUpsellPrice.trim() === '')) {
                                                        toast.error('Please enter buyer price for upsell');
                                                        return;
                                                    }

                                                    const priceValue = parseFloat(newPrice);
                                                    if (isNaN(priceValue) || priceValue <= 0) {
                                                        toast.error('Please enter a valid vendor price');
                                                        return;
                                                    }

                                                    // --- direct Resell update for Vendor (no negotiation flow) ---
                                                    if (transactionType === 'Resell' && participant.role === 'VENDOR') {
                                                        const trueCommission = transactionRoom?.resell?.fixedCommission ?? 0;

                                                        if (trueCommission == 0 || (trueCommission && (trueCommission >= priceValue))) {
                                                            toast.error('Unable to fetch resell commission. Please try again.')
                                                            return;
                                                        }

                                                        setSubmittingPriceChange(true);


                                                        try {
                                                            const response = await fetch('/api/checkout/update-resell-price', {
                                                                method: 'POST',
                                                                headers: { 'Content-Type': 'application/json' },
                                                                body: JSON.stringify({
                                                                    transactionRoomId: transactionRoom?.id,
                                                                    proposedPrice: priceValue,
                                                                    reason: priceChangeReason,
                                                                    commission: trueCommission
                                                                }),
                                                            });

                                                            const data: {
                                                                error?: string;
                                                                updatedPrices?: { buyerPays: number; originalPrice: number; trueCommission: number };
                                                            } = await response.json();
                                                            if (!response.ok) {
                                                                throw new Error(data.error || 'Failed to update resell price');
                                                            }

                                                            // Update local UI immediately
                                                            const original = transactionRoom?.resell?.originalPrice || 0;
                                                            const buyerPays = priceValue

                                                            // Add a local system message so vendor sees immediate feedback
                                                            const sysMsg = `💰 You adjusted the price to ₦${buyerPays.toLocaleString()}`;
                                                            setMessages(prev => [...prev, {
                                                                id: `temp-${Date.now()}`,
                                                                content: sysMsg,
                                                                senderId: participant.user.id,
                                                                recipientId: participant.user.id,
                                                                createdAt: new Date(),
                                                                status: 'sent' as MessageStatus,
                                                            }]);

                                                            toast.success('Price adjusted successfully!');
                                                            setAdjustPriceOpen(false);
                                                            setNewPrice('');
                                                            setPriceChangeReason('');
                                                            router.refresh();
                                                        } catch (error: any) {
                                                            console.error('Error updating resell price:', error);
                                                            toast.error(error.message || 'Failed to update resell price');
                                                        } finally {
                                                            setSubmittingPriceChange(false);
                                                        }

                                                        return;
                                                    }

                                                    // --- direct Buy update for Vendor (no negotiation flow) ---
                                                    if (transactionType === 'Buy' && participant.role === 'VENDOR') {
                                                        const buyOriginalPrice = transactionRoom?.buy?.content?.price ?? 0;

                                                        if (!buyOriginalPrice || buyOriginalPrice === 0) {
                                                            toast.error('Unable to fetch original price. Please try again.');
                                                            return;
                                                        }

                                                        const priceValue = parseFloat(newPrice);
                                                        if (isNaN(priceValue) || priceValue <= 0) {
                                                            toast.error('Please enter a valid price');
                                                            return;
                                                        }

                                                        setSubmittingPriceChange(true);

                                                        try {
                                                            const response = await fetch('/api/checkout/adjust-price', {
                                                                method: 'POST',
                                                                headers: { 'Content-Type': 'application/json' },
                                                                body: JSON.stringify({
                                                                    transactionRoomId: transactionRoom?.id,
                                                                    transactionType: 'Buy',
                                                                    newPrice: priceValue,
                                                                    reason: priceChangeReason,
                                                                    isApproval: true,
                                                                    requestedBy: participant.role,
                                                                }),
                                                            });

                                                            const data = await response.json();
                                                            if (!response.ok) {
                                                                throw new Error(data.error || 'Failed to update buy price');
                                                            }

                                                            // Create fancy system message
                                                            const sysMsg = `💰 Vendor has adjusted the price from ₦${buyOriginalPrice.toLocaleString()} to ₦${priceValue.toLocaleString()}\n\n📝 Reason: ${priceChangeReason || 'No reason provided'}`;

                                                            setMessages(prev => [...prev, {
                                                                id: `temp-${Date.now()}`,
                                                                content: sysMsg,
                                                                senderId: participant.user.id,
                                                                recipientId: selectedRecipient?.id || '',
                                                                createdAt: new Date(),
                                                                status: 'sent' as MessageStatus,
                                                            }]);

                                                            toast.success('Price adjusted successfully!');
                                                            setAdjustPriceOpen(false);
                                                            setNewPrice('');
                                                            setPriceChangeReason('');
                                                            router.refresh();
                                                        } catch (error: any) {
                                                            console.error('Error updating buy price:', error);
                                                            toast.error(error.message || 'Failed to update buy price');
                                                        } finally {
                                                            setSubmittingPriceChange(false);
                                                        }

                                                        return;
                                                    }

                                                    let upsellPriceValue = null;
                                                    // Only upseller provides buyer price
                                                    if (participant.role === 'UPSELLER' && transactionType === 'Upsell') {
                                                        upsellPriceValue = parseFloat(newUpsellPrice);
                                                        if (isNaN(upsellPriceValue) || upsellPriceValue <= 0) {
                                                            toast.error('Please enter a valid buyer price');
                                                            return;
                                                        }
                                                        if (upsellPriceValue < priceValue) {
                                                            toast.error('Buyer price must be greater than or equal to vendor price');
                                                            return;
                                                        }
                                                    }

                                                    setSubmittingPriceChange(true);

                                                    try {
                                                        // SINGLE OFFER RULE: Cancel all other pending negotiations before creating new one
                                                        try {
                                                            await fetch('/api/checkout/cancel-price-request', {
                                                                method: 'POST',
                                                                headers: { 'Content-Type': 'application/json' },
                                                                body: JSON.stringify({
                                                                    transactionRoomId: transactionRoom?.id,
                                                                    cancelAllPending: true,
                                                                }),
                                                            });
                                                        } catch (err) {
                                                            console.error('Error cancelling other negotiations:', err);
                                                            // Continue anyway
                                                        }

                                                        // Import and use the new server action
                                                        const { createPriceNegotiation } = await import('@/app/actions/createPriceNegotiation');

                                                        const result = await createPriceNegotiation({
                                                            transactionChatRoomId: transactionRoom?.id || '',
                                                            proposedPrice: priceValue,
                                                            proposedUpsellPrice: upsellPriceValue || undefined,
                                                            reason: priceChangeReason,
                                                        });

                                                        if (!result.success) {
                                                            throw new Error(typeof result.error === 'string' ? result.error : 'Failed to create price proposal');
                                                        }

                                                        if (result.negotiation) {
                                                            const mapped = mapNegotiationItem(result.negotiation);
                                                            setOutgoingRequest(mapped);
                                                        }

                                                        // Send proposal notification message
                                                        const senderName = participant?.user?.username || 'Someone';
                                                        const proposalMessage = counterOfferMode
                                                            ? `🔄 ${senderName} counter-offered ₦${priceValue.toLocaleString()}\n\n📝 Reason:\n${priceChangeReason}`
                                                            : `💰 ${senderName} proposed ₦${priceValue.toLocaleString()}\n\n📝 Reason:\n${priceChangeReason}`;
                                                        const recipientRole = participant.role === 'VENDOR' ? 'UPSELLER' : 'VENDOR';
                                                        const recipientParticipant = transactionRoom?.participants.find(p => p.role === recipientRole);

                                                        if (recipientParticipant) {
                                                            await fetch('/api/checkout/sendMessage', {
                                                                method: 'POST',
                                                                headers: { 'Content-Type': 'application/json' },
                                                                body: JSON.stringify({
                                                                    content: proposalMessage,
                                                                    senderId: participant.user.id,
                                                                    recipientId: recipientParticipant.user.id,
                                                                    transactionRoomId: transactionRoom?.id,
                                                                }),
                                                            });

                                                            setMessages(prev => [...prev, {
                                                                id: `temp-${Date.now()}`,
                                                                content: proposalMessage,
                                                                senderId: participant.user.id,
                                                                recipientId: recipientParticipant.user.id,
                                                                createdAt: new Date(),
                                                                status: 'sent' as MessageStatus,
                                                            }]);
                                                        }

                                                        toast.success('Price proposal sent successfully!');
                                                        setHasPendingRequest(true);

                                                        setAdjustPriceOpen(false);
                                                        setNewPrice('');
                                                        setNewUpsellPrice('');
                                                        setPriceChangeReason('');
                                                        setCounterOfferMode(false);
                                                        // DON'T clear pendingPriceRequest - let the polling refresh it
                                                        router.refresh();
                                                    } catch (error: any) {
                                                        console.error('Error creating price proposal:', error);
                                                        toast.error(error.message || 'Failed to create price proposal');
                                                    } finally {
                                                        setSubmittingPriceChange(false);
                                                    }
                                                }}
                                                className='flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700'
                                                disabled={submittingPriceChange || !newPrice || (counterOfferMode && participant.role == 'VENDOR' && !priceChangeReason.trim())}
                                            >
                                                {submittingPriceChange ? (
                                                    <>
                                                        <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                                        Processing...
                                                    </>
                                                ) : (
                                                    <span>
                                                        {participant.role === 'VENDOR'
                                                            ? 'Adjust Price'
                                                            : 'Submit Request'}
                                                    </span>
                                                )}
                                            </Button>
                                        </div>

                                        {/* Info Box */}
                                        <div className='bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-300 rounded-lg p-3'>
                                            <p className='text-xs text-purple-800'>
                                                <span className='font-semibold'>💡 Note:</span>
                                                {participant.role === 'VENDOR'
                                                    ? ' Always crosscheck before adjusting prices.'
                                                    : ' The vendor will be notified and must approve before the price changes.'}
                                            </p>
                                        </div>
                                    </>
                                )}
                            </>
                        }
                    </div>
                </DialogContent>
            </Dialog>

            {/* Contact Support Dialog */}
            <Dialog open={contactSupportOpen} onOpenChange={setContactSupportOpen}>
                <DialogContent className='max-w-md bg-white max-h-[90vh] p-0 gap-0 overflow-hidden'>
                    {/* Header - Fixed */}
                    <div className='px-6 pt-6 pb-4 border-b border-gray-200'>
                        <div className='flex items-start justify-between'>
                            <div>
                                <DialogTitle className='text-2xl font-bold text-gray-900'>Contact Support</DialogTitle>
                                <p className='text-sm text-gray-600 mt-1'>
                                    Need help with your transaction? Our support team is here to assist you.
                                </p>
                            </div>
                            <button
                                onClick={() => setContactSupportOpen(false)}
                                className='rounded-full p-1.5 hover:bg-gray-100 transition-colors'
                            >
                                <X className='w-5 h-5 text-gray-500' />
                            </button>
                        </div>
                    </div>

                    {/* Scrollable Form Area */}
                    <div className='px-6 py-4 space-y-4 overflow-y-auto scrollbar-thin max-h-[calc(90vh-220px)]'>

                        {/* Name Input */}
                        <div className='space-y-2'>
                            <label className='text-sm font-semibold text-gray-700'>Full Name</label>
                            <input
                                type='text'
                                value={supportName}
                                onChange={(e) => setSupportName(e.target.value)}
                                placeholder='Enter your full name'
                                className='w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition'
                            />
                        </div>

                        {/* Email Input */}
                        <div className='space-y-2'>
                            <label className='text-sm font-semibold text-gray-700'>Email Address</label>
                            <input
                                type='email'
                                value={supportEmail}
                                onChange={(e) => setSupportEmail(e.target.value)}
                                placeholder='your.email@example.com'
                                className='w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition'
                            />
                        </div>

                        {/* Subject Input */}
                        <div className='space-y-2'>
                            <label className='text-sm font-semibold text-gray-700'>Subject</label>
                            <input
                                type='text'
                                value={supportSubject}
                                onChange={(e) => setSupportSubject(e.target.value)}
                                placeholder='Brief description of your concern'
                                className='w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition'
                            />
                        </div>

                        {/* Message */}
                        <div className='space-y-2'>
                            <label className='text-sm font-semibold text-gray-700'>Message</label>
                            <textarea
                                value={supportMessage}
                                onChange={(e) => setSupportMessage(e.target.value)}
                                placeholder='Please provide details about your inquiry...'
                                rows={5}
                                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none'
                            />
                            <p className='text-xs text-gray-500'>
                                {supportMessage.length} characters
                            </p>
                        </div>

                        {/* Help Text */}
                        <div className='bg-green-50 border border-green-200 rounded-lg p-3'>
                            <p className='text-xs text-green-800'>
                                <span className='font-semibold'>✉️ Note:</span> Transaction details (Room ID & Type) will be automatically included in your message to help us assist you better.
                            </p>
                        </div>
                    </div>

                    {/* Footer - Fixed */}
                    <div className='px-6 py-4 border-t border-gray-200 bg-gray-50'>
                        <div className='flex gap-3'>
                            <Button
                                onClick={() => {
                                    setContactSupportOpen(false);
                                    setSupportSubject('');
                                    setSupportMessage('');
                                    setSupportName('');
                                    setSupportEmail('');
                                }}
                                variant='outline'
                                className='flex-1'
                                disabled={submittingSupport}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleContactSupport}
                                className='flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
                                disabled={submittingSupport || !supportSubject.trim() || !supportMessage.trim() || !supportName.trim() || !supportEmail.trim()}
                            >
                                {submittingSupport ? (
                                    <>
                                        <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                        Sending...
                                    </>
                                ) : (
                                    'Send Message'
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default CheckOutClient


// SECURITY-CHECK DIALOG

interface SecurityDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onContinue?: () => void;
}

const SecurityDialog: React.FC<SecurityDialogProps> = ({
    open,
    onOpenChange,
    onContinue,
}) => {
    const handleContinue = () => {
        onOpenChange(false);
        onContinue?.();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md px-0 gap-0 py-0 w-[96%] max-h-[90dvh] 375:w-[95%] overflow-hidden flex flex-col max-w-md gap-y-4">
                {/* Close button */}
                <button
                    onClick={() => onOpenChange(false)}
                    className="absolute right-2 top-2 rounded-full p-1.5 hover:bg-white transition-colors z-10 hover:ring-2 focus:outline-none focus:ring-2 focus:bg-white focus:ring-red-300 hover:ring-red-300"
                    aria-label="Close dialog"
                >
                    <X className="w-5 h-5 text-gray-500" />
                </button>

                {/* Header */}
                <div className="px-4 375:px-6 pt-6 pb-4 border-b shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-50 rounded-full">
                            <AlertTriangle className="w-6 h-6 text-red-500" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-semibold text-gray-900">
                                Security Notice
                            </DialogTitle>
                            <p className="text-sm text-gray-500 mt-0.5">
                                Please read carefully before continuing
                            </p>
                        </div>
                    </div>
                </div>

                {/* Warning list */}
                <div className="px-4 375:px-6 py-4 flex-1 overflow-y-auto scrollbar-thin">
                    <ul className="space-y-4 pr-2 375:pr-0">
                        {SECURITY_WARNINGS.map((warning) => (
                            <li key={warning.id} className="flex gap-3 bg-white pl-2 py-3 pr-4 rounded-md">
                                <span className="flex-shrink-0 w-6 h-6 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-xs font-bold">
                                    {warning.id}
                                </span>
                                <p className="text-sm text-gray-700 leading-relaxed pt-0.5">
                                    {warning.text}
                                </p>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-900">
                            ⚠️ &nbsp; By continuing, you acknowledge that you have read and understood these security warnings.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-4 375:px-6 py-4 bg-gray-50 border-t flex justify-between gap-x-3 shrink-0">
                    <DialogClose asChild>
                        <Button variant="default" className='px-8'>
                            Cancel
                        </Button>
                    </DialogClose>
                    <Button onClick={handleContinue} className="px-8" variant={"buyAction"}>
                        Continue
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};


// PRICEBAR

interface PriceBarProps {
    price: number;
    quantity?: number;
    setQuantity: React.Dispatch<React.SetStateAction<number>>;
    priceLabel?: string;
    minQuantity?: number;
    role: string;
    content: {
        price: number | null;
        product: {
            quantity: number;
            id: string;
            name: string;
            createdAt: Date;
            images: string[];
            colors: string[];
            returnPolicy: string | null;
        } | null;
        user: {
            id: string;
            clerkId: string;
            name: string | null;
            username: string | null;
            isVerified: boolean;
            profilePicture: string | null;
        };
        salePrice: number | null;
        title: string,
        description: string,
        location: string | null,
    } | null | undefined;
    maxQuantity: number;
    transactionType?: 'Upsell' | 'Resell' | "Buy";
    participantRole?: 'UPSELLER' | 'VENDOR' | 'BUYER';
    recipientRole?: 'VENDOR' | 'UPSELLER' | 'BUYER';
    product?: {
        id: string;
        name: string;
        colors: string[];
        images: string[];
        returnPolicy: string | null;
        quantity: number;
        createdAt: Date;
    } | undefined
}

const getPriceLabel = (
    transactionType?: string,
    participantRole?: string,
    recipientRole?: string
): string => {
    if (transactionType === 'Upsell' && participantRole === 'UPSELLER') {
        return recipientRole === 'VENDOR' ? 'Vendor Price' : 'Upsell Price';
    }
    if (transactionType === 'Upsell' && participantRole === 'VENDOR') {
        return 'Vendor Price';
    }
    return 'Product Price';
};

const PriceBar: React.FC<PriceBarProps> = ({
    price,
    quantity = 1,
    priceLabel,
    transactionType,
    participantRole,
    content,
    setQuantity,
    recipientRole,
    minQuantity = 1,
    role,
    maxQuantity,
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const label = priceLabel || getPriceLabel(transactionType, participantRole, recipientRole);
    const totalPrice = price * quantity;
    const showQuantity = (quantity > 0) || (maxQuantity > 1);
    const [inputValue, setInputValue] = useState<string>(quantity ? String(quantity) : '1')

    const isEditable = !!setQuantity;

    const handleIncrement = () => {
        if ((quantity + 1) > maxQuantity) {
            toast.info('This is the maximum quantity for this product')
            return;
        }
        if (setQuantity && quantity < maxQuantity) {
            setQuantity(quantity + 1);
        }
        else {
            toast.error(`This product currently has ${maxQuantity} items in stock`)
        }
    };

    const handleDecrement = () => {
        if (quantity <= 1) {
            toast.error('Each transaction must contain at least one item.')
            return;
        }
        if (setQuantity && quantity > minQuantity) {
            setQuantity(quantity - 1);
        }
    };

    useEffect(() => {
        if (!setQuantity) return

        const timer = setTimeout(() => {
            if (inputValue === "") {
                setQuantity(minQuantity)
                return
            }

            const parsed = Number(inputValue)
            if (isNaN(parsed)) return

            const clamped = Math.max(minQuantity, Math.min(maxQuantity, parsed))
            setQuantity(clamped)
        }, 800)

        return () => clearTimeout(timer)
    }, [inputValue, minQuantity, maxQuantity, setQuantity])

    useEffect(() => {
        setInputValue(String(quantity))
    }, [quantity])

    return (
        <div className="sticky top-0 z-30 mx-2 mt-2">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 dark:from-emerald-600 dark:via-green-600 dark:to-teal-700 p-[2px] shadow-lg shadow-emerald-500/20 dark:shadow-emerald-500/30">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] animate-[shimmer_3s_ease-in-out_infinite]" />

                <div className="relative bg-white dark:bg-gray-900 rounded-[14px] px-4 py-3">
                    <div className="flex items-center justify-between gap-3">

                        {/* INCREMENT AND DECREMENT FUNCTIONS */}
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-green-600 dark:from-emerald-600 dark:to-green-700 flex items-center justify-center shadow-md">
                                    <TbCurrencyNaira className="w-5 h-5 text-white" strokeWidth={2.5} />
                                </div>

                                {/* LABEL AND DETAILS BTN */}
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
                                            {label}
                                        </span>

                                        {/* Product Details Button */}
                                        <button
                                            onClick={() => setIsModalOpen(true)}
                                            className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-[10px] font-bold text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all border border-gray-200 dark:border-gray-700"
                                        >
                                            <Eye className="w-3 h-3" />
                                            <span className="hidden 375:inline">Details</span>
                                        </button>
                                    </div>

                                    {showQuantity && (
                                        <div className="flex items-center gap-1.5 mt-1">
                                            {showQuantity && (
                                                <div className="flex items-center gap-1.5 mt-1">
                                                    <Package className="w-3 h-3 text-gray-500 dark:text-gray-400 hidden xs:inline-block" />

                                                    {(isEditable && role.toLowerCase() == 'buyer') ? (
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                onClick={handleDecrement}
                                                                disabled={quantity <= minQuantity}
                                                                className="w-5 h-5 rounded-md bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors group"
                                                                aria-label="Decrease quantity"
                                                            >
                                                                <Minus className="w-3 h-3 text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200" />
                                                            </button>

                                                            <input
                                                                type="number"
                                                                value={inputValue}
                                                                min={minQuantity}
                                                                max={maxQuantity}
                                                                onChange={(e) => {
                                                                    if ((quantity + 1) > maxQuantity) {
                                                                        toast.info('This is the maximum quantity for this product')
                                                                        return;
                                                                    }
                                                                    setInputValue(e.target.value)
                                                                }}
                                                                className="w-12 text-xs font-bold text-center bg-transparent border border-gray-300 dark:border-gray-700 rounded-md text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                                            />

                                                            <button
                                                                onClick={handleIncrement}
                                                                disabled={quantity >= maxQuantity}
                                                                className="w-5 h-5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors group"
                                                                aria-label="Increase quantity"
                                                            >
                                                                <Plus className="w-3 h-3 text-emerald-700 dark:text-emerald-400 group-hover:text-emerald-900 dark:group-hover:text-emerald-300" />
                                                            </button>

                                                            <span className="text-[10px] font-medium text-gray-600 dark:text-gray-400 ml-0.5 hidden xs:inline">
                                                                {quantity === 1 ? 'item' : 'items'}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[10px] font-medium text-gray-600 dark:text-gray-400">
                                                            {quantity} {quantity === 1 ? 'item' : 'items'}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="shrink-0 lg:hidden">
                            {showQuantity && (
                                <div className="text-right mb-1">
                                    <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
                                        ₦{price.toLocaleString()} × {quantity}
                                    </span>
                                </div>
                            )}
                            <div className="flex items-baseline lg:hidden gap-0.5">
                                <span className="xs:text-xl font-black text-gray-900 dark:text-white tracking-tight text-sm 375:text-lg">
                                    ₦{price.toLocaleString()}
                                </span>
                                {showQuantity && (
                                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                                        / Unit
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Total Price breakdown */}
                    {showQuantity && (
                        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="text-green-800 dark:text-green-700 font-medium">
                                    Total Price
                                </span>
                                <span className="font-inter font-bold text-sm">
                                    ₦{totalPrice.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Product Modal */}
            {isModalOpen && <ContentDetailsModal
                content={content}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />}

            <style jsx>{`
                @keyframes shimmer {
                    0% { transform: translateX(-200%); }
                    100% { transform: translateX(200%); }
                }
            `}</style>
        </div>
    );
};

interface ContentDetailsModalProps {
    content: {
        price: number | null;
        product: {
            quantity: number;
            id: string;
            name: string;
            createdAt: Date;
            images: string[];
            colors: string[];
            returnPolicy: string | null;
        } | null;
        user: {
            id: string;
            clerkId: string;
            name: string | null;
            username: string | null;
            isVerified: boolean;
            profilePicture: string | null;
        };
        salePrice: number | null;
        title: string,
        description: string,
        location: string | null,
    } | null | undefined;
    isOpen: boolean;
    onClose: () => void;
}

export function ContentDetailsModal({
    content,
    isOpen,
    onClose,
}: ContentDetailsModalProps) {
    if (!content || !content.price || !content.product) {
        toast.info(`This content is malformed and is missing relevant data. Please contact support for more information`);
        return null;
    }

    if (!isOpen) {
        return null;
    }

    const discount = content.salePrice && (content.price > 0 && (content.salePrice ?? 0) > 0 && content.salePrice < content.price)
        ? Math.round(((content.price - content.salePrice) / content.price) * 100)
        : 0;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl w-[95%] max-h-[90vh] overflow-y-auto bg-[#fbfff8]">
                {/* Header with seller */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                        <img
                            src={content.user.profilePicture || '/assets/user-avatar.png'}
                            alt={content.user.name || content.user.username || 'Anonymous'}
                            className="w-12 h-12 rounded-full object-cover"
                        />
                        <div>
                            <div className="flex items-center gap-2">
                                <p className="font-semibold text-slate-900 dark:text-white">
                                    {content.user.name || content.user.username || 'Anonymous'}
                                </p>
                                {content.user.isVerified && (
                                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                                )}
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                @{content.user.username}
                            </p>
                        </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                {/* Product images */}
                {content.product.images.length > 0 && (
                    <div className="my-4">
                        <div className="relative w-full h-60 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden">
                            <img
                                src={content.product.images[0]}
                                alt={content.product.name}
                                className="w-full h-full object-cover"
                            />
                            {content.product.images.length > 1 && (
                                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                    {content.product.images.length} photos
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Pricing */}
                <h3 className='text-neutral-500 text-xs mt-4 tracking-wide'>Price</h3>
                <div className="mb-4 p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg">
                    <div className="flex items-baseline gap-3">
                        <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                            {content.salePrice ? (
                                <>
                                    ₦{(content.salePrice > 0 ? content.salePrice : content.price || 0).toLocaleString()}
                                </>
                            ) : (
                                <>
                                    ₦{(content.price).toLocaleString()}
                                </>
                            )}
                        </span>
                        {discount > 0 && (
                            <>
                                <span className="text-lg text-slate-400 line-through">
                                    ₦{content.price.toLocaleString()}
                                </span>
                                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                    -{discount}%
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {/* Title & Description */}
                <div className="my-4">
                    <h3 className='text-neutral-500 text-xs tracking-wide'>Name</h3>
                    <span className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                        {content.title}
                    </span>
                </div>

                {/* Product details grid */}
                <div className="my-4 grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 tracking-wide">
                            Product Name
                        </p>
                        <p className="font-semibold text-slate-900 dark:text-white mt-1 text-sm">
                            {content.product.name}
                        </p>
                    </div>

                    <div className="p-3 bg-[#fafad2] dark:bg-slate-800 rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 tracking-wide">
                            Stock Available
                        </p>
                        <p className="font-semibold text-slate-900 dark:text-white mt-1 text-sm">
                            {content.product.quantity} {content.product.quantity == 1 ? 'unit' : 'units'}
                        </p>
                    </div>

                    {content.product.colors.length > 0 && (
                        <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                            <p className="text-xs text-slate-500 dark:text-slate-400 tracking-wide">
                                Colors
                            </p>
                            <div className="flex gap-2 mt-2 text-sm">
                                {content.product.colors.map((color) => (
                                    <div
                                        key={color}
                                        className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600"
                                        style={{ backgroundColor: color }}
                                        title={color}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="p-3 bg-[#fafad2] dark:bg-slate-800 rounded-lg"
                    >
                        <p className="text-xs text-slate-500 dark:text-slate-400 tracking-wide"
                        >
                            Location
                        </p>
                        <p className="font-semibold text-slate-900 dark:text-white mt-1 flex items-center gap-2 text-sm">
                            <MapPin className="w-4 h-4" />
                            {content.location || 'N/A'}
                        </p>
                    </div>
                </div>

                {/* Return policy */}
                {content.product.returnPolicy && (
                    <div className="my-4 p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-white rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                            Return Policy
                        </p>
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                            {content.product.returnPolicy}
                        </p>
                    </div>
                )}

                {/* Metadata */}
                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                    <p>Listed {new Date(content.product.createdAt).toLocaleDateString()}</p>
                </div>
            </DialogContent>
        </Dialog>
    );
}