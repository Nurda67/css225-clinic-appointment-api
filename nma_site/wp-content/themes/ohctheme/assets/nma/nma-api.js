const clinicOffset = 5 * 60 * 60 * 1000;
const millisecondsPerDay = 24 * 60 * 60 * 1000;

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function api(path, { method = "GET", body, binary = false, signal } = {}) {
  const headers = new Headers({ Accept: binary ? "application/pdf" : "application/json" });
  if (body !== undefined) headers.set("Content-Type", "application/json");

  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      signal,
      credentials: "same-origin",
      cache: "no-store",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(0, "connection_failed", "The clinic service is unavailable. Please try again.");
  }

  if (response.status === 204) return null;
  if (response.ok && binary) return response.blob();
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== "/auth/session") {
      document.dispatchEvent(new Event("nma:sign-in-required"));
    }
    const error = data?.error;
    throw new ApiError(
      response.status,
      error?.code || "request_failed",
      error?.message || "The clinic could not complete this request.",
      error?.details,
    );
  }
  if (data === null) {
    throw new ApiError(response.status, "invalid_response", "The clinic service returned an unexpected response.");
  }
  return data;
}

export function clinicDate(offsetDays = 0) {
  return new Date(Date.now() + clinicOffset + offsetDays * millisecondsPerDay).toISOString().slice(0, 10);
}

export function visitTime(iso) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(document.documentElement.lang || "en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date.getTime() + clinicOffset);
}
