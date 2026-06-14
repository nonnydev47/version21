// app/(routes)/circles/_components/feed-card-skeleton.tsx

export default function FeedCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-pulse">
            {/* Image area */}
            <div className="w-full aspect-video bg-gray-100" />
            {/* Body */}
            <div className="p-4 space-y-3">
                {/* Author row */}
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gray-100" />
                    <div className="space-y-1.5 flex-1">
                        <div className="h-3 w-28 bg-gray-100 rounded" />
                        <div className="h-2.5 w-16 bg-gray-100 rounded" />
                    </div>
                </div>
                {/* Title */}
                <div className="h-4 w-4/5 bg-gray-100 rounded" />
                {/* Description */}
                <div className="space-y-1.5">
                    <div className="h-3 w-full bg-gray-100 rounded" />
                    <div className="h-3 w-3/4 bg-gray-100 rounded" />
                </div>
                {/* Actions */}
                <div className="flex items-center gap-2 pt-1 border-t border-gray-50">
                    <div className="h-7 w-16 bg-gray-100 rounded-lg" />
                    <div className="h-7 w-16 bg-gray-100 rounded-lg" />
                </div>
            </div>
        </div>
    );
}