import React, { useEffect, useRef, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface AutoGrowingTextareaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    placeholder?: string;
    maxHeight?: string;
    page?: string;
    height?: string;
    disabledText?: boolean | undefined
    value?: string; // external value from parent
    setActionState?: (val: string) => void; // function to set parent state
}

const AutoGrowingTextarea: React.FC<AutoGrowingTextareaProps> = ({
    placeholder = 'Start a new message',
    maxHeight = '40px',
    page = '',
    value: externalValue,
    disabledText,
    height = '40px',
    setActionState = () => { },
    ...props
}) => {
    const [internalValue, setInternalValue] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Pick the correct value source based on page
    const value = page === 'circle-create' || page == 'checkout-message' || page == 'Profile' || page === 'Moderate' ? externalValue : internalValue;

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newValue = e.target.value;
        if (page === 'circle-create' || page === 'checkout-message' || page === 'Moderate' || page == 'Profile') {
            setActionState(newValue); // update parent state
        } else {
            setInternalValue(newValue);
        }
    };

    return (
        <Textarea
            {...props}
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            className={cn(
                '[white-space:pre-wrap] grow border-0 focus-visible:ring-0 font-instrument resize-none overflow-y-auto [overflow-wrap:anywhere] [word-break:break-word] ',
                page === 'circle-create'
                    ? 'min-h-[100%]'
                    : page == 'Profile' ? 'h-[100px]' : 'min-h-[5px] bg-gray-100',
                props.className
            )}
            disabled={disabledText}
            rows={1}
            style={{ maxHeight }}
        />
    );
};

export default AutoGrowingTextarea;
