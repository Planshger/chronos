import { Stack, Switch } from '@mui/material';
import { useUserSearch } from '../../hooks/useUserSearch';
import AutocompleteList from '../AutocompleteList';
import { EmailTextField, SearchFields, SearchRow } from './AdminTable.style';
import { AdminTableField } from '../../models/sort_model';
import { UserModel } from '../../../../shared';
import { memo } from 'react';

interface AdminTableSearchRowProps {
  search: ReturnType<typeof useUserSearch>;
  users: UserModel[];
}

function AdminTableSearchRow({ search, users }: AdminTableSearchRowProps) {
  const { searchInput, emailMode, domain, handleInput, toggleEmailMode, updateDomain } = search;
  return (
    <SearchRow>
      <SearchFields direction={{ xs: 'column', sm: 'row' }} spacing={1}>
        <AutocompleteList
          key={emailMode ? AdminTableField.Email : AdminTableField.Name}
          id={emailMode ? AdminTableField.Email : AdminTableField.Name}
          label="Поиск"
          disableClearable={false}
          options={users.map((i) => i.name)}
          onChange={handleInput}
          value={searchInput.value}
        />

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexShrink: 0 }}>
          <EmailTextField
            value={domain}
            onChange={(e) => updateDomain(e.target.value)}
            disabled={!emailMode}
            size="small"
            variant="standard"
          />

          <Switch checked={emailMode} onChange={toggleEmailMode} size="small" />
        </Stack>
      </SearchFields>
    </SearchRow>
  );
}

export default memo(AdminTableSearchRow);
