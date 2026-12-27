import type { VersusState } from '../../domain/versus';

import { useState } from 'react';
import { UiIcon } from 'shared/ui/UiIcon';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';

import { findPeople } from '../../domain';

type Props = VersusState & {
  onSelect: (index: number) => void;
  onClose: () => void;
};

const filters = ['Barchasi', 'Qolganlari', 'Tanlanganlar'] as const;

export function VersusList({ pairs, choices, onSelect, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>(filters[0]);
  const rows = pairs
    .map((pair, index) => ({ ...pair, index }))
    .filter(({ key, left, right, archived }) => {
      if (archived && !choices[key]) return false;
      if (filter === 'Qolganlari' && choices[key]) return false;
      if (filter === 'Tanlanganlar' && !choices[key]) return false;
      return !query.trim() || findPeople([left, right], query).length > 0;
    });

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="versus-list-title"
      slotProps={{ paper: { sx: { m: { xs: 1.25, sm: 3 }, width: '100%' } } }}
    >
      <DialogTitle id="versus-list-title">Juftliklar</DialogTitle>
      <IconButton
        aria-label="Juftliklarni yopish"
        onClick={onClose}
        sx={{ position: 'absolute', right: 12, top: 12 }}
      >
        <UiIcon icon="solar:close-circle-linear" />
      </IconButton>
      <Stack
        spacing={1}
        sx={{ px: { xs: 1.5, sm: 3 }, pb: 1.5, borderBottom: 1, borderColor: 'divider' }}
      >
        <TextField
          size="small"
          type="search"
          placeholder="Ism yoki taxallus"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          slotProps={{ htmlInput: { 'aria-label': 'Juftliklarni qidirish' } }}
        />
        <Stack direction="row" spacing={0.5}>
          {filters.map((name) => (
            <Button
              key={name}
              size="small"
              aria-pressed={filter === name}
              color={filter === name ? 'primary' : 'inherit'}
              onClick={() => setFilter(name)}
              sx={{
                bgcolor: filter === name ? 'action.selected' : undefined,
                minWidth: 0,
                px: 1,
                fontSize: { xs: 12, sm: 13 },
              }}
            >
              {name}
            </Button>
          ))}
        </Stack>
      </Stack>
      <DialogContent sx={{ px: { xs: 1, sm: 2 }, py: 1, minHeight: '38vh' }}>
        {rows.map(({ key, left, right, index, number }) => (
          <ButtonBase
            key={key}
            onClick={() => onSelect(index)}
            sx={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: '30px minmax(0,1fr) auto',
              gap: 1,
              textAlign: 'left',
              py: 1.25,
              px: 1,
              borderRadius: 1,
              '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover' },
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {number}
            </Typography>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 0, sm: 1 }}
              sx={{ overflowWrap: 'anywhere' }}
            >
              {[left, right].map((person) => (
                <Box
                  key={person.slug}
                  component="span"
                  sx={{
                    fontSize: 14,
                    color: choices[key] === person.slug ? 'success.main' : 'text.primary',
                    fontWeight: choices[key] === person.slug ? 700 : 500,
                    '&:not(:first-of-type)::before': {
                      content: '"·"',
                      display: { xs: 'none', sm: 'inline' },
                      mr: 1,
                      color: 'text.disabled',
                    },
                  }}
                >
                  {person.name}
                  {choices[key] === person.slug && (
                    <Box
                      component="span"
                      sx={{
                        position: 'absolute',
                        width: '1px',
                        height: '1px',
                        overflow: 'hidden',
                        clipPath: 'inset(50%)',
                      }}
                    >
                      {' '}
                      tanlangan
                    </Box>
                  )}
                </Box>
              ))}
            </Stack>
            {choices[key] ? (
              <Box
                component="span"
                sx={{ display: 'flex', color: 'success.main' }}
                aria-label="Tanlangan"
              >
                <UiIcon icon="solar:check-circle-linear" width={18} />
              </Box>
            ) : (
              <UiIcon icon="solar:alt-arrow-right-linear" width={16} />
            )}
          </ButtonBase>
        ))}
        {rows.length === 0 && (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            Juftlik topilmadi.
          </Typography>
        )}
      </DialogContent>
    </Dialog>
  );
}
