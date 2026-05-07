const pageSize = 6;

export function getPagination(requestPage, totalItems) {
  const currentPage = Math.max(Number.parseInt(requestPage, 10) || 1, 1);
  const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);
  const page = Math.min(currentPage, totalPages);

  return {
    page,
    pageSize,
    totalItems,
    totalPages,
    offset: (page - 1) * pageSize,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages
  };
}
