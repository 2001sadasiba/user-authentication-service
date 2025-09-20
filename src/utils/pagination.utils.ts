import { PaginationParams, PaginationResult } from "../interfaces";

export function getPagination(params: PaginationParams): Omit<PaginationResult, 'totalPages' | 'hasPrevPage' | 'hasNextPage' | 'totalCount'> {
  const page = Number(params.page) || 1;
  const limit = Math.min(Math.max(Number(params.limit) || 10, 1), 100);
  const currentPage = Math.max(page, 1);
  const skip = (currentPage - 1) * limit;

  return {
    skip,
    limit,
    currentPage,
  };
}

export function buildPaginationMeta(
  pagination: ReturnType<typeof getPagination>,
  totalCount: number
): Pick<PaginationResult, 'totalPages' | 'hasPrevPage' | 'hasNextPage' | 'totalCount'> {
  const totalPages = Math.ceil(totalCount / pagination.limit);
  const hasPrevPage = pagination.currentPage > 1;
  const hasNextPage = pagination.currentPage < totalPages;

  return {
    totalCount,
    totalPages,
    hasPrevPage,
    hasNextPage,
  };
}