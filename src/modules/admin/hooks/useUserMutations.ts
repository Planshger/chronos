import { useCallback } from 'react';
import { updateUserData, UserModel } from '../../../shared';
import { deleteUserData } from '../datasources/admin_data_source';

export function useUserMutations(reload: () => void, clearSelection: () => void) {
  const deleteUsers = useCallback(
    async (ids: number[]) => {
      await deleteUserData(ids);
      clearSelection();
      await reload();
    },
    [reload, clearSelection],
  );

  const updateUser = useCallback(
    async (user: UserModel) => {
      await updateUserData(user);
      reload();
    },
    [reload],
  );

  return { deleteUsers, updateUser };
}
