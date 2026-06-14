import {
    Popover,
    PopoverTrigger,
    PopoverContent,
} from "@/components/ui/popover";
import { Info } from "lucide-react";
import { ReactNode } from "react";

interface TooltipPopoverProps {
    info?: string;
    icon?: ReactNode;
    infoNode?: ReactNode

}

export function ReusableToolTip({ info, icon, infoNode }: TooltipPopoverProps) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                {icon ?? <Info size={20} />}
            </PopoverTrigger>
            <PopoverContent
                avoidCollisions
                collisionPadding={10}
                side="top"
                align="center"
                className="relative rounded-md bg-gray-900 p-4 text-sm text-white shadow-md max-w-[200px] font-instrument tracking-wider"
            >
                {info ? info : infoNode}
                {/* Tooltip-style arrow */}
                <div className="absolute -bottom-1 right-2 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900" />
            </PopoverContent>
        </Popover>
    );
}
