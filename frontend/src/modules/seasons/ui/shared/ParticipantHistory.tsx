import type { SeasonParticipant } from '../../domain';

import { useState } from 'react';
import { appRoutes } from 'shared/config';
import { UiIcon } from 'shared/ui/UiIcon';
import { Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { StandingPlace } from './StandingPlace';
import { SeasonAwardIcon } from './SeasonAwardIcon';
import {
  guestEntries,
  contestSeason,
  independentResults,
  independentSummary,
} from '../../domain/independent-contests';
import {
  isMedal,
  formatSeasonLabel,
  otherAchievements,
  groupSeasonResults,
  seasonAwardPresentation,
} from '../../domain';

type IndependentSummary = ReturnType<typeof independentSummary>;

function IndependentDetails({ summary }: { summary: IndependentSummary }) {
  const { team, nomination, context, solved, penalty, prize } = summary;
  const inline = { display: 'inline-flex', alignItems: 'center', gap: 0.5 };
  if (!(team || nomination || context || solved || penalty || prize)) return null;
  return (
    <Stack
      spacing={0.5}
      sx={{
        mt: 0.5,
        color: 'text.secondary',
        fontSize: 13,
        lineHeight: 1.5,
        overflowWrap: 'anywhere',
        '& svg': { flexShrink: 0 },
      }}
    >
      {(team || nomination || context) && (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px 12px' }}>
          {team && (
            <Box component="span" sx={inline}>
              <UiIcon icon="solar:users-group-rounded-linear" width={16} />
              {team}
            </Box>
          )}
          {nomination && (
            <Box
              component="span"
              title="Maxsus nominatsiya"
              sx={{ ...inline, color: 'text.primary', fontWeight: 550 }}
            >
              <UiIcon
                icon="solar:medal-ribbon-star-linear"
                width={17}
                color="var(--palette-warning-dark)"
              />
              {nomination}
            </Box>
          )}
          {context && <span>{context}</span>}
        </Box>
      )}
      {(solved || penalty || prize) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: { xs: '4px 10px', sm: '4px 16px' },
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {solved && (
            <Box component="span" sx={{ ...inline, whiteSpace: 'nowrap' }}>
              <UiIcon icon="solar:check-circle-linear" width={15} />
              {solved}
            </Box>
          )}
          {penalty && (
            <Box component="span" title="Jarima vaqti" sx={{ ...inline, whiteSpace: 'nowrap' }}>
              <UiIcon icon="solar:clock-circle-linear" width={15} />
              {penalty}
            </Box>
          )}
          {prize && (
            <Box
              component="span"
              sx={(theme) => ({
                ...inline,
                fontWeight: 650,
                color: 'success.dark',
                ...theme.applyStyles('dark', { color: 'success.light' }),
              })}
            >
              <UiIcon icon="solar:gift-bold" width={15} />
              {prize}
            </Box>
          )}
        </Box>
      )}
    </Stack>
  );
}

