// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

export const APP_NAME = "Anumati";
export async function api<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      "X-Requested-With": "XMLHttpRequest",
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      data.error?.message ||
        data.message ||
        `Request failed (${response.status})`
    );
  return data;
}
export const statusLabels: Record<string, string> = {
  needs_fixes: "Needs fixes",
  ready: "Ready to submit",
  checking: "Checking",
  submitted: "Submitted",
  query: "Authority query",
  approved: "Approved",
  draft: "Draft",
  pass: "Pass",
  fail: "Fail",
  warning: "Warning",
  needs_info: "Needs info",
  present: "Uploaded",
  missing: "Missing",
  expired: "Expired",
  valid: "Uploaded",
  complete: "Complete",
};
export function label(status: string) {
  return statusLabels[status] || status?.replaceAll("_", " ") || "Draft";
}
export function relativeDate(date: string) {
  const d = Math.max(0, Date.now() - new Date(date).getTime());
  if (d < 60000) return "Just now";
  if (d < 3600000) return `${Math.floor(d / 60000)} min ago`;
  if (d < 86400000) return `${Math.floor(d / 3600000)} hr ago`;
  if (d < 172800000) return "Yesterday";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}
