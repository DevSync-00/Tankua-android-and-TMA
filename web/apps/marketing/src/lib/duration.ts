const units = [["day", 1440], ["hour", 60], ["minute", 1]] as const;

/** 4320 -> "3 days", 90 -> "1 hour 30 minutes" */
export function formatDuration(totalMinutes: number) {
  let rest = Math.round(totalMinutes);
  const parts: string[] = [];
  for (const [name, size] of units) {
    const count = Math.floor(rest / size);
    rest -= count * size;
    if (count > 0) parts.push(`${count} ${name}${count === 1 ? "" : "s"}`);
  }
  return parts.join(" ");
}
