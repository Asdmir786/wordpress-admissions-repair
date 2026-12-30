export const names = ["Zoya Ahmed", "Muneeb Shah", "Sara Fatima"];
export const programmes = [
  "BS Computer Science",
  "BBA",
  "BS Psychology",
  "BS Economics",
  "BS English",
  "BS Physics",
  "BS Environmental Science",
  "BS Mathematics",
];
export const labels = {
  submitted: "Submitted",
  review: "In review",
  accepted: "Accepted",
  declined: "Declined",
};
export type Decision = keyof typeof labels;
export interface RecordData {
  name: string;
  programme: string;
  document: string;
  updatedAt: string | null;
}
export interface Draft extends RecordData {
  reference: string | null;
  chunks: number;
  total: number;
  status: Decision | "draft";
}
export interface Applicant extends RecordData {
  reference: string;
  status: Decision;
  notes?: string;
}
export interface Queue {
  applications: Applicant[];
}

export async function request<T>(path: string, data?: object): Promise<T> {
  const token =
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
      ?.content ?? "";
  const response = await fetch("/api/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-CSRF-TOKEN": token,
    },
    credentials: "same-origin",
    body: data ? JSON.stringify(data) : undefined,
    cache: "no-store",
  });
  if (response.status === 419)
    throw new Error("Your session has expired. Reload this page to continue.");
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      body?.message || "Unable to complete that action. Please try again.",
    );
  }
  return response.json();
}

export function readable(error: unknown) {
  return error instanceof Error && !(error instanceof TypeError)
    ? error.message
    : "Connection lost. Check your internet connection and try again.";
}

export function updated(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  });
}
