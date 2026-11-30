import { ChangeEvent, useCallback, useState } from 'react';
import { AdminTableField } from '../models/sort_model';
import { FilterValuesProps } from '../components/table/menu/AdminTableFilterMenu';
import { useDebounced } from './useDebounced';

interface props {
  fetchFiltered: (filters: { id: AdminTableField; value: string }[]) => void;
}

export function useUserSearch(fetchFiltered: props['fetchFiltered']) {
  const [searchInput, setSearchInput] = useState<FilterValuesProps>({
    id: AdminTableField.Name,
    value: '',
  });
  const [emailMode, setEmailMode] = useState(false);
  const [domain, setDomain] = useState('@gmail.com');

  const performSearch = useCallback(
    (value: string, searchByEmail: boolean, emailDomain = domain) => {
      const filterValue = searchByEmail && value && !value.includes('@') ? `${value}${emailDomain}` : value;
      const id = searchByEmail ? AdminTableField.Email : AdminTableField.Name;
      fetchFiltered([{ id: id, value: filterValue }]);
    },
    [domain, fetchFiltered],
  );

  const handleInput = useCallback(
    (value: string, id: AdminTableField) => {
      setSearchInput({ id, value });
      performSearch(value, id === AdminTableField.Email);
    },
    [performSearch],
  );

  const toggleEmailMode = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const next = e.target.checked;
      setEmailMode(next);
      performSearch(searchInput.value, next);
    },
    [searchInput.value, performSearch],
  );

  const updateDomain = useDebounced((value: string) => {
    setDomain(value);
    performSearch(searchInput.value, true, value);
  }, 800);

  return { searchInput, emailMode, domain, handleInput, toggleEmailMode, updateDomain };
}
