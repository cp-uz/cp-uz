import type { SeasonEvent, SeasonResult } from '../../domain';

import { useRef } from 'react';
import { UiIcon } from 'shared/ui/UiIcon';
import { appRoutes } from 'shared/config';
import { useSearchParams, Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { TeamHonors } from './TeamHonors';
import { TeamProblems } from './TeamProblems';
import { StandingPlace } from './StandingPlace';
import { ListPagination } from './ListPagination';
import { listPage, listParams } from './list-search';
import { matchesTeam, formatPenalty } from '../../domain';
import { guestEntries } from '../../domain/independent-contests';

const PAGE_SIZE = 15;

type StandingsProps = {
  event: SeasonEvent;
  selected?: SeasonResult;
  onSelect: (result: SeasonResult) => void;
  onMember: (result: SeasonResult, index: number) => void;
};

function TeamRow({
  result,
  timed,
  problemCount,
  selected,
  onSelect,
  onMember,
}: Omit<StandingsProps, 'event'> & {
  result: SeasonResult;
  timed: boolean;
  problemCount?: number;
}) {
  const name = result.teamName || result.participantName;
  const active = result.id === selected?.id;
  const qualified = result.category?.includes('yo‘llanma');
  return (
    <tr onClick={() => onSelect(result)} data-selected={active}>
      <td>
        <StandingPlace rank={result.rank || '—'} />
      </td>
      <td>
        <ButtonBase
          aria-label={name}
          aria-pressed={active}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(result);
          }}
          sx={{
            display: { xs: 'inline', sm: 'flex' },
            gap: 0.75,
            textAlign: 'left',
            maxWidth: '100%',
            color: active ? 'var(--standings-accent)' : 'text.primary',
            '&:hover': { color: 'var(--standings-accent)' },
            '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: 2 },
          }}
        >
          <Typography
            component="span"
            sx={{
              fontWeight: 700,
              fontSize: { xs: 13.5, sm: 15.5 },
              lineHeight: 1.4,
              overflowWrap: 'anywhere',
            }}
          >
            {name}
          </Typography>
          <TeamHonors result={result} compact />
        </ButtonBase>
        {result.school && result.school !== name && (
          <Typography
            component="div"
            sx={{
              mt: 0.375,
              color: 'text.secondary',
              display: 'flex',
              alignItems: 'center',
              gap: 0.625,
              '& svg': { flexShrink: 0, display: { xs: 'none', sm: 'inline-block' } },
              fontSize: { xs: 11.5, sm: 13 },
              lineHeight: 1.45,
            }}
          >
            <UiIcon icon="solar:square-academic-cap-linear" width={16} />
            {result.school}
          </Typography>
        )}
        {!!result.teamMembers?.length && (
          <Box
            sx={{
              containerType: 'inline-size',
              display: { xs: 'none', sm: 'flex' },
              flexWrap: 'wrap',
              alignItems: 'center',
              mt: 0.5,
              rowGap: 0.5,
              color: 'text.secondary',
            }}
          >
            {result.teamMembers.map((member, index) => {
              const [first, last] = member.split(' ');
              return (
                <ButtonBase
                  key={index}
                  aria-label={member}
                  title={member}
                  onClick={(e) => {
                    e.stopPropagation();
                    onMember(result, index);
                  }}
                  sx={{
                    textAlign: 'left',
                    fontSize: 12.5,
                    fontWeight: 500,
                    '&:not(:last-child)::after': {
                      content: '""',
                      width: 3,
                      height: 3,
                      borderRadius: '50%',
                      mx: 0.875,
                      bgcolor: 'text.disabled',
                    },
                    lineHeight: 1.4,
                    borderRadius: 1,
                    '& .abbreviated': { display: 'none' },
                    '@container (max-width: 419px)': {
                      '& .abbreviated': { display: 'inline' },
                      '& .full-name': { display: 'none' },
                    },
                    '&:hover, &.Mui-focusVisible': {
                      color: 'var(--standings-accent)',
                      textDecoration: 'underline',
                    },
                  }}
                >
                  <span className="full-name">{member}</span>
                  <span className="abbreviated">{last ? `${first} ${last[0]}.` : first}</span>
                </ButtonBase>
              );
            })}
          </Box>
        )}
        {result.category && !qualified && (
          <Typography variant="caption" component="div" color="text.secondary">
            {result.category}
          </Typography>
        )}
      </td>
      {problemCount ? (
        <td className="problem-strip">
          {result.problemResults?.length === problemCount ? (
            <TeamProblems compact marks={result.problemResults} />
          ) : (
            '—'
          )}
        </td>
      ) : null}
      <td className="solved">{result.score ?? '—'}</td>
      <td className="penalty">{formatPenalty(result.penaltySeconds, timed)}</td>
      <td className="row-arrow">
        <UiIcon icon="solar:alt-arrow-right-linear" width={15} />
      </td>
    </tr>
  );
}

