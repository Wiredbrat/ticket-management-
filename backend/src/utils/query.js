export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function toDateEnd(dateString) {
  if (!dateString) return undefined;
  const date = new Date(`${dateString}T23:59:59.999Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function toDateStart(dateString) {
  if (!dateString) return undefined;
  const date = new Date(`${dateString}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function paginationMeta({ page, limit, total }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    pages,
    hasNext: page < pages,
    hasPrev: page > 1,
  };
}
