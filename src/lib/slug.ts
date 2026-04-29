/**
 * Converts a habit name to a URL-safe slug
 * Example: "Drink Water" -> "drink-water"
 */
export function getHabitSlug(habitName: string): string {
  return habitName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}
