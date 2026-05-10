type LogContext = Record<string, unknown>;

function redact(context: LogContext = {}): LogContext {
  return Object.fromEntries(
    Object.entries(context).map(([key, value]) => {
      const lower = key.toLowerCase();
      if (lower.includes("secret") || lower.includes("key") || lower.includes("token")) {
        return [key, "[redacted]"];
      }
      return [key, value];
    })
  );
}

export const logger = {
  info(message: string, context?: LogContext) {
    console.info(JSON.stringify({ level: "info", message, context: redact(context) }));
  },
  warn(message: string, context?: LogContext) {
    console.warn(JSON.stringify({ level: "warn", message, context: redact(context) }));
  },
  error(message: string, context?: LogContext) {
    console.error(JSON.stringify({ level: "error", message, context: redact(context) }));
  }
};
