import { useCallback, useEffect, useState } from 'react';
import { initialUsersProps, PaginationModel } from '../models/user_pagination_model';
import { getFilterData, getSortBy, getUsersWithPagination } from '../datasources/admin_data_source';
import { AdminTableField, SortField, SortOrder } from '../models/sort_model';
import { useLoading } from '../../../shared';

export function useUsersData() {
  const [data, setData] = useState<PaginationModel>(initialUsersProps);
  const [loading, setLoading] = useState(false);
  const { withLoading } = useLoading();
  const { current_page: page, per_page: limit } = data.meta;

  const fetchPaginated = useCallback(
    (page: number, limit: number) => withLoading(() => getUsersWithPagination(page, limit).then(setData), setLoading),
    [withLoading],
  );

  const fetchSorted = useCallback(
    (sortName: SortField, order?: SortOrder) => {
      withLoading(() => getSortBy(sortName, page, limit, order).then(setData), setLoading);
    },
    [page, limit, withLoading],
  );

  const fetchFiltered = useCallback(
    (filters: { id: AdminTableField; value: string }[]) => {
      withLoading(() => getFilterData(page, limit, filters).then(setData), setLoading);
    },
    [page, limit, withLoading],
  );

  const reload = useCallback(() => {
    fetchPaginated(page, limit);
  }, [fetchPaginated, page, limit]);

  useEffect(() => {
    fetchPaginated(initialUsersProps.meta.current_page, initialUsersProps.meta.per_page);
  }, [fetchPaginated]);

  return { data, setData, loading, fetchPaginated, fetchSorted, fetchFiltered, reload };
}
