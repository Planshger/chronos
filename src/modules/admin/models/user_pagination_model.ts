import { UserModel } from '../../../shared';

export interface PaginationModel {
  meta: {
    total_items: number;
    total_pages: number;
    current_page: number;
    per_page: number;
    remaining_count: number;
  };
  items: UserModel[];
}

export const initialUsersProps: PaginationModel = {
  items: [],
  meta: { total_items: 0, total_pages: 0, current_page: 1, per_page: 5, remaining_count: 0 },
};
