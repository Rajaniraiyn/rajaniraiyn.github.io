const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export function formatDate(dateStr: string) {
    if (!dateStr || dateStr === "Present") return "Present";
    const match = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(dateStr.trim());
    if (match) {
        const year = Number(match[1]);
        const monthIndex = Number(match[2]) - 1;
        if (monthIndex >= 0 && monthIndex < 12) {
            return `${MONTHS[monthIndex]} ${year}`;
        }
    }
    const date = new Date(dateStr);
    const month = date.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    return `${month} ${date.getUTCFullYear()}`;
}
