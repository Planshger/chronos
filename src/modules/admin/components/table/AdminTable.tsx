import { useTheme } from '@mui/material';
import { initialUser, Loader, UserModel } from '../../../../shared';
import TableContainer from '@mui/material/TableContainer';
import AdminTablePagination from './AdminTablePagination';
import AdminTableEditMenu from './menu/AdminTableEditMenu';
import AdminTableToolbar from './AdminTableToolbar';
import TableBody from '@mui/material/TableBody';
import AdminTableHead from './AdminTableHead';
import Table from '@mui/material/Table';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import AdminTableFilterMenu from './menu/AdminTableFilterMenu';
import AdminTableSearchRow from './AdminTableSearchRow';
import { useUserSearch } from '../../hooks/useUserSearch';
import { useUsersData } from '../../hooks/useUsersData';
import { useUserSelection } from '../../hooks/useUserSelection';
import { useMenu } from '../../hooks/useMenu';
import { useUserMutations } from '../../hooks/useUserMutations';
import AdminTableRows from './AdminTableRows';

export default function AdminTable() {
  const theme = useTheme();
  const users = useUsersData();
  const selection = useUserSelection(users.data.items);
  const search = useUserSearch(users.fetchFiltered);
  const mutations = useUserMutations(users.reload, selection.clear);
  const filterMenu = useMenu();
  const editMenu = useMenu<UserModel>();
  const editUser = editMenu.state.payload ?? initialUser;

  return (
    <Box sx={{ width: '100%', p: { xs: 1.5, lg: 10 } }}>
      <AdminTableSearchRow search={search} users={users.data.items} />

      <Paper sx={{ width: '100%', mb: 2, borderRadius: '20px' }}>
        <AdminTableToolbar
          numSelected={selection.selected.length}
          openFilterMenu={filterMenu.open}
          deleteUserData={() => mutations.deleteUsers(selection.selected)}
        />

        <TableContainer sx={{ bgcolor: theme.palette.background.default, maxWidth: '100%', overflowX: 'auto' }}>
          <Table sx={{ minWidth: 750 }} aria-labelledby="tableTitle">
            <AdminTableHead
              numSelected={selection.selected.length}
              onSelectAllClick={selection.toggleAll}
              rowCount={users.data.items.length}
              onSort={users.fetchSorted}
            />

            <TableBody>
              <AdminTableRows
                items={users.data.items}
                onToggleSelect={selection.toggle}
                selected={selection.selected}
                openEditMenu={editMenu.open}
              />
            </TableBody>
          </Table>
        </TableContainer>

        <AdminTablePagination loadDataWithPagination={users.fetchPaginated} meta={users.data} />

        <AdminTableFilterMenu
          onClose={filterMenu.close}
          open={filterMenu.state.open}
          onFiltersChange={users.fetchFiltered}
          currentPage={users.data.meta.current_page}
          perPage={users.data.meta.per_page}
          searchProp={search.searchInput.value}
        />

        <AdminTableEditMenu
          key={editUser.id}
          onClose={editMenu.close}
          open={editMenu.state.open}
          user={editUser}
          onClick={mutations.updateUser}
        />

        {users.loading && <Loader size={80} />}
      </Paper>
    </Box>
  );
}
