const stamp = () => new Date().toISOString();

export const logger = {
  info(message, meta = undefined) {
    console.log(`[${stamp()}] INFO ${message}`, meta ?? '');
  },
  warn(message, meta = undefined) {
    console.warn(`[${stamp()}] WARN ${message}`, meta ?? '');
  },
  error(message, error = undefined) {
    console.error(`[${stamp()}] ERROR ${message}`, error ?? '');
  },
};
