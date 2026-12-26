/** The typed publish ceremony requires the exact displayed business name. */
export function matchesBusinessName(typed: string, businessName: string): boolean {
  return businessName !== '' && typed.trim() === businessName
}
