import { useState, KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type TagInputProps = {
    value: string[];
    onChange: (tags: string[]) => void;
    placeholder?: string;
    error?: boolean | undefined;
    id?: string;
    disabled?: boolean;
    editable?: boolean | undefined;
};

export function TagInput({ value, onChange, placeholder, id, disabled, editable = false }: TagInputProps) {
    const [inputValue, setInputValue] = useState("");

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if ((e.key === "Enter" || e.key === ",") && inputValue.trim()) {
            e.preventDefault();
            const newTag = inputValue.trim();
            const normalizedTag = newTag.toLowerCase();
            if (!value.includes(normalizedTag)) {
                onChange([...value, newTag]);
            }
            else {
                toast.error('Cannot select duplicate items')
            }
            setInputValue("");
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (val.endsWith(",") || val.endsWith(" ")) {
            const newTag = val.slice(0, -1).trim();
            if (newTag && !value.includes(newTag.toLowerCase())) {
                onChange([...value, newTag]);
            } else if (newTag) {
                toast.error('Cannot select duplicate items');
            }
            setInputValue("");
        } else {
            setInputValue(val);
        }
    };


    const removeTag = (index: number) => {
        const newTags = [...value];
        newTags.splice(index, 1);
        onChange(newTags);
    };

    return (
        <div className={cn("flex flex-wrap items-center gap-2 border rounded-md p-2 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 break-words", !editable ? "bg-white" : "bg-gray-50")}>
            {value.map((tag, index) => (
                <Badge
                    key={index}
                    variant="secondary"
                    className="flex items-center gap-1 px-3 py-1.5 break-all max-w-full"
                >
                    <span className="break-all">{tag}</span>
                    {(
                        <button
                            type="button"
                            onClick={() => removeTag(index)}
                            className="ml-1 focus:outline-none hover:text-red-500 cursor-pointer transition-colors"
                        >
                            <X className="w-3 h-3 stroke-3" />
                        </button>
                    )}
                </Badge>
            ))}
            <input
                id={id}
                type="text"
                className="flex-1 border-none focus:outline-none"
                placeholder={placeholder || "Add a tag..."}
                value={inputValue}
                onChange={(e) => {
                    setInputValue(e.target.value)
                    handleChange(e)
                }}
                onKeyDown={handleKeyDown}
                disabled={disabled}
            />
        </div>
    );
}
