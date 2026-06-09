// Lightweight development-only logger. No Firebase writes.
// Future production logging (Sentry, Datadog, Cloud Logging) will be wired here.

export type LogSeverity = "INFO" | "WARNING" | "ERROR" | "CRITICAL";

export interface LogPayload {
  message: string;
  error?: any;
  stack?: string;
  userId?: string;
  username?: string;
  route?: string;
  roomId?: string;
  matchId?: number | string;
  [key: string]: any;
}

const prefix = (severity: LogSeverity) => `[SpotR:${severity}]`;

export const logger = {
  info: (payload: LogPayload) => {
    if (process.env.NODE_ENV === "development") {
      console.log(prefix("INFO"), payload.message, payload);
    }
  },

  warn: (payload: LogPayload) => {
    console.warn(prefix("WARNING"), payload.message, payload);
  },

  error: (payload: LogPayload) => {
    console.error(prefix("ERROR"), payload.message, payload);
  },

  critical: (payload: LogPayload): string | undefined => {
    const referenceId = "ERR-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    console.error(prefix("CRITICAL"), payload.message, { referenceId, ...payload });
    return referenceId;
  },
};
