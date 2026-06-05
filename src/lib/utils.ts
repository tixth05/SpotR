export function getInitial(name?: string): string {
  if (!name) return "?";
  return name.trim()[0].toUpperCase();
}

/**
 * Generate a deterministic HSL color based on the input string.
 * This provides a consistent background color for avatars.
 */
export function getAvatarColor(name?: string): string {
  if (!name) return "hsl(0, 0%, 80%)";
  const hash = Array.from(name)
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const hue = hash % 360; // 0-359
  return `hsl(${hue}, 70%, 50%)`;
}
