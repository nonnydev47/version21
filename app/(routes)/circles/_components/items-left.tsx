export function ItemsLeft({ total, remaining }: {
    total: number, remaining: number
}) {
    const safeTotal = Math.max(total, 0);
    const safeRemaining = Math.min(Math.max(remaining, 0), safeTotal);
    const used = safeTotal - safeRemaining;
    const pct = safeTotal ? (safeRemaining / safeTotal) * 100 : 0;

    return (
        <div className="w-full max-w-sm">
            {/* Progress bar */}
            <div className="h-3 w-full rounded-full bg-gray-200 overflow-hidden">
                <div
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                />
            </div>

            {/* Numbers */}
            <div className="mt-2 flex justify-between text-sm">
                <span className="text-gray-500">
                    {used} / {safeTotal}
                </span>
                <span className="font-medium">{safeRemaining} left</span>
            </div>
        </div>
    );
}
