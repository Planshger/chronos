import { Edit } from '@mui/icons-material';
import { TableCell, Checkbox, IconButton, useTheme } from '@mui/material';
import { UserModel } from '../../../../shared';
import { AdminTableRow } from './AdminTable.style';
import { memo } from 'react';

interface AdminTableRowsProps {
  items: UserModel[];
  selected: number[];
  onToggleSelect: (id: number) => void;
  openEditMenu: (user: UserModel) => void;
}

function AdminTableRows({ items, selected, onToggleSelect, openEditMenu }: AdminTableRowsProps) {
  const theme = useTheme();

  return (
    <>
      {items.map((row, index) => {
        const isItemSelected = selected.includes(row.id);
        const labelId = `enhanced-table-checkbox-${index}`;

        return (
          <AdminTableRow
            hover
            onClick={() => onToggleSelect(row.id)}
            role="checkbox"
            aria-checked={isItemSelected}
            tabIndex={-1}
            key={row.id}
            selected={isItemSelected}
          >
            <TableCell padding="checkbox">
              <Checkbox color="primary" checked={isItemSelected} slotProps={{ input: { 'aria-labelledby': labelId } }} />
            </TableCell>

            <TableCell component="th" id={labelId} scope="row" padding="none">
              {row.name}
            </TableCell>

            <TableCell align="center">{row.email}</TableCell>

            <TableCell align="center">{row.plan}</TableCell>

            <TableCell align="center">{row.status}</TableCell>

            <TableCell align="center">{row.role}</TableCell>

            <TableCell align="left" padding="none">
              <IconButton
                className="edit-button"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  openEditMenu(row);
                }}
              >
                <Edit fontSize="small" sx={{ color: theme.palette.text.primary }} />
              </IconButton>
            </TableCell>
          </AdminTableRow>
        );
      })}
    </>
  );
}

export default memo(AdminTableRows);
