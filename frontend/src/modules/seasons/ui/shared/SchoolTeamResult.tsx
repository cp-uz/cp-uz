import type { SeasonResult } from '../../domain';

import { Fragment } from 'react';
import { UiIcon } from 'shared/ui/UiIcon';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { TeamProblems } from './TeamProblems';
import { StandingPlace } from './StandingPlace';
import { SeasonAwardIcon } from './SeasonAwardIcon';
import { isMedal, seasonAwardPresentation } from '../../domain';

export function SchoolTeamResult({
  result,
  onParticipant,
}: {
  result: SeasonResult;
  onParticipant: (slug: string) => void;
}) {
  const award = seasonAwardPresentation(result.award);
  const stats = [
    result.score != null && `${result.score} ta masala`,
    result.penaltySeconds != null && `${Math.round(result.penaltySeconds / 60)} daq.`,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Stack spacing={0.75} sx={{ py: 1.75, overflowWrap: 'anywhere' }}>
      <Stack direction="row" alignItems="baseline" spacing={1}>
        <Typography variant="subtitle2" sx={{ flex: 1 }}>
          {result.teamName}
        </Typography>
        {result.rank && <StandingPlace rank={result.rank} labeled />}
        {result.sourceUrl && (
          <Link
            href={result.sourceUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`${result.teamName} natijasi manbasi`}
            sx={{ display: 'inline-flex', alignSelf: 'flex-start', mt: '2px' }}
          >
            <UiIcon icon="solar:arrow-right-up-linear" width={16} />
          </Link>
        )}
      </Stack>
      {!!result.teamMembers?.length && (
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
          {result.teamMembers.map((name, index) => {
            const slug = result.memberSlugs?.[index];
            return (
              <Fragment key={`${index}-${name}`}>
                {index > 0 && ', '}
                {slug ? (
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={() => onParticipant(slug)}
                    sx={{ fontSize: 'inherit', verticalAlign: 'baseline', textAlign: 'left' }}
                  >
                    {name}
                  </Link>
                ) : (
                  name
                )}
              </Fragment>
            );
          })}
        </Typography>
      )}
      {award && (
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <SeasonAwardIcon award={result.award} size={18} />
          <Typography variant="body2" fontWeight={600}>
            {isMedal(result.award) && 'Umumiy hisob · '}
            {award.label}
          </Typography>
        </Stack>
      )}
      {result.category && <Typography variant="body2">{result.category}</Typography>}
      {result.problemResults?.length ? (
        <Box component="details">
          <Typography
            component="summary"
            variant="body2"
            sx={{
              display: 'list-item',
              cursor: 'pointer',
              color: 'text.secondary',
              '&:hover': { color: 'primary.main' },
            }}
          >
            {stats || 'Masalalar'}
          </Typography>
          <Box sx={{ mt: 1 }}>
            <TeamProblems marks={result.problemResults} />
          </Box>
        </Box>
      ) : (
        stats && (
          <Typography variant="body2" color="text.secondary">
            {stats}
          </Typography>
        )
      )}
    </Stack>
  );
}
