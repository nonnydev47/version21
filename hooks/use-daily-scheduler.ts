import { useEffect, useState } from "react"

// Types matching your Prisma schema
type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT"
type TaskStatus = "PENDING" | "IN_PROGRESS" | "SNOOZED" | "COMPLETED" | "CANCELLED" | "SCHEDULED"

interface Task {
    id: string
    title: string
    description?: string
    status: TaskStatus
    priority: TaskPriority
    dueAt?: Date
    startAt?: Date
    completedAt?: Date
    progress: number
    estimateMinutes?: number
    tags: string[]
    type?: string
}

interface SchedulerEntry {
    id: string
    title?: string
    description?: string
    date?: Date
    time?: string
    contentId?: string
    resourceId?: string
    content?: {
        id: string
        title: string
        type?: string
    }
    resourcePack?: {
        id: string
        name: string
        type?: string
    }
}

interface CalendarMeta {
    count: number
    hasUrgent: boolean
    hasTasks: boolean
    hasScheduled: boolean
}

interface UseDailySchedulerReturn {
    tasks: Task[]
    schedulerEntries: SchedulerEntry[]
    isLoading: boolean
    error: Error | null
    refetch: () => void
}

/**
 * Hook to fetch all scheduled items for a specific date
 */
export function useDailyScheduler(date: Date | undefined): UseDailySchedulerReturn {
    const [tasks, setTasks] = useState<Task[]>([])
    const [schedulerEntries, setSchedulerEntries] = useState<SchedulerEntry[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)

    const fetchData = async () => {
        if (!date) {
            setTasks([])
            setSchedulerEntries([])
            return
        }

        setIsLoading(true)
        setError(null)

        try {
            // Format date for API call
            const dateStr = date.toISOString().split('T')[0]

            // Fetch both tasks and scheduler entries in parallel
            const [tasksResponse, schedulerResponse] = await Promise.all([
                fetch(`/api/tasks/daily?date=${dateStr}`),
                fetch(`/api/scheduler/daily?date=${dateStr}`),
            ])

            if (!tasksResponse.ok || !schedulerResponse.ok) {
                throw new Error("Failed to fetch scheduled items")
            }

            const [tasksData, schedulerData] = await Promise.all([
                tasksResponse.json(),
                schedulerResponse.json(),
            ])

            setTasks(tasksData.tasks || [])
            setSchedulerEntries(schedulerData.entries || [])
        } catch (err) {
            setError(err instanceof Error ? err : new Error("Unknown error"))
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [date?.toDateString()])

    return {
        tasks,
        schedulerEntries,
        isLoading,
        error,
        refetch: fetchData,
    }
}

/**
 * Hook to generate calendar metadata for highlighting dates
 */
export function useCalendarMeta(month: Date) {
    const [calendarMeta, setCalendarMeta] = useState<Record<string, CalendarMeta>>({})
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        const fetchCalendarMeta = async () => {
            setIsLoading(true)

            try {
                const year = month.getFullYear()
                const monthNum = month.getMonth() + 1

                const response = await fetch(
                    `/api/calender/meta?year=${year}&month=${monthNum}`
                )

                if (!response.ok) {
                    throw new Error("Failed to fetch calendar metadata")
                }

                const data = await response.json()
                setCalendarMeta(data.meta || {})
            } catch (err) {
                console.error("Error fetching calendar meta:", err)
            } finally {
                setIsLoading(false)
            }
        }

        fetchCalendarMeta()
    }, [month.getFullYear(), month.getMonth(), month])

    return { calendarMeta, isLoading }
}