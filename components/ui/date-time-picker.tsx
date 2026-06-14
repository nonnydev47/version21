import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { X } from "lucide-react";

interface DateTimePickerProps {
    value?: Date
    onChange: (date: Date | undefined) => void
    offset?: number
    placeholder?: string
}

export function DateTimePicker({
    value,
    onChange,
    offset = -180,
    placeholder = "Pick date & time",
}: DateTimePickerProps) {
    const [open, setOpen] = useState(false)
    const [date, setDate] = useState<Date | undefined>(value)
    const [hour, setHour] = useState<string>(value ? String(value.getHours()) : "12")
    const [minute, setMinute] = useState<string>(value ? String(value.getMinutes()).padStart(2, "0") : "00")

    useEffect(() => {
        if (value) {
            setDate(value)
            setHour(String(value.getHours()))
            setMinute(String(value.getMinutes()).padStart(2, "0"))
        }
    }, [value])

    const isToday = (d: Date) => {
        const now = new Date()
        return (
            d.getFullYear() === now.getFullYear() &&
            d.getMonth() === now.getMonth() &&
            d.getDate() === now.getDate()
        )
    }

    const getDisabledHours = () => {
        if (!date || !isToday(date)) return []
        const nowHour = new Date().getHours()
        return Array.from({ length: nowHour }, (_, i) => String(i))
    }

    const getDisabledMinutes = () => {
        if (!date || !isToday(date)) return []
        const now = new Date()
        const selectedHour = Number(hour)

        if (selectedHour > now.getHours()) return []
        if (selectedHour < now.getHours()) return ["00", "15", "30", "45"]

        const nowMin = now.getMinutes()
        return ["00", "15", "30", "45"].filter(m => Number(m) < nowMin)
    }

    const isValid = (d?: Date, h?: string, m?: string) => {
        if (!d) return false
        const n = new Date(d)
        n.setHours(Number(h ?? hour))
        n.setMinutes(Number(m ?? minute))

        return n.getTime() >= new Date().getTime()
    }

    const commitChange = (d?: Date, h?: string, m?: string) => {
        if (!d) return

        if (!isValid(d, h, m)) {
            toast.error("Cannot select past date/time")
            return
        }

        const newDate = new Date(d)
        newDate.setHours(Number(h ?? hour))
        newDate.setMinutes(Number(m ?? minute))
        onChange(newDate)
    }

    const handleDone = () => {
        if (!date) {
            toast.error("Pick a date first")
            return
        }

        if (!isValid(date, hour, minute)) {
            toast.error("Selected time is in the past")
            return
        }

        setOpen(false)
    }

    return (
        <Popover open={open} onOpenChange={setOpen} modal>
            <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start bg-white  text-gray-800">
                    {value ? format(value, "PPP p") : placeholder}
                </Button>
            </PopoverTrigger>

            <PopoverContent
                className="bg-white p-3 w-auto rounded-lg shadow-md"
                sideOffset={offset}
                avoidCollisions
            >

                {/* TIME & CLOSE BTN*/}
                <div className="flex gap-2 justify-between">
                    <div className="flex gap-2 flex-wrap">
                        <Select
                            value={hour}
                            onValueChange={(h) => {
                                setHour(h)
                                commitChange(date, h, minute)
                            }}
                        >
                            <SelectTrigger className="w-20">
                                <SelectValue placeholder="Hour" />
                            </SelectTrigger>
                            <SelectContent>
                                {Array.from({ length: 24 }).map((_, i) => {
                                    const val = String(i)
                                    return (
                                        <SelectItem
                                            key={i}
                                            value={val}
                                            disabled={getDisabledHours().includes(val)}
                                        >
                                            {val.padStart(2, "0")}
                                        </SelectItem>
                                    )
                                })}
                            </SelectContent>
                        </Select>

                        <Select
                            value={minute}
                            onValueChange={(m) => {
                                setMinute(m)
                                commitChange(date, hour, m)
                            }}
                        >
                            <SelectTrigger className="w-20">
                                <SelectValue placeholder="Min" />
                            </SelectTrigger>
                            <SelectContent>
                                {["00", "15", "30", "45"].map((m) => (
                                    <SelectItem
                                        key={m}
                                        value={m}
                                        disabled={getDisabledMinutes().includes(m)}
                                    >
                                        {m}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <button
                        onClick={() => {
                            setOpen(false)
                        }}
                        className="cursor-pointer"
                    >
                        <X className="text-red-400 size-5" />
                    </button>
                </div>

                {/* SCROLLABLE WRAPPER */}
                <div className="max-h-75 overflow-y-auto flex flex-col gap-3 pr-1">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(d) => {
                            setDate(d)
                            commitChange(d, hour, minute)
                        }}
                        disabled={{ before: new Date() }}
                    />
                </div>

                <Button
                    onClick={handleDone}
                    className="mb-3 w-full bg-black text-white hover:bg-black/80"
                >
                    Done
                </Button>
            </PopoverContent>
        </Popover>
    )
}