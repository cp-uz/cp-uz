import type { PersonStanding } from '../../domain';

import { UiIcon } from 'shared/ui/UiIcon';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { PeakRating } from './PeakRating';
import { portraitStyle } from './portrait';
import { ParticipantHighlights } from './ParticipantHighlights';

type Props = {
  person: PersonStanding;
  shortcut: number;
  selected: boolean;
  saving: boolean;
  onOpen: () => void;
  onChoose: () => void;
};

export function VersusCard({ person, shortcut, selected, saving, onOpen, onChoose }: Props) {
  return (
    <Stack
      component="article"
      aria-label={person.name}
      sx={{
        minWidth: 0,
        '@supports (grid-template-rows: subgrid)': {
          display: 'grid',
          gridRow: 'span 3',
          gridTemplateRows: 'subgrid',
          gridTemplateColumns: 'minmax(0, 1fr)',
        },
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: selected ? 'primary.main' : 'divider',
        borderRadius: { xs: '15px', sm: '20px' },
        p: { xs: 1.25, sm: 2.25, md: 3 },
        boxShadow: selected
          ? '0 0 0 1px var(--palette-primary-main)'
          : '0 2px 7px rgba(24,53,86,.035)',
        '&:focus-within': { borderColor: 'primary.main' },
      }}
    >
      <ButtonBase
        onClick={onOpen}
        disabled={saving}
        aria-label={person.name + ' profilini ochish'}
        sx={{
          flexDirection: { xs: 'column', md: 'row' },
          gap: { xs: 1.5, md: 2.25 },
          justifyContent: 'flex-start',
          textAlign: { xs: 'center', md: 'left' },
          borderRadius: 1,
          '&:hover h2': { color: 'primary.main' },
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 5,
          },
        }}
      >
        <Avatar
          src={person.photoUrl}
          alt=""
          sx={(theme) => ({
            mt: { xs: 0.75, md: 0 },
            width: { xs: 60, sm: 74, md: 80 },
            height: { xs: 60, sm: 74, md: 80 },
            bgcolor: person.photoUrl ? '#f3f6fb' : 'action.hover',
            color: 'primary.main',
            fontWeight: 700,
            boxShadow: `0 0 0 3px ${theme.vars.palette.background.paper}, 0 0 0 4px ${theme.vars.palette.divider}`,
            '& img': { ...portraitStyle(person.photoUrl), mixBlendMode: 'multiply' },
          })}
        >
          {person.name
            .split(' ')
            .slice(0, 2)
            .map((part) => part[0])
            .join('')}
        </Avatar>
        <Stack sx={{ minWidth: 0, maxWidth: '100%', alignItems: { xs: 'center', md: 'start' } }}>
          <Typography
            component="h2"
            sx={{
              '@media(max-width: 360px)': {
                minHeight: '2.5em',
                display: 'flex',
                alignItems: 'center',
              },
              fontSize: { xs: 15, sm: 18, md: 21 },
              lineHeight: 1.25,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              overflowWrap: 'anywhere',
            }}
          >
            {person.name}
          </Typography>
          {person.cfHandle && (
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.5}
              sx={{ color: 'text.secondary', mt: 0.375, maxWidth: '100%' }}
            >
              <Typography component="span" noWrap sx={{ fontSize: { xs: 12, sm: 14 } }}>
                @{person.cfHandle}
              </Typography>
              <UiIcon icon="solar:arrow-right-up-linear" width={14} style={{ flexShrink: 0 }} />
            </Stack>
          )}
          {person.cfMaxRating != null && (
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="center"
              spacing={0.875}
              useFlexGap
              flexWrap="wrap"
              sx={{ mt: 0.75 }}
            >
              <Box
                component="img"
                src="/assets/platforms/codeforces.png"
                alt="Codeforces"
                width={16}
                height={16}
              />
              <Typography
                component="span"
                sx={{
                  display: { xs: 'none', sm: 'inline' },
                  fontSize: 12,
                  color: 'text.secondary',
                }}
              >
                CF max
              </Typography>
              <PeakRating
                platform="Codeforces"
                value={person.cfMaxRating}
                title={person.cfMaxTitle}
                date={person.cfDate}
              />
            </Stack>
          )}
        </Stack>
      </ButtonBase>
      <Box
        sx={{
          mt: { xs: 1.75, sm: 2.5 },
          pt: { xs: 1.5, sm: 2 },
          pb: { xs: 1.75, sm: 2.5 },
          flexGrow: 1,
          borderTop: 1,
          borderColor: 'divider',
          overflowWrap: 'anywhere',
          '@media(max-width: 480px)': {
            '& svg': { display: 'none' },
            '& .MuiTypography-root': { fontSize: 12 },
          },
        }}
      >
        <ParticipantHighlights highlight={person.highlight} stacked />
      </Box>
      <Button
        fullWidth
        variant="contained"
        color={selected ? 'success' : 'primary'}
        aria-label={person.name + 'ni tanlash'}
        aria-keyshortcuts={String(shortcut)}
        aria-pressed={selected}
        disabled={saving}
        onClick={onChoose}
        sx={{
          minHeight: { xs: 42, sm: 46 },
          px: { xs: 0.5, sm: 2 },
          gap: 1,
          boxShadow: 'none',
          fontSize: { xs: 14, sm: 15 },
        }}
      >
        {selected ? (
          <UiIcon icon="solar:check-circle-linear" width={18} />
        ) : (
          <Box
            component="kbd"
            sx={{
              display: { xs: 'none', md: 'inline' },
              font: 'inherit',
              fontSize: 12,
              py: 0.125,
              px: 0.75,
              border: '1px solid #ffffff70',
              borderRadius: '5px',
              bgcolor: '#ffffff14',
            }}
          >
            {shortcut}
          </Box>
        )}
        {selected ? 'Tanlangan' : 'Tanlash'}
      </Button>
    </Stack>
  );
}
