import type { IndependentContest } from '../../domain/independent-contests';

import { Seo } from 'shared/ui/Seo';
import { appRoutes } from 'shared/config';
import { UiIcon } from 'shared/ui/UiIcon';
import { useState, useEffect } from 'react';
import { useAsyncData } from 'shared/hooks';
import { Navigate, useParams, useLocation, Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { seasonQueries } from '../../application';
import { StandingPlace } from '../shared/StandingPlace';
import { SeasonSelector } from '../shared/SeasonSelector';
import { seasonYear, formatSeasonLabel } from '../../domain';
import { contestDate, IndependentLinks } from '../shared/IndependentLinks';
import {
  independentYears,
  independentSchedule,
  independentSeasonForTarget,
} from '../../domain/independent-contests';

function ParticipantLink({ name, slug }: { name: string; slug?: string }) {
  if (!slug) return <>{name}</>;
  return (
    <Link
      component={RouterLink}
      underline="hover"
      color="inherit"
      sx={{ '&:hover': { color: 'primary.main' } }}
      to={`${appRoutes.people}?person=${slug}`}
    >
      {name}
    </Link>
  );
}

function Standings({ contest, selected }: { contest: IndependentContest; selected: boolean }) {
  const [showAll, setShowAll] = useState(selected);
  const divisions = [...new Set(contest.results.map((row) => row.division))];
  const expandable = divisions.length === 1 && contest.results.length > 3;
  const rows = expandable && !showAll ? contest.results.slice(0, 3) : contest.results;
  return (
    <Box sx={{ my: 2 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            md: `repeat(${divisions.length === 4 ? 2 : divisions.length}, minmax(0,1fr))`,
          },
          gap: 2.5,
        }}
      >
        {divisions.map((division) => (
          <Box key={division ?? 'all'}>
            {division && (
              <Typography component="h3" variant="subtitle2" sx={{ mb: 1 }}>
                {division}
              </Typography>
            )}
            <Stack component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {rows
                .filter((row) => row.division === division)
                .map((row) => (
                  <Stack
                    component="li"
                    key={row.name}
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    sx={{ borderTop: 1, borderColor: 'divider', py: 1.25 }}
                  >
                    {row.place ? (
                      <StandingPlace rank={row.place} />
                    ) : (
                      <Box
                        sx={{
                          width: 32,
                          flexShrink: 0,
                          display: 'grid',
                          placeItems: 'center',
                          color: 'warning.dark',
                        }}
                      >
                        <UiIcon icon="solar:star-bold-duotone" width={20} />
                      </Box>
                    )}
                    <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                      <Typography component="div" variant="subtitle2">
                        <ParticipantLink
                          name={row.name}
                          slug={contest.team ? undefined : row.people?.[0]}
                        />
                      </Typography>
                      {row.members && (
                        <Typography variant="body2" color="text.secondary">
                          {row.members.map((name, index) => (
                            <span key={name}>
                              {index > 0 && ', '}
                              <ParticipantLink name={name} slug={row.people?.[index]} />
                            </span>
                          ))}
                        </Typography>
                      )}
                      {row.nomination && (
                        <Typography
                          variant="body2"
                          sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 550 }}
                        >
                          <UiIcon
                            icon="solar:medal-ribbon-star-linear"
                            color="var(--palette-warning-dark)"
                            width={17}
                          />
                          {row.nomination}
                        </Typography>
                      )}
                      {row.prize && (
                        <Typography
                          variant="body2"
                          sx={(theme) => ({
                            fontWeight: 650,
                            color: 'success.dark',
                            ...theme.applyStyles('dark', { color: 'success.light' }),
                          })}
                        >
                          {row.prize}
                        </Typography>
                      )}
                      {row.detail && (
                        <Typography variant="body2" color="text.secondary">
                          {row.detail}
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                ))}
            </Stack>
          </Box>
        ))}
      </Box>
      {expandable && (
        <Button size="small" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Yig‘ish' : `Yana ${contest.results.length - 3} ta natija`}
        </Button>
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
  useEffect(() => {
    if (!target || pending || requested !== year) return undefined;
    const id = requestAnimationFrame(() =>
      document.getElementById(target)?.scrollIntoView({ block: 'start' })
    );
    return () => cancelAnimationFrame(id);
  }, [target, pending, requested, year]);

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
      ) : (
        <Box
          sx={{
            display: 'grid',
            alignItems: 'start',
            gap: { xs: 2, md: 3 },
            gridTemplateColumns: {
              xs: 'minmax(0,1fr)',
              md:
                calendar.length && contests.length
                  ? 'minmax(0, 1.4fr) minmax(300px, 1fr)'
                  : 'minmax(0, 1fr)',
            },
          }}
        >
          {contests.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: {
                  xs: 'minmax(0,1fr)',
                  md:
                    calendar.length || contests.length === 1
                      ? 'minmax(0,1fr)'
                      : 'repeat(2,minmax(0,1fr))',
                },
                ...(contests.length === 1 &&
                  !calendar.length &&
                  !contests[0].results.some((row) => row.division) && { maxWidth: 760 }),
              }}
            >
              {contests.map((contest) => (
                <Box
                  component="article"
                  key={contest.id}
                  id={contest.id}
                  sx={{
                    gridColumn: contest.results.some((row) => row.division) ? '1 / -1' : undefined,
                    display: 'flex',
                    flexDirection: 'column',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: '16px',
                    bgcolor: 'background.paper',
                    p: { xs: 2, sm: 3 },
                    '&:target': { borderColor: 'primary.main' },
                  }}
                >
                  <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 650 }}>
                    <time dateTime={contest.startDate}>{contestDate(contest)}</time>
                  </Typography>
                  <Typography component="h2" variant="h5" sx={{ mt: 0.5 }}>
                    {contest.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {contest.location}
                  </Typography>
                  <Standings
                    key={String(target === contest.id)}
                    selected={target === contest.id}
                    contest={contest}
                  />
                  <Stack
                    direction="row"
                    useFlexGap
                    flexWrap="wrap"
                    spacing={1.5}
                    sx={{ mt: 'auto', alignItems: 'center' }}
                  >
                    {contest.standings && (
                      <Button
                        size="small"
                        variant="soft"
                        href={contest.standings}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Barcha natijalar
                      </Button>
                    )}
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
                    <Button
                      href={contest.source}
                      target="_blank"
                      rel="noreferrer"
                      size="small"
                      color="inherit"
                      endIcon={<UiIcon icon="solar:arrow-right-up-linear" width={16} />}
                    >
                      {contest.sourceLabel ?? 'Manba'}
                    </Button>
                    {contest.additionalSources?.map((source) => (
                      <Button
                        key={source.url}
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        size="small"
                        color="inherit"
                        endIcon={<UiIcon icon="solar:arrow-right-up-linear" width={16} />}
                      >
                        {source.label}
                      </Button>
                    ))}
                  </Stack>
                </Box>
              ))}
            </Box>
          )}
          {calendar.length > 0 && (
            <Box
              component="section"
              sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: '16px',
                overflow: 'hidden',
                bgcolor: 'background.paper',
              }}
            >
              <Typography
                component="h2"
                variant="subtitle1"
                sx={{ px: { xs: 2, sm: 2.5 }, py: 1.75, bgcolor: 'background.neutral' }}
              >
                Maktabchilar taqvimida
              </Typography>
              <IndependentLinks year={year} calendar={calendar} contests={[]} />
            </Box>
          )}
          {!calendar.length && !contests.length && (
            <IndependentLinks year={year} calendar={calendar} contests={contests} />
          )}
        </Box>
      )}
    </Container>
  );
}