function ResultLink({
  title,
  to,
  rank,
  rankNote,
  detail,
  summary,
  award,
  overallMedal,
  external,
  onClose,
}: {
  title: string;
  to: string;
  rank?: string;
  rankNote?: string;
  detail?: string;
  summary?: IndependentSummary;
  award?: string;
  overallMedal?: boolean;
  external?: boolean;
  onClose?: () => void;
}) {
  const medal = seasonAwardPresentation(award);
  return (
    <Box
      component={RouterLink}
      to={to}
      onClick={onClose}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr) auto auto',
        gap: { xs: 0.75, sm: 1.5 },
        alignItems: 'center',
        px: { xs: 1.5, sm: 2 },
        py: 1.375,
        color: 'text.primary',
        textDecoration: 'none',
        '& + &': { borderTop: 1, borderColor: 'divider' },
        '&:hover, &:focus-visible': { bgcolor: 'action.hover', color: 'primary.main' },
        '&:focus-visible': { outline: '2px solid', outlineOffset: -2 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: { xs: 14, sm: 15 },
            lineHeight: 1.45,
            overflowWrap: 'anywhere',
          }}
        >
          {title}
        </Typography>
        {summary && <IndependentDetails summary={summary} />}
        {(detail || medal) && (
          <Stack
            direction="row"
            alignItems="center"
            useFlexGap
            flexWrap="wrap"
            sx={{
              columnGap: 1.25,
              rowGap: 0.25,
              mt: 0.375,
              fontSize: 13,
              textWrap: 'pretty',
              color: 'text.secondary',
              lineHeight: 1.5,
            }}
          >
            {detail && <span>{detail}</span>}
            {medal && (
              <Box
                component="span"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.375,
                  fontWeight: 550,
                  color: 'text.primary',
                }}
              >
                <Box component="span" aria-hidden sx={{ display: 'inline-flex' }}>
                  <SeasonAwardIcon award={award} size={18} focusable={false} />
                </Box>
                {overallMedal && 'Umumiy hisob · '}
                {medal.label}
              </Box>
            )}
          </Stack>
        )}
      </Box>
      {rank ? (
        <Stack component="span" title={rankNote} alignItems="flex-end">
          <StandingPlace rank={rank} labeled />
          {summary?.overallOnly && (
            <Typography component="span" variant="caption" color="text.secondary">
              Umumiy
            </Typography>
          )}
        </Stack>
      ) : (
        <span />
      )}
      <UiIcon
        icon={external ? 'solar:arrow-right-up-linear' : 'solar:alt-arrow-right-linear'}
        width={15}
        style={{ opacity: 0.65 }}
      />
    </Box>
  );
}

function ResultGroup({
  label,
  category,
  team,
  children,
}: {
  label: string;
  category?: string;
  team?: string;
  children: React.ReactNode;
}) {
  return (
    <Box
      component="section"
      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
    >
      <Box sx={{ bgcolor: 'background.neutral', px: { xs: 1.5, sm: 2 }, py: 1.25 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Typography component="h3" variant="subtitle2" sx={{ fontWeight: 700 }}>
            {label}
          </Typography>
          {category && (
            <Typography
              component="span"
              sx={{ fontSize: 12, fontWeight: 650, color: 'primary.main' }}
            >
              {category}
            </Typography>
          )}
        </Stack>
        {team && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ mt: 0.5, color: 'text.secondary' }}
          >
            <UiIcon icon="solar:users-group-rounded-linear" width={17} />
            <Typography sx={{ fontSize: 13, overflowWrap: 'anywhere' }}>{team}</Typography>
          </Stack>
        )}
      </Box>
      {children}
    </Box>
  );
}

type HistoryProps = {
  participant: SeasonParticipant;
  seasonSlug?: string;
  onClose: () => void;
};

