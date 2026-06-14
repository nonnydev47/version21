import { CheckCircle2, Circle } from "lucide-react";
import { useState } from "react";

type PollComponentProps = {
    pollId: string;
    question: string;
    options?: string[];
    votes: { [optionIndex: number]: number };
    userVote?: number | null;
    onVote?: (optionIndex: number) => void;
};

export function PollComponent({
    pollId,
    question,
    options,
    votes: initialVotes,
    userVote: initialUserVote,
    onVote
}: PollComponentProps) {
    const [votes, setVotes] = useState(initialVotes || {});
    const [userVote, setUserVote] = useState(initialUserVote);
    const [isVoting, setIsVoting] = useState(false);

    // Safety check for options
    if (!options || options.length === 0) {
        return null;
    }

    const totalVotes = Object.values(votes).reduce((sum, count) => sum + count, 0);

    const handleVote = async (optionIndex: number) => {
        if (isVoting) return;

        setIsVoting(true);
        try {
            const response = await fetch(`/api/polls/${pollId}/vote`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ optionIndex }),
            });

            if (!response.ok) throw new Error('Failed to vote');

            const data = await response.json();
            setVotes(data.votes);
            setUserVote(data.userVote);

            if (onVote) onVote(optionIndex);
        } catch (error) {
            console.error('Error voting:', error);
            alert('Failed to vote. Please try again.');
        } finally {
            setIsVoting(false);
        }
    };

    const getVoteCount = (optionIndex: number) => votes[optionIndex] || 0;

    const getPercentage = (optionIndex: number) => {
        if (totalVotes === 0) return 0;
        const voteCount = getVoteCount(optionIndex);
        return Math.round((voteCount / totalVotes) * 100);
    };

    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                {question}
            </h3>

            <div className="space-y-3">
                {options.map((option, index) => {
                    const percentage = getPercentage(index);
                    const voteCount = getVoteCount(index);
                    const isSelected = userVote === index;
                    const hasVoted = userVote !== undefined && userVote !== null;

                    return (
                        <button
                            key={index}
                            onClick={() => handleVote(index)}
                            disabled={isVoting}
                            className={`
                w-full text-left p-4 rounded-lg border-2 transition-all duration-200
                ${isSelected
                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                }
                ${isVoting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                disabled:cursor-not-allowed
              `}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3 flex-1">
                                    {isSelected ? (
                                        <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0" />
                                    ) : (
                                        <Circle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                    )}
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {option}
                                    </span>
                                </div>

                                {hasVoted && (
                                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-2">
                                        {percentage}%
                                    </span>
                                )}
                            </div>

                            {hasVoted && (
                                <div className="mt-2 ml-8">
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-500 ${isSelected ? 'bg-blue-500' : 'bg-gray-400 dark:bg-gray-500'
                                                }`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        {voteCount.toLocaleString()} {voteCount === 1 ? 'vote' : 'votes'}
                                    </p>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    {totalVotes.toLocaleString()} total {totalVotes === 1 ? 'vote' : 'votes'}
                    {userVote !== undefined && userVote !== null && (
                        <span className="ml-2">• You voted</span>
                    )}
                </p>
            </div>
        </div>
    );
}