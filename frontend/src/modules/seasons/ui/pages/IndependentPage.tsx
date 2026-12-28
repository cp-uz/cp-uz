import type { IndependentContest } from '../../domain/independent-contests';

import { useEffect } from 'react';
import { Seo } from 'shared/ui/Seo';
import { appRoutes } from 'shared/config';
import { UiIcon } from 'shared/ui/UiIcon';
import { useAsyncData } from 'shared/hooks';
import { getPageScrollElement } from 'shared/lib/page-scroll';
import { Navigate, useParams, useLocation, useNavigate, Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { seasonQueries } from '../../application';
import { SeasonSelector } from '../shared/SeasonSelector';
import { seasonYear, formatSeasonLabel } from '../../domain';
import { IndependentStandings } from '../shared/IndependentStandings';
import { contestDate, IndependentLinks } from '../shared/IndependentLinks';
import {
  independentYears,
  independentSchedule,
  independentSeasonForTarget,
} from '../../domain/independent-contests';

function ContestResults({
  year,
  contest,
  contests,
}: {
  year: string;
  contest: IndependentContest;
  contests: IndependentContest[];
}) {
  const navigate = useNavigate();
  const multiple = contests.length > 1;
  return (
    <Box component="article" data-contest-id={contest.id} sx={{ minWidth: 0 }}>
      <Stack
        component="header"
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        spacing={{ xs: 1, sm: 2 }}
        sx={{ mb: 2.25 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h2"
            variant="h5"
            sx={{ display: multiple ? { xs: 'none', md: 'block' } : 'block' }}
          >
            {contest.name}
          </Typography>
          {multiple && (
            <Select
              fullWidth
              variant="standard"
              disableUnderline
              value={contest.id}
              inputProps={{ 'aria-label': 'Musobaqani tanlash' }}
              onChange={(e) => navigate(appRoutes.independentSeason(year, e.target.value))}
              renderValue={() => contest.name}
              sx={{
                display: { md: 'none' },
                typography: 'h5',
                '&& .MuiSelect-select': { whiteSpace: 'normal', pr: 3.5 },
              }}
            >
              {contests.map((item) => (
                <MenuItem key={item.id} value={item.id} sx={{ whiteSpace: 'normal' }}>
                  <Box>
                    <Typography variant="subtitle2">{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {contestDate(item)}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          )}
          <Stack
            direction="row"
            useFlexGap
            flexWrap="wrap"
            sx={{ color: 'text.secondary', mt: 0.625, gap: '4px 20px', typography: 'body2' }}
          >
            <Stack
              component="time"
              dateTime={contest.startDate}
              direction="row"
              alignItems="center"
              spacing={0.75}
            >
              <UiIcon icon="solar:calendar-mark-linear" width={17} />
              <span>{contestDate(contest)}</span>
            </Stack>
            <Stack component="span" direction="row" alignItems="center" spacing={0.75}>
              <UiIcon icon="solar:map-point-linear" width={17} style={{ flexShrink: 0 }} />
              <span>{contest.location}</span>
            </Stack>
          </Stack>
        </Box>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ flexShrink: 0 }}>
          {contest.standings && (
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              href={contest.standings}
              target="_blank"
              rel="noreferrer"
              sx={{
                px: 1.5,
                minHeight: 36,
              }}
              endIcon={<UiIcon icon="solar:arrow-right-up-linear" width={16} />}
            >
              To‘liq jadval
            </Button>
          )}
          <Button
            href={contest.source}
            target="_blank"
            rel="noreferrer"
            color="inherit"
            size="small"
            sx={{ color: 'text.secondary', minHeight: 36 }}
            endIcon={<UiIcon icon="solar:arrow-right-up-linear" width={15} />}
          >
            {contest.sourceLabel ?? 'Manba'}
          </Button>
        </Stack>
      </Stack>
      <IndependentStandings contest={contest} />
      {(contest.additionalSources?.length || contest.id === 'it-park-cup-2021') && (
        <Stack
          component="footer"
          direction="row"
          useFlexGap
          flexWrap="wrap"
          spacing={1}
          sx={{ mt: 1.75, alignItems: 'center', color: 'text.secondary' }}
        >
          {contest.id === 'it-park-cup-2021' && (
            <Button
              size="small"
              variant="soft"
              component={RouterLink}
              to={appRoutes.seasonEvent(`talabalar-${year}`, 'icpc-uzbekistan-2021')}
            >
              ICPC natijalari
            </Button>
          )}
          {contest.additionalSources?.map((source) => (
            <Button
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              size="small"
              color="inherit"
              endIcon={<UiIcon icon="solar:arrow-right-up-linear" width={15} />}
            >
              {source.label}
            </Button>
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default function IndependentPage() {
  const { data: seasons, loading } = useAsyncData(seasonQueries.list, [], []);
  const { year: requested } = useParams();
  const { hash } = useLocation();
  const target = hash.slice(1);
  const featured = seasons.find((item) => item.featured);
  const known =
    requested &&
    (independentYears.includes(requested) ||
      seasons.some((item) => seasonYear(item.slug) === requested));
  // Bookmarks from the old all-years archive only contain a contest anchor.
  const year =
    independentSeasonForTarget(target) ??
    (known ? requested : featured ? seasonYear(featured.slug) : independentYears[0]);
  const school = seasons.find((s) => s.audience === 'school' && s.slug === year);
  const { data: graph, loading: fetching } = useAsyncData(
    () => (school ? seasonQueries.get(school.slug) : Promise.resolve(null)),
    null,
    [school?.slug]
  );
  const { contests, calendar } = independentSchedule(year, graph?.events);
  const pending = loading || Boolean(school && fetching);
  const active = contests.find((contest) => contest.id === target) ?? contests[0];
  const showSidebar = contests.length > 1 || calendar.length > 0;

  useEffect(() => {
    // Hash navigation switches the standings in place, including browser Back/Forward.
    const scroller = getPageScrollElement() ?? window;
    scroller.scrollTo({ top: 0, behavior: 'instant' });
  }, [target]);

  if (!loading && requested !== year) {
    return <Navigate replace to={appRoutes.independentSeason(year, target)} />;
  }

  return (
    <Container maxWidth="xl" sx={{ pt: { xs: 2, md: 4 }, pb: { xs: 4, md: 6 } }}>
      <Seo
        title={`${formatSeasonLabel(year)} · Norasmiy musobaqalar`}
        description={`${formatSeasonLabel(year)} mavsumidagi norasmiy sport dasturlash musobaqalari, natijalar va sovrinlar.`}
        path={appRoutes.independentSeason(year)}
      />
      <SeasonSelector
        seasons={seasons}
        value={{ slug: year, audience: 'independent' }}
        count={pending ? undefined : contests.length + calendar.length}
      />
      {pending ? (
        <Skeleton variant="rounded" height={320} />
      ) : !active && !calendar.length ? (
        <IndependentLinks year={year} calendar={calendar} contests={contests} />
      ) : (
        <Box
          sx={{
            display: 'grid',
            alignItems: 'start',
            gap: { xs: 2.5, md: 3.5, lg: 4.5 },
            gridTemplateColumns: {
              xs: 'minmax(0,1fr)',
              md: active && showSidebar ? 'minmax(0,1fr) minmax(264px, 28%)' : 'minmax(0,1fr)',
            },
          }}
        >
          {active && <ContestResults year={year} contest={active} contests={contests} />}
          {showSidebar && (
            <Stack
              component="aside"
              spacing={2.5}
              sx={{
                display: { xs: calendar.length ? 'flex' : 'none', md: 'flex' },
                position: { md: 'sticky' },
                top: 18,
                minWidth: 0,
              }}
            >
              {contests.length > 1 && (
                <Box
                  component="nav"
                  aria-label="Norasmiy musobaqalar"
                  sx={{
                    display: { xs: 'none', md: 'block' },
                    borderRadius: '14px',
                    p: 1.25,
                    bgcolor: 'background.neutral',
                  }}
                >
                  <Typography component="h2" variant="subtitle1" sx={{ px: 1.75, py: 1 }}>
                    Mavsum musobaqalari
                  </Typography>
                  <IndependentLinks
                    year={year}
                    calendar={[]}
                    contests={contests}
                    activeId={active.id}
                    sidebar
                  />
                </Box>
              )}
              {calendar.length > 0 && (
                <Box component="nav" aria-label="Maktabchilar taqvimi" sx={{ px: { md: 1.25 } }}>
                  <Typography component="h2" variant="subtitle1" sx={{ px: 1.75, pb: 1 }}>
                    Maktabchilar taqvimi
                  </Typography>
                  <IndependentLinks year={year} calendar={calendar} contests={[]} sidebar />
                </Box>
              )}
            </Stack>
          )}
        </Box>
      )}
    </Container>
  );
}
