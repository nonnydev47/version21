'use client';

import { revalidateTagAction } from '@/app/actions/revalidateTag';
import { useTransition, useState } from 'react';

export default function RevalidateButton({ tag }: { tag: string }) {
    const [isPending, startTransition] = useTransition();
    const [message, setMessage] = useState('');

    const handleClick = () => {
        startTransition(async () => {
            try {
                await revalidateTagAction(tag);
                setMessage(`Cache for "${tag}" revalidated!`);
            } catch (err) {
                setMessage('Failed to revalidate.');
            }
        });
    };

    return (
        <div>
            <button
                onClick={handleClick}
                disabled={isPending}
                className="px-4 py-2 rounded bg-blue-500 text-white disabled:opacity-50"
            >
                {isPending ? 'Revalidating...' : 'Revalidate'}
            </button>
            {message && <p className="mt-2 text-sm">{message}</p>}
        </div>
    );
}
