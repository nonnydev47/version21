'use client';

import { useState, useRef, useEffect } from 'react';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerClose } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    MessageCircle,
    Send,
    Loader2,
    X,
    Eye,
    ShoppingBag
} from 'lucide-react';
import { FiMessageSquare } from 'react-icons/fi';
import { FaMoneyBillTrendUp } from 'react-icons/fa6';
import { GiTrade } from 'react-icons/gi';
import Image from 'next/image';
import { FormattedContent } from '@/types/mbSchema';
import { CommentShape } from './feed-card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface FeedStatsProps {
    item: FormattedContent;
    totalViews: number;
    totalComments: number;
    totalBuys: number;
    totalResells: number;
    totalUpsells: number;
    isCommercial: boolean;
    statsLoading: boolean;
    localComments: CommentShape[];
    displayedComments: CommentShape[];
    loadingComments: boolean;
    showAllComments: boolean;
    comment: string;
    sendingComment: boolean;
    onSetComment: (value: string) => void;
    onSendComment: () => void;
    onShowAllComments: () => void;
    onSetShowAllComments: (value: boolean) => void;
    setLoadingComments: (value: boolean) => void;
    timeAgo: (date: string) => string;
}

export function CommentsDrawer({
    item,
    totalViews,
    totalComments,
    localComments,
    displayedComments,
    showAllComments,
    loadingComments,
    setLoadingComments,
    comment,
    sendingComment,
    isCommercial,
    totalBuys,
    totalResells,
    totalUpsells,
    statsLoading,
    onSetComment,
    onSendComment,
    onShowAllComments,
    onSetShowAllComments,
    timeAgo,
}: FeedStatsProps) {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const commentsEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new comments arrive
    useEffect(() => {
        if (isDrawerOpen && commentsEndRef.current) {
            commentsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [displayedComments, isDrawerOpen]);

    const handleSendComment = () => {
        onSendComment();
    };

    return (
        <>
            <div className="flex items-center gap-4 relative">
                {/* Views */}
                <Tooltip>
                    <TooltipTrigger asChild className='cursor-pointer'>
                        <div className="flex items-center gap-1.5">
                            <Eye className="w-4 h-4 md:w-3 md:h-3 text-gray-500 dark:text-gray-400" />
                            <span className="text-sm md:text-xs text-gray-600 dark:text-gray-400">
                                {statsLoading ? '...' : totalViews}
                            </span>
                        </div>
                    </TooltipTrigger>

                    <TooltipContent>
                        <p>{totalViews} Interactions</p>
                    </TooltipContent>
                </Tooltip>

                {/* Comments - Mobile Drawer Trigger */}
                <div className="md:hidden">
                    <button
                        onClick={() => setIsDrawerOpen(true)}
                        className="flex items-center gap-1.5 hover:opacity-70 transition-opacity cursor-pointer"
                    >
                        <FiMessageSquare className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">{totalComments}</span>
                    </button>
                </div>

                {/* Comments Drawer */}
                <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                    <DrawerContent className="h-[85vh] max-h-[85vh] bg-white dark:bg-[#0a0a0a] border-t border-gray-200 dark:border-gray-800">
                        {/* Header */}
                        <DrawerHeader className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/30 px-4 py-3 space-y-1">
                            <div className="flex items-center justify-between mb-2">
                                <DrawerTitle className="flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white">
                                    <MessageCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                                    Comments
                                </DrawerTitle>
                                <DrawerClose asChild>
                                    <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full transition-colors">
                                        <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                                    </button>
                                </DrawerClose>
                            </div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
                                {item.title} by {item?.user?.username ?? 'Guest'}
                            </p>
                        </DrawerHeader>

                        {/* Content Wrapper */}
                        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                            {/* Comment Input */}
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Add a comment..."
                                        className="flex-1 h-10 px-4 rounded-full bg-gray-100 dark:bg-gray-900 border-0 text-sm focus-visible:ring-1 focus-visible:ring-green-500 focus-visible:ring-offset-0 dark:focus-visible:ring-offset-0"
                                        value={comment ?? ''}
                                        onChange={(e) => onSetComment(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSendComment();
                                            }
                                        }}
                                    />
                                    <Button
                                        size="icon"
                                        className="w-10 h-10 rounded-full bg-green-600 hover:bg-green-700 text-white cursor-pointer shrink-0 transition-colors"
                                        onClick={handleSendComment}
                                        disabled={sendingComment || !comment?.trim()}
                                    >
                                        {sendingComment ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Send className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>

                            {/* Comments List */}
                            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                                {!localComments ? (
                                    <div className="flex items-center justify-center h-32">
                                        <div className="flex flex-col items-center gap-2">
                                            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                                            <span className="text-xs text-gray-500 dark:text-gray-400">Loading comments...</span>
                                        </div>
                                    </div>
                                ) : localComments.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-32 text-center">
                                        <MessageCircle className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-3 opacity-40" />
                                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">No comments yet</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Be the first to comment!</p>
                                    </div>
                                ) : (
                                    <>
                                        {displayedComments.map((c, idx) => (
                                            <div key={c.id ?? idx} className="flex gap-3 py-2.5">
                                                {/* Avatar */}
                                                <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center shrink-0 bg-gray-200 dark:bg-gray-800">
                                                    <Image
                                                        src={c?.user?.profilePicture ?? '/assets/user-avatar.png'}
                                                        alt={c?.user?.username ?? 'User'}
                                                        width={32}
                                                        height={32}
                                                        className="rounded-full object-cover w-full h-full"
                                                    />
                                                </div>

                                                {/* Comment Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1.5">
                                                        <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                            {c.user?.username ?? 'Guest'}
                                                        </span>
                                                        <span className="text-xs text-gray-500 dark:text-gray-500 flex-shrink-0">
                                                            {c.createdAt ? timeAgo(c.createdAt) : 'N/A'}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed break-words">
                                                        {c.body}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Show All / Show Less */}
                                        {totalComments > 3 && !showAllComments && (
                                            <button
                                                onClick={() => onShowAllComments()}
                                                className="w-full mt-2 pt-2 border-t border-gray-100 dark:border-gray-800"
                                            >
                                                {loadingComments ? <Loader2 className='animate-spin w-4 h-4' /> : (
                                                    <span className="text-sm text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium cursor-pointer">
                                                        Show all {totalComments} comments
                                                    </span>
                                                )}
                                            </button>
                                        )}

                                        {showAllComments && (
                                            <button
                                                onClick={() => onSetShowAllComments(false)}
                                                className="w-full mt-2 pt-2 border-t border-gray-100 dark:border-gray-800"
                                            >
                                                {loadingComments ? <span className='inline-flex w-full items-center justify-center'><Loader2 className='animate-spin w-4 h-4' /></span> : (
                                                    <span className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 font-medium cursor-pointer">
                                                        Show less
                                                    </span>
                                                )}

                                            </button>
                                        )}

                                        <div ref={commentsEndRef} />
                                    </>
                                )}
                            </div>
                        </div>
                    </DrawerContent>
                </Drawer>

                {/* Comments for Desktop - Simple Display */}
                <Tooltip>
                    <TooltipTrigger asChild className='hidden md:block cursor-pointer'>
                        <div className="hidden md:flex items-center gap-1.5">
                            <FiMessageSquare className="w-3 h-3 text-gray-500 dark:text-gray-400" />
                            <span className="text-xs text-gray-600 dark:text-gray-400">{totalComments}</span>
                        </div>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{totalComments} Comments</p>
                    </TooltipContent>
                </Tooltip>


                {/* Buys */}
                {isCommercial && (
                    <Tooltip>
                        <TooltipTrigger asChild className='cursor-pointer'>
                            <div className="flex items-center gap-1.5">
                                <ShoppingBag className="w-4 h-4 md:w-3 md:h-3 text-gray-500 dark:text-gray-400" />
                                <span className="text-sm md:text-xs text-gray-600 dark:text-gray-400">{totalBuys}</span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{totalBuys} Purchases</p>
                        </TooltipContent>
                    </Tooltip>
                )}

                {/* Resells */}
                {isCommercial && (
                    <Tooltip>
                        <TooltipTrigger asChild className='cursor-pointer'>
                            <div className="items-center gap-1.5 hidden xs:flex">
                                <FaMoneyBillTrendUp className="w-4 h-4 md:w-3 md:h-3 text-gray-500 dark:text-gray-400" />
                                <span className="text-sm md:text-xs text-gray-600 dark:text-gray-400">{totalResells}</span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{totalResells} Resells</p>
                        </TooltipContent>
                    </Tooltip>

                )}

                {/* Upsells */}
                {isCommercial && (
                    <Tooltip>
                        <TooltipTrigger asChild className='cursor-pointer'>
                            <div className="hidden xs:flex items-center gap-1.5">
                                <GiTrade className="w-4 h-4 md:w-3 md:h-3 text-gray-500 dark:text-gray-400" />
                                <span className="text-sm text-gray-600 dark:text-gray-400">{totalUpsells}</span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{totalUpsells} Upsells</p>
                        </TooltipContent>
                    </Tooltip>

                )}
            </div>
        </>

    );
}