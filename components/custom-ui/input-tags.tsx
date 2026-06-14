import React, { KeyboardEventHandler, useEffect } from 'react';

import CreatableSelect from 'react-select/creatable';

const components = {
    DropdownIndicator: null,
};

interface Option {
    readonly label: string;
    readonly value: string;
}

const createOption = (label: string) => ({
    label,
    value: label,
});

type TagInputProps = {
    value: string[];
    onChange: (tags: string[]) => void;
    error?: boolean;
};

export const TagInput = ({ value, onChange, error }: TagInputProps) => {
    const [inputValue, setInputValue] = React.useState('');
    const [tagValue, setTagValue] = React.useState<readonly Option[]>([]);

    useEffect(() => {
        setTagValue(value.map(createOption));
    }, [value]);

    const handleKeyDown: KeyboardEventHandler = (event) => {
        if (!inputValue) return;
        if (event.key === 'Enter' || event.key === 'Tab') {
            const newOption = createOption(inputValue);
            const updatedTags = [...tagValue, newOption];
            setTagValue(updatedTags);
            onChange(updatedTags.map((t) => t.value));
            setInputValue('');
            event.preventDefault();
        }
    };


    return (
        <CreatableSelect
            components={components}
            inputValue={inputValue}
            isClearable
            isMulti
            menuIsOpen={false}
            onChange={(newValue) => {
                const updated = newValue || [];
                setTagValue(updated);
                onChange(updated.map((t) => t.value));
            }}
            onInputChange={setInputValue}
            onKeyDown={handleKeyDown}
            placeholder="Type something and press enter..."
            value={tagValue}
            styles={{
                control: (base) => ({
                    ...base,
                    borderColor: error ? 'rgb(239 68 68)' : base.borderColor, // red-500
                    '&:hover': {
                        borderColor: error ? 'rgb(239 68 68)' : base.borderColor,
                    },
                    boxShadow: 'none',
                }),
            }}
        />
    );
};