export function TeamStandings({ event, selected, onSelect, onMember }: StandingsProps) {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const localOnly = params.get('local') === '1';
  const filter = (changes: Record<string, string | null>) => {
    setParams(listParams(params, { ...changes, page: null, team: null }), {
      replace: true,
      preventScrollReset: true,
      flushSync: true,
    });
  };
  const header = useRef<HTMLHeadingElement>(null);
  const rows = event.results.filter(
    (item) => (!localOnly || item.local) && matchesTeam(item, query)
  );
  const mixed =
    event.results.some((item) => item.local) &&
    event.results.some((item) => item.countryCode && !item.local);
  const timed = event.results.some((item) => (item.penaltySeconds ?? 0) % 60 !== 0);
  const pageCount = Math.ceil(rows.length / PAGE_SIZE);
  const selectedIndex = selected ? rows.indexOf(selected) : -1;
  const page = listPage(params, pageCount, Math.floor(Math.max(0, selectedIndex) / PAGE_SIZE) + 1);
  const count = event.results.find((row) => row.problemResults)?.problemResults?.length;
  const guests = guestEntries.filter(
    (entry) =>
      entry.eventSlug === event.slug &&
      !localOnly &&
      entry.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  if (!event.results.length) {
    return <Typography color="text.secondary">Hozircha natijalar e’lon qilinmagan.</Typography>;
  }

  return (
    <Box
      component="section"
      aria-label="Jamoalar natijalari"
      sx={{ minWidth: 0, containerType: 'inline-size' }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        spacing={1.5}
        sx={{
          mb: 2,
          '@container (max-width: 550px)': { flexDirection: 'column', alignItems: 'flex-start' },
        }}
      >
        <Box>
          <Typography
            component="h2"
            variant="h5"
            ref={header}
            tabIndex={-1}
            sx={{ scrollMarginTop: 96 }}
          >
            {event.code === 'ICPC-WF' ? 'Jahon finalidagi natija' : 'Jamoalar natijalari'}
            {event.code !== 'ICPC-WF' && (
              <Box
                component="sup"
                aria-live="polite"
                sx={{ ml: 0.75, color: 'text.secondary', fontSize: 13, fontWeight: 600 }}
              >
                {rows.length !== event.results.length ? `${rows.length}/` : ''}
                {event.results.length}
              </Box>
            )}
          </Typography>
          {event.code === 'ICPC-WF' && (
            <Typography variant="body2" color="text.secondary">
              {event.summary}
            </Typography>
          )}
        </Box>
        {event.results.length > 1 && (
          <TextField
            type="search"
            size="small"
            placeholder="Jamoa, universitet yoki ism"
            value={query}
            onChange={(e) => filter({ q: e.target.value })}
            sx={{
              width: { xs: '100%', sm: 280 },
              '@container (max-width: 550px)': { width: '100%' },
            }}
            slotProps={{
              htmlInput: { 'aria-label': 'Jamoa, universitet yoki ishtirokchini qidirish' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <UiIcon icon="solar:magnifer-linear" width={18} />
                  </InputAdornment>
                ),
              },
            }}
          />
        )}
      </Stack>
      {mixed && (
        <Button
          size="small"
          aria-pressed={localOnly}
          variant={localOnly ? 'contained' : 'outlined'}
          sx={{ mb: 2 }}
          onClick={() => filter({ local: localOnly ? null : '1' })}
        >
          Faqat O‘zbekiston jamoalari
        </Button>
      )}
      <Box
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: '14px',
          overflow: 'hidden',
          bgcolor: 'background.paper',
        }}
      >
        <Box
          component="table"
          aria-label={event.title}
          sx={(theme) => ({
            '--standings-accent': theme.vars.palette.primary.main,
            ...theme.applyStyles('dark', {
              '--standings-accent': theme.vars.palette.primary.light,
            }),
            width: '100%',
            tableLayout: 'fixed',
            borderSpacing: 0,
            fontVariantNumeric: 'tabular-nums',
            typography: 'body2',
            '& th, & td': { px: { xs: 0.5, sm: 1 }, textAlign: 'left', verticalAlign: 'middle' },
            '& th': {
              py: 1.375,
              bgcolor: 'background.neutral',
              color: 'text.secondary',
              fontSize: { xs: 11, sm: 12.5 },
              fontWeight: 600,
              lineHeight: 1.5,
              whiteSpace: 'nowrap',
            },
            '& td': {
              py: 1.5,
              borderTop: 1,
              borderColor: 'divider',
              overflowWrap: 'anywhere',
            },
            '& tr > :first-of-type': { width: { xs: 38, sm: 58 }, textAlign: 'center' },
            '& .problem-strip': {
              display: 'none',
              width: (count ?? 0) * 14 + 14,
              '@container (min-width: 810px)': { display: 'table-cell' },
            },
            '& .solved': { width: { xs: 52, sm: 80 }, textAlign: 'center' },
            '& td.solved': { fontSize: { xs: 14, sm: 16 }, fontWeight: 750 },
            '& .penalty': {
              width: { xs: timed ? 68 : 57, sm: timed ? 100 : 72 },
              textAlign: 'right',
              pr: { xs: 1.25, sm: 1.5 },
              whiteSpace: 'nowrap',
            },
            '& td.penalty': { fontSize: { xs: 12, sm: 14 }, fontWeight: 550 },
            '& .row-arrow': {
              color: 'text.disabled',
              width: 30,
              display: { xs: 'none', sm: 'table-cell' },
              pl: 0,
              '& svg': { verticalAlign: 'middle' },
            },
            '& tbody tr': {
              cursor: 'pointer',
              transition: theme.transitions.create('background-color', { duration: 120 }),
              '&:hover': { bgcolor: 'action.hover' },
              '&:hover .row-arrow': { color: 'var(--standings-accent)' },
            },
            '& tbody tr[data-selected=true]': {
              bgcolor: alpha(theme.palette.primary.main, 0.075),
              '& td:first-of-type': { boxShadow: 'inset 3px 0 var(--standings-accent)' },
              '& .row-arrow': { color: 'var(--standings-accent)' },
            },
          })}
        >
          <thead>
            <tr>
              <th scope="col">O‘rin</th>
              <th scope="col">Jamoa</th>
              {count ? (
                <th scope="col" className="problem-strip" aria-label={`${count} ta masala`}>
                  <Box
                    aria-hidden
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${count}, minmax(0,1fr))`,
                      gap: '3px',
                      textAlign: 'center',
                      fontSize: 11,
                    }}
                  >
                    {Array.from({ length: count }, (_, index) => (
                      <span key={index}>{String.fromCharCode(65 + index)}</span>
                    ))}
                  </Box>
                </th>
              ) : null}
              <th className="solved" scope="col">
                Yechildi
              </th>
              <th
                className="penalty"
                scope="col"
                aria-label={timed ? 'Jarima, soat, daqiqa, soniya' : 'Jarima, daqiqa'}
              >
                <Tooltip
                  arrow
                  title={timed ? 'Soat, daqiqa va soniya' : 'Jarima vaqti daqiqalarda'}
                >
                  <span>Jarima</span>
                </Tooltip>
              </th>
              <th className="row-arrow" aria-label="Tafsilotlar" />
            </tr>
          </thead>
          <tbody>
            {rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((result) => (
              <TeamRow
                key={result.id}
                result={result}
                timed={timed}
                problemCount={count}
                selected={selected}
                onSelect={onSelect}
                onMember={onMember}
              />
            ))}
          </tbody>
        </Box>
      </Box>
      {guests.length > 0 && (
        <Box sx={{ mt: 2, px: 1 }}>
          <Typography variant="subtitle2" component="h3">
            Hisobdan tashqari qatnashganlar
          </Typography>
          {guests.map((entry) => (
            <Typography key={entry.slug} variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              <Link
                component={RouterLink}
                to={`${appRoutes.people}?person=${entry.slug}`}
                underline="hover"
              >
                {entry.name}
              </Link>
              {' · '}
              <Link
                href={entry.source}
                target="_blank"
                rel="noopener noreferrer"
                color="inherit"
                underline="hover"
              >
                {entry.detail}
              </Link>
            </Typography>
          ))}
        </Box>
      )}
      {!rows.length && !guests.length && (
        <Stack alignItems="center" spacing={1} sx={{ py: 5 }}>
          <Typography color="text.secondary">Bunday jamoa topilmadi.</Typography>
          <Button onClick={() => filter({ q: null, local: null })}>Filtrlarni tozalash</Button>
        </Stack>
      )}
      <ListPagination label="Natijalar sahifalari" page={page} count={pageCount} header={header} />
    </Box>
  );
}
