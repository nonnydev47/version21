// components/DateTimePicker.tsx
"use client"

import { useState } from "react"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Calendar as CalendarIcon, Clock } from "lucide-react"

interface DateTimePickerProps {
    value: Date | undefined
    onChange: (date: Date | undefined) => void
}

export default function CustomCalender({ value, onChange }: DateTimePickerProps) {
    const [open, setOpen] = useState(false)

    // Extract hours & minutes (default to 12:00)
    const hours = value ? value.getHours() : 12
    const minutes = value ? value.getMinutes() : 0

    const handleTimeChange = (newHours: number, newMinutes: number) => {
        if (!value) return
        const newDate = new Date(value)
        newDate.setHours(newHours)
        newDate.setMinutes(newMinutes)
        onChange(newDate)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className="w-full justify-between bg-white"
                >
                    {value ? (
                        <>
                            {value.toLocaleDateString()}{" "}
                            {value.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </>
                    ) : (
                        "Select date & time"
                    )}
                    <CalendarIcon className="ml-2 h-4 w-4 opacity-50" />
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-auto p-3 flex flex-col gap-3" align="start">
                {/* Calendar */}
                <Calendar
                    mode="single"
                    selected={value}
                    onSelect={(date) => {
                        if (date) {
                            const withTime = new Date(date)
                            withTime.setHours(hours)
                            withTime.setMinutes(minutes)
                            onChange(withTime)
                        }
                    }}
                    initialFocus
                />

                {/* Time Picker */}
                <div className="flex items-center gap-2 border-t pt-2">
                    <Clock className="h-4 w-4 opacity-50" />
                    <select
                        className="border rounded px-1 py-0.5 text-sm"
                        value={hours}
                        onChange={(e) => handleTimeChange(Number(e.target.value), minutes)}
                    >
                        {Array.from({ length: 24 }).map((_, h) => (
                            <option key={h} value={h}>
                                {h.toString().padStart(2, "0")}
                            </option>
                        ))}
                    </select>
                    :
                    <select
                        className="border rounded px-1 py-0.5 text-sm"
                        value={minutes}
                        onChange={(e) => handleTimeChange(hours, Number(e.target.value))}
                    >
                        {Array.from({ length: 60 }).map((_, m) => (
                            <option key={m} value={m}>
                                {m.toString().padStart(2, "0")}
                            </option>
                        ))}
                    </select>
                </div>
            </PopoverContent>
        </Popover>
    )
}
