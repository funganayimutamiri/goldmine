// Today's date, worked out once when the app loads (render code must not read the clock)
export const TODAY = new Date().toISOString().slice(0, 10)

export function isPastReview(reviewBy: string, today: string = TODAY): boolean {
  return today > reviewBy
}

export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
