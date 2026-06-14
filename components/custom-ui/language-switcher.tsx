import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "../ui/button"
import { ChevronDown } from "lucide-react"
import { languages } from "@/lib/data"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface PageProps {
    page?: string
}

export const LanguageSwitcher: React.FC<PageProps> = ({ page }) => {
    return (
        <div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="secondary" className="cursor-pointer bg-white hover:bg-gray-50 dark:text-ourBlack dark:bg-gray-50 dark:hover:bg-white/90 h-10 border border-gray-200">
                        English
                        <ChevronDown className="h-4 w-4 ml-2" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    className='w-52 scrollbar-thin pr-1'
                    collisionPadding={2}
                >
                    <div className='h-full w-full'>
                        {languages.map((lang) => {
                            const isDisabled = lang.label !== 'English';
                            return (
                                <DropdownMenuItem
                                    key={lang.value}
                                    className={cn(
                                        'flex justify-between cursor-pointer ourWhite:focus:bg-white hover:bg-white px-3 py-2 rounded-md',
                                        isDisabled && 'opacity-50 dark:opacity-40 cursor-not-allowed'
                                    )}
                                    onSelect={(e) => {
                                        if (isDisabled) {
                                            toast.info('Currently offline.');
                                            e.preventDefault();
                                        } else {

                                        }
                                    }}
                                >
                                    {lang.label}
                                    <span>{lang.value}</span>
                                </DropdownMenuItem>
                            )
                        })}
                    </div>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
