"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, RefreshCw } from "lucide-react"

interface TimeRemaining {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export function MatchUpdateCountdown() {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  const [isLoading, setIsLoading] = useState(true)

  const getNextMondayNoon = (): Date => {
    const now = new Date()
    const nextMonday = new Date(now)

    // Get the number of days until next Monday (1 = Monday)
    const daysUntilMonday = (8 - now.getDay()) % 7 || 7 // If today is Monday, get next Monday

    nextMonday.setDate(now.getDate() + daysUntilMonday)
    nextMonday.setHours(12, 0, 0, 0) // Set to noon

    // If it's Monday and past noon, get next Monday
    if (now.getDay() === 1 && now.getHours() >= 12) {
      nextMonday.setDate(nextMonday.getDate() + 7)
    }

    return nextMonday
  }

  const calculateTimeRemaining = (): TimeRemaining => {
    const now = new Date()
    const target = getNextMondayNoon()
    const difference = target.getTime() - now.getTime()

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 }
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24))
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((difference % (1000 * 60)) / 1000)

    return { days, hours, minutes, seconds }
  }

  useEffect(() => {
    // Initial calculation
    setTimeRemaining(calculateTimeRemaining())
    setIsLoading(false)

    // Update every second
    const interval = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const formatNumber = (num: number): string => {
    return num.toString().padStart(2, "0")
  }

  const getNextMondayDate = (): string => {
    const nextMonday = getNextMondayNoon()
    return nextMonday.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <RefreshCw className="h-5 w-5" />
          Next Match Update
        </CardTitle>
        <CardDescription>New weekly matches are added every Monday at noon</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">{getNextMondayDate()} at 12:00 PM</p>

            {timeRemaining.days === 0 &&
            timeRemaining.hours === 0 &&
            timeRemaining.minutes === 0 &&
            timeRemaining.seconds === 0 ? (
              <Badge variant="default" className="text-lg px-4 py-2">
                <Clock className="h-4 w-4 mr-2" />
                Updating now!
              </Badge>
            ) : (
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-muted rounded-lg p-3">
                  <div className="text-2xl font-bold">{formatNumber(timeRemaining.days)}</div>
                  <div className="text-xs text-muted-foreground">Days</div>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <div className="text-2xl font-bold">{formatNumber(timeRemaining.hours)}</div>
                  <div className="text-xs text-muted-foreground">Hours</div>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <div className="text-2xl font-bold">{formatNumber(timeRemaining.minutes)}</div>
                  <div className="text-xs text-muted-foreground">Minutes</div>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <div className="text-2xl font-bold">{formatNumber(timeRemaining.seconds)}</div>
                  <div className="text-xs text-muted-foreground">Seconds</div>
                </div>
              </div>
            )}
          </div>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              The system automatically checks for new volleyball matches and updates the prediction pool every week
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
