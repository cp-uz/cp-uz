import type { IndependentContest } from '../../domain/independent-contests';

import { appRoutes } from 'shared/config';
import { UiIcon } from 'shared/ui/UiIcon';
import { Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { StandingPlace } from './StandingPlace';
import { independentStanding } from '../../domain/independent-contests';

function ParticipantLink({ name, slug }: { name: string; slug?: string }) {
  if (!slug) return <>{name}</>;
  return (
    <Link
      component={RouterLink}
      underline="hover"
      color="inherit"
      sx={{ '&:hover, &:focus-visible': { color: 'primary.main' } }}
      to={`${appRoutes.people}?person=${slug}`}
    >
      {name}
    </Link>
  );
}

function Prize({ value }: { value: string }) {
  return (
    <Typography
      component="span"
      variant="body2"
      sx={(theme) => ({
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: 0.75,
        fontWeight: 650,
        color: 'success.dark',
        ...theme.applyStyles('dark', { color: 'success.light' }),
      })}
    >
      <UiIcon icon="solar:gift-bold" width={16} style={{ alignSelf: 'center', flexShrink: 0 }} />
      {value}
    </Typography>
  );
}

function Division({ contest, division }: { contest: IndependentContest; division?: string }) {
  const rows = contest.results
    .filter((result) => result.division === division)
    .map((result) => ({ ...result, ...independentStanding(result) }));
  const hasSolved = rows.some((row) => row.solved);
  const hasPenalty = rows.some((row) => row.penalty);
  const hasPrize = rows.some((row) => row.prize);
  const placeWidth = rows.some((row) => (row.place?.length ?? 0) > 4)
    ? { xs: 80, sm: 96 }
    : { xs: 48, sm: 64 };
  // The calendar can leave less room for the table on a tablet than on a phone in landscape.
  const wide = '@container (min-width: 600px)';
  const metric = {
    display: 'none',
    [wide]: { display: 'table-cell' },
    textAlign: 'right',
  } as const;

  return (
    <Box component="section" sx={{ containerType: 'inline-size', minWidth: 0 }}>
      {division && (
        <Typography component="h3" variant="subtitle1" sx={{ mb: 1.25 }}>
          {division}
        </Typography>
      )}
      <Box
        component="table"
        aria-label={division ?? contest.name}
        sx={{
          width: 1,
          borderCollapse: 'separate',
          borderSpacing: 0,
          tableLayout: 'fixed',
          border: 1,
          borderColor: 'divider',
          borderRadius: '14px',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          textAlign: 'left',
          fontVariantNumeric: 'tabular-nums',
          '& th, & td': { px: { xs: 0.75, sm: 1.25 }, overflowWrap: 'anywhere' },
          '& th': {
            bgcolor: 'background.neutral',
            color: 'text.secondary',
            fontSize: 13,
            fontWeight: 600,
            py: 1.25,
          },
          '& td': { py: { xs: 1.5, sm: 1.75 }, borderTop: 1, borderColor: 'divider', fontSize: 15 },
          '& th:last-of-type, & td:last-of-type': { pr: { sm: 2.5 } },
          '& tbody tr:hover': { bgcolor: 'action.hover' },
        }}
      >
        <thead>
          <tr>
            <Box
              component="th"
              scope="col"
              sx={{ width: placeWidth, whiteSpace: 'nowrap', textAlign: 'center' }}
            >
              O‘rin
            </Box>
            <Box component="th" scope="col" sx={{ textAlign: 'left' }}>
              {contest.team ? 'Jamoa' : 'Ishtirokchi'}
            </Box>
            {hasSolved && (
              <Box component="th" scope="col" sx={{ ...metric, width: 80 }}>
                Yechildi
              </Box>
            )}
            {hasPenalty && (
              <Box
                component="th"
                scope="col"
                title="Jarima vaqti (daqiqa)"
                sx={{ ...metric, width: 82 }}
              >
                Jarima
              </Box>
            )}
            {hasPrize && (
              <Box component="th" scope="col" sx={{ ...metric, width: hasSolved ? 150 : '36%' }}>
                Sovrin
              </Box>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <Box component="td" sx={{ textAlign: 'center' }}>
                {row.place ? (
                  <StandingPlace rank={row.place} />
                ) : (
                  <UiIcon
                    icon="solar:star-bold-duotone"
                    width={18}
                    color="var(--palette-warning-dark)"
                  />
                )}
              </Box>
              <Box component="td" sx={{ pr: { xs: 1.5 } }}>
                <Typography component="div" variant="subtitle2" sx={{ fontSize: 15 }}>
                  <ParticipantLink
                    name={row.name}
                    slug={contest.team ? undefined : row.people?.[0]}
                  />
                </Typography>
                {row.members && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {row.members.map((name, index) => (
                      <span key={name}>
                        {index > 0 && ' · '}
                        <ParticipantLink name={name} slug={row.people?.[index]} />
                      </span>
                    ))}
                  </Typography>
                )}
                {row.nomination && (
                  <Stack direction="row" alignItems="center" spacing={0.625} sx={{ mt: 0.25 }}>
                    <UiIcon
                      icon="solar:medal-ribbon-star-linear"
                      color="var(--palette-warning-dark)"
                      width={16}
                      style={{ flexShrink: 0 }}
                    />
                    <Typography
                      component="span"
                      color="text.secondary"
                      variant="body2"
                      sx={{ fontSize: 13 }}
                    >
                      {row.nomination}
                    </Typography>
                  </Stack>
                )}
                {(row.overall || row.notes) && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {[row.overall, row.notes].filter(Boolean).join(' · ')}
                  </Typography>
                )}
                {(row.solved || row.penalty || row.prize) && (
                  <Stack
                    direction="row"
                    useFlexGap
                    flexWrap="wrap"
                    alignItems="center"
                    sx={{ [wide]: { display: 'none' }, gap: '4px 12px', mt: 0.5 }}
                  >
                    {(row.solved || row.penalty) && (
                      <Typography color="text.secondary" variant="body2" sx={{ fontSize: 13 }}>
                        {[row.solved, row.penalty].filter(Boolean).join(' · ')}
                      </Typography>
                    )}
                    {row.prize && <Prize value={row.prize} />}
                  </Stack>
                )}
              </Box>
              {hasSolved && (
                <Box component="td" sx={{ ...metric, fontWeight: 650 }}>
                  {row.solved?.split(' ')[0] ?? '—'}
                </Box>
              )}
              {hasPenalty && (
                <Box component="td" sx={{ ...metric, color: 'text.secondary' }}>
                  {row.penalty?.split(' ')[0] ?? '—'}
                </Box>
              )}
              {hasPrize && (
                <Box component="td" sx={metric}>
                  {row.prize && <Prize value={row.prize} />}
                </Box>
              )}
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
}

export function IndependentStandings({ contest }: { contest: IndependentContest }) {
  const divisions = [...new Set(contest.results.map((row) => row.division))];
  return (
    <Stack spacing={3}>
      {divisions.map((division) => (
        <Division key={division ?? 'all'} contest={contest} division={division} />
      ))}
    </Stack>
  );
}
