/**
 * Get the start and end of the current weekend (Friday to Sunday)
 * Volleyball matches typically happen on weekends
 */
export function getCurrentWeekendRange(): { start: Date; end: Date } {
  const now = new Date()
  const currentDay = now.getDay() // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

  // Calculate days until Friday (5) or since Friday
  let daysToFriday: number
  if (currentDay <= 5) {
    // If it's Monday-Friday, get the upcoming Friday
    daysToFriday = 5 - currentDay
  } else {
    // If it's Saturday or Sunday, get the current Friday (negative days)
    daysToFriday = 5 - currentDay
  }

  // Get Friday of current weekend
  const friday = new Date(now)
  friday.setDate(now.getDate() + daysToFriday)
  friday.setHours(0, 0, 0, 0)

  // Get Sunday of current weekend
  const sunday = new Date(friday)
  sunday.setDate(friday.getDate() + 2)
  sunday.setHours(23, 59, 59, 999)

  return { start: friday, end: sunday }
}

/**
 * Check if a date is within the current weekend
 */
export function isCurrentWeekend(date: Date | string): boolean {
  const matchDate = typeof date === "string" ? new Date(date) : date
  const { start, end } = getCurrentWeekendRange()

  return matchDate >= start && matchDate <= end
}

/**
 * Format weekend range for display
 */
export function formatWeekendRange(): string {
  const { start, end } = getCurrentWeekendRange()

  const startStr = start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })

  const endStr = end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })

  return `${startStr} - ${endStr}`
}
