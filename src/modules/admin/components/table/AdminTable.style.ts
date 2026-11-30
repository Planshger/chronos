import { Box, Stack, TableRow, TextField } from '@mui/material';
import { Toolbar } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';

export const SearchRow = styled(Box)(({ theme }) => ({
  paddingBottom: theme.spacing(2),
  display: 'flex',
  justifyContent: 'center',
  minWidth: 0,
}));

export const SearchFields = styled(Stack)(({ theme }) => ({
  alignItems: 'stretch',
  width: '100%',
  maxWidth: 960,
  minWidth: 0,
  [theme.breakpoints.up('sm')]: {
    alignItems: 'center',
  },
}));

export const AdminTableRow = styled(TableRow)({
  cursor: 'pointer',
  '& .edit-button': { opacity: 0, transition: 'opacity 0.15s ease' },
  '&:hover .edit-button': { opacity: 1 },
});

export const EmailTextField = styled(TextField)(({ theme }) => ({
  width: '100%',
  flex: 1,
  [theme.breakpoints.up('sm')]: {
    width: 160,
    flex: 'none',
  },
  '& .MuiInputBase-nameSearchInput.Mui-disabled': {
    WebkitTextFillColor: theme.palette.text.secondary,
  },
}));
interface ToolbarStyleProps {
  hasSelection: boolean;
}

export const TableToolbarRoot = styled(Toolbar, {
  shouldForwardProp: (prop) => prop !== 'hasSelection',
})<ToolbarStyleProps>(({ theme, hasSelection }) => ({
  paddingRight: theme.spacing(1),
  backgroundColor: hasSelection
    ? alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity)
    : theme.palette.background.default,
  borderTopLeftRadius: '20px',
  borderTopRightRadius: '20px',
  [theme.breakpoints.up('sm')]: {
    paddingLeft: theme.spacing(2),
  },
}));