export function ParticipantHistory({ participant, seasonSlug, onClose }: HistoryProps) {
  const [filter, setFilter] = useState('all');
  // Season views own a local dialog. On /people the result link itself leaves the
  // profile URL, so dismissing it as well would cause a second history navigation.
  const closeOnNavigate = seasonSlug ? onClose : undefined;
  const independent = independentResults(participant.slug);
  const other = otherAchievements.filter((entry) => entry.slug === participant.slug);
  const guests = guestEntries.filter((entry) => entry.slug === participant.slug);
  const school = participant.results.filter((row) => row.audience === 'school').length;
  const university = participant.results.length - school + guests.length;
  const filters = [
    { key: 'all', label: 'Barchasi', count: 0 },
    { key: 'school', label: 'Maktab', count: school },
    { key: 'university', label: 'ICPC', count: university },
    { key: 'independent', label: 'Norasmiy', count: independent.length },
    { key: 'other', label: 'Boshqa', count: other.length },
  ].filter((item) => item.key === 'all' || item.count > 0);
  if (filters.length === 1) {
    return participant.standing ? (
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Hozircha arxivda musobaqa natijalari bog‘lanmagan.
      </Typography>
    ) : null;
  }
  const visible = (key: string) => filter === 'all' || filter === key;
  const groups = groupSeasonResults(
    participant.results.filter((row) => visible(row.audience)),
    seasonSlug
  );
  return (
    <Box sx={{ mt: 2.5 }}>
      {filters.length > 2 && (
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 1,
            bgcolor: 'background.paper',
            pt: 0.75,
            pb: 1.5,
          }}
        >
          <Stack
            direction="row"
            role="group"
            aria-label="Natijalarni saralash"
            sx={{ bgcolor: 'background.neutral', p: 0.5, borderRadius: '12px', gap: 0.25 }}
          >
            {filters.map(({ key, label, count }) => {
              const active = filter === key;
              return (
                <ButtonBase
                  key={key}
                  aria-label={count ? `${label} · ${count}` : label}
                  aria-pressed={active}
                  onClick={() => setFilter(key)}
                  sx={{
                    flex: '1 1 auto',
                    px: { xs: 0.25, sm: 1.5 },
                    minHeight: 36,
                    borderRadius: '9px',
                    color: active ? 'primary.main' : 'text.secondary',
                    fontSize: { xs: 12, sm: 14 },
                    fontWeight: 650,
                    ...(active && {
                      bgcolor: 'background.paper',
                      boxShadow: '0 1px 4px rgba(20,38,60,.14)',
                    }),
                    '&:hover': { color: 'primary.main' },
                    '&.Mui-focusVisible': { outline: '2px solid' },
                  }}
                >
                  {label}
                  {count > 0 && (
                    <Box
                      component="sup"
                      sx={{
                        ml: 0.5,
                        mt: -0.75,
                        fontSize: 11,
                        '@media(max-width: 370px)': { display: 'none' },
                      }}
                    >
                      {count}
                    </Box>
                  )}
                </ButtonBase>
              );
            })}
          </Stack>
        </Box>
      )}
      <Stack spacing={1.75}>
        {groups.map(({ slug, audience, team, rows }) => (
          <ResultGroup
            key={`${slug}:${audience}:${team}`}
            label={formatSeasonLabel(slug)}
            category={audience === 'university' ? 'ICPC' : 'Maktab'}
            team={team}
          >
            {rows.map((row) => {
              const path = appRoutes.seasonEvent(slug, row.eventSlug);
              return (
                <ResultLink
                  key={row.id}
                  to={
                    team && audience === 'university'
                      ? `${path}?team=${encodeURIComponent(team)}`
                      : path
                  }
                  onClose={closeOnNavigate}
                  title={
                    audience === 'university'
                      ? row.eventTitle.replace(/^ICPC \d{4} — /, '')
                      : row.eventShortTitle || row.eventTitle
                  }
                  rank={row.rank}
                  rankNote={
                    ['apio-2024', 'izho-2023', 'izho-2024'].includes(row.eventSlug)
                      ? `${row.score} ball. O‘rin ball bo‘yicha hisoblangan. Teng natijalarga bir xil o‘rin berilgan.`
                      : undefined
                  }
                  detail={[
                    row.score != null &&
                      `${row.score} ${team || audience === 'university' ? 'ta masala' : 'ball'}`,
                    audience === 'school'
                      ? row.category
                      : row.category?.includes('onlayn') && 'Onlayn',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  award={row.award}
                  overallMedal={audience === 'school' && !!team && isMedal(row.award)}
                />
              );
            })}
          </ResultGroup>
        ))}
        {visible('university') && guests.length > 0 && (
          <ResultGroup label="Hisobdan tashqari" category="ICPC">
            {guests.map((entry) => (
              <ResultLink
                key={entry.eventSlug}
                title={entry.eventTitle}
                to={entry.source}
                external
                rank={String(entry.rank)}
                detail={`Yandex jadvali · ${entry.solved} ta masala`}
              />
            ))}
          </ResultGroup>
        )}
        {visible('independent') && independent.length > 0 && (
          <ResultGroup label="Norasmiy musobaqalar">
            {independent.map(({ contest, result }) => {
              const summary = independentSummary(contest, result);
              return (
                <ResultLink
                  key={`${contest.id}:${result.division ?? 'main'}`}
                  title={contest.name}
                  rank={summary.rank}
                  summary={summary}
                  to={appRoutes.independentSeason(contestSeason(contest.startDate), contest.id)}
                  onClose={closeOnNavigate}
                />
              );
            })}
          </ResultGroup>
        )}
        {visible('other') && other.length > 0 && (
          <ResultGroup label="Boshqa yutuqlar">
            {other.map((entry) => (
              <ResultLink
                key={entry.source}
                title={entry.title}
                rank={entry.rank}
                detail={entry.detail}
                to={entry.source}
                external
              />
            ))}
          </ResultGroup>
        )}
      </Stack>
    </Box>
  );
}
