export const dayMs = 86_400_000

// The schedule, the displayed dates and the rotation share China's UTC+8 calendar.
export function beijingDay(timestamp = Date.now()) {
  return new Date(timestamp + 8 * 3_600_000).toISOString().slice(0, 10)
}
