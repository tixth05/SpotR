export function openWhatsAppShare(message: string): void {
  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

export function joinRoomMessage(code: string): string {
  return `Join my SpotR match! Code: ${code} — open spotr.app/join`;
}

export function shareResultMessage(
  code: string,
  scoreA: number,
  scoreB: number,
  sport: string,
  durationMin: number
): string {
  return `SpotR Match ${code} — ${sport}\nFinal: Team A ${scoreA} - ${scoreB} Team B\nDuration: ${durationMin} min\nNever argue about OUT again!`;
}
