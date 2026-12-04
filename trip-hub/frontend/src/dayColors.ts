// One line colour per day, shared by the map and the itinerary so day 2 looks the same in both.
const DAY_COLORS = ['#225b46', '#ac612d', '#326a91', '#864975', '#796817', '#008080', '#735b4d']
const UNSCHEDULED_COLOR = '#808080'

export function dayColor(day: number | null): string {
  if (day === null) return UNSCHEDULED_COLOR
  return DAY_COLORS[(day - 1 + DAY_COLORS.length) % DAY_COLORS.length]
}
