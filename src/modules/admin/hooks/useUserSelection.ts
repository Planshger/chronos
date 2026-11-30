import { useCallback, useState } from 'react';
import { UserModel } from '../../../shared';

export function useUserSelection(items: UserModel[]) {
  const [selected, setSelected] = useState<number[]>([]);

  const toggle = useCallback((id: number) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const toggleAll = useCallback(
    (checked: boolean) => {
      setSelected(checked ? items.map((i) => i.id) : []);
    },
    [items],
  );

  const clear = useCallback(() => setSelected([]), []);

  return { selected, toggle, toggleAll, clear };
}
