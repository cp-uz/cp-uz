import type { SeasonEvent, SeasonDetail, SeasonResult, SeasonParticipant } from '../../domain';

import { appRoutes } from 'shared/config';
import { UiIcon } from 'shared/ui/UiIcon';
import { Fragment, useState } from 'react';
import { useSearchParams, Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import { TeamDetail } from './TeamDetail';
import { TeamStandings } from './TeamStandings';
import { SeasonEventDetail } from './SeasonEventDetail';
import { SeasonParticipantDialog } from './SeasonParticipantDialog';
import { sortedSeasonEvents, formatSeasonNodeDate } from '../../domain';

type Props = {
  season: SeasonDetail;
  event?: SeasonEvent;
};

function CompetitionStages({ season, event }: { season: SeasonDetail; event: SeasonEvent }) {
  const events = sortedSeasonEvents(season);
  // A European regional and the Uzbekistan regional can run in the same season.
  const routes = season.routes
    .map((route) => ({
      ...route,
      events: events.filter((item) =>
        item.routeMemberships.some((membership) => membership.routeCode === route.code)
      ),
    }))
    .filter((route) => route.events.length > 0);
  const activeRoute = routes.find((route) => route.events.some((item) => item.id === event.id));
  const stages = activeRoute?.events ?? (routes.length ? [event] : events);
  const multiple = stages.length > 1;
  const icpc = season.routes.some((item) => item.code === 'icpc');
  return (
    <>
      {routes.length > 1 && (
        <Stack component="nav" aria-label="ICPC mintaqalari" direction="row" spacing={2.5} mb={1.5}>
          {routes.map((route) => {
            const target = route.events.find((item) => item.featured) ?? route.events[0];
            const selected = route.code === activeRoute?.code;
            return (
              <ButtonBase
                key={route.code}
                component={RouterLink}
                to={appRoutes.seasonEvent(season.slug, target.slug)}
                aria-current={selected ? 'true' : undefined}
                sx={{
                  py: 0.75,
                  typography: 'subtitle2',
                  color: selected ? 'primary.main' : 'text.secondary',
                  borderBottom: 2,
                  borderColor: selected ? 'primary.main' : 'transparent',
                }}
              >
                {route.title}
              </ButtonBase>
            );
          })}
        </Stack>
      )}
      <Box
        component="nav"
        aria-label="Musobaqa bosqichlari"
        sx={{
          mb: { xs: 2, md: 3 },
          display: 'flex',
          alignItems: { xs: 'stretch', md: 'center' },
          px: { xs: 0.25, sm: 2, md: 3 },
          py: { xs: 1.25, md: 1.5 },
          borderRadius: '16px',
          bgcolor: 'background.neutral',
        }}
      >
        {icpc && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.25}
            sx={{
              mr: { sm: 2, lg: 3.5 },
              pr: { sm: 2, lg: 3.5 },
              borderRight: 1,
              borderColor: 'divider',
              display: { xs: 'none', sm: 'flex' },
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src="/assets/seasons/icpc.svg"
              alt="ICPC"
              sx={(theme) => ({
                width: { sm: 52, lg: 62 },
                p: 0.25,
                borderRadius: 1,
                ...theme.applyStyles('dark', { bgcolor: 'common.white' }),
              })}
            />
            <Typography
              aria-hidden
              variant="h6"
              sx={{ display: { xs: 'none', lg: 'block' }, fontWeight: 750 }}
            >
              ICPC
            </Typography>
          </Stack>
        )}
        {stages.map((item, index) => {
          const active = item.id === event.id;
          return (
            <Fragment key={item.id}>
              {index > 0 && (
                <Box
                  aria-hidden
                  sx={{
                    display: { xs: 'none', md: 'flex' },
                    alignItems: 'center',
                    flex: 1,
                    mx: { md: 0.75, lg: 1.5 },
                    color: 'text.disabled',
                    '&::before': {
                      content: '""',
                      flex: 1,
                      borderTop: '1px dashed currentColor',
                      mr: '-4px',
                    },
                  }}
                >
                  <UiIcon icon="solar:alt-arrow-right-linear" width={13} />
                </Box>
              )}
              <ButtonBase
                component={RouterLink}
                to={appRoutes.seasonEvent(season.slug, item.slug)}
                aria-current={active ? 'page' : undefined}
                sx={(theme) => ({
                  minWidth: 0,
                  flex: { xs: multiple ? 1 : '0 1 auto', md: '0 1 auto' },
                  gap: { xs: 0.75, md: 1.5 },
                  flexDirection: { xs: multiple ? 'column' : 'row', md: 'row' },
                  justifyContent: 'flex-start',
                  textAlign: { xs: multiple ? 'center' : 'left', md: 'left' },
                  px: { xs: multiple ? 0.25 : 1.5, sm: 1, lg: 1.5 },
                  py: 0.75,
                  borderRadius: 1.25,
                  color: active ? 'primary.main' : 'text.primary',
                  '&:hover': { bgcolor: 'action.hover' },
                  '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: 2 },
                  ...theme.applyStyles('dark', {
                    color: active ? 'primary.light' : 'text.primary',
                  }),
                })}
              >
                <Box
                  component="span"
                  sx={(theme) => ({
                    flexShrink: 0,
                    width: { xs: 32, md: 40 },
                    height: { xs: 32, md: 40 },
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    color: active ? 'common.white' : 'text.secondary',
                    bgcolor: active ? 'primary.main' : 'background.paper',
                    boxShadow: active
                      ? `0 0 0 4px ${alpha(theme.palette.primary.main, 0.11)}`
                      : undefined,
                  })}
                >
                  <UiIcon
                    icon={
                      item.type === 'international'
                        ? 'solar:cup-star-linear'
                        : item.type === 'selection'
                          ? 'solar:users-group-rounded-linear'
                          : 'solar:medal-ribbon-star-linear'
                    }
                    width={21}
                  />
                </Box>
                <Box
                  component="span"
                  sx={{
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: { xs: 'column-reverse', md: 'column' },
                    gap: 0.25,
                  }}
                >
                  <Typography
                    component="span"
                    sx={{
                      fontSize: { xs: 12, sm: 14, lg: 15 },
                      lineHeight: 1.35,
                      fontWeight: 650,
                      textWrap: 'balance',
                    }}
                  >
                    {item.shortTitle}
                  </Typography>
                  <Typography
                    variant="caption"
                    component="span"
                    sx={{ color: 'text.secondary', fontWeight: 500 }}
                  >
                    {formatSeasonNodeDate(item)}
                  </Typography>
                </Box>
              </ButtonBase>
            </Fragment>
          );
        })}
      </Box>
    </>
  );
}

export function StudentSeason({ season, event }: Props) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down(1024));
  const [params, setParams] = useSearchParams();
  const [member, setMember] = useState<{ slug: string; fallback?: SeasonParticipant }>();
  if (!event) return <Typography>Hozircha musobaqalar e’lon qilinmagan.</Typography>;

  const selected = event.results.find((row) => row.teamName === params.get('team'));
  const select = (row?: SeasonResult) => {
    const next = new URLSearchParams(params);
    if (row?.teamName && row !== selected) next.set('team', row.teamName);
    else next.delete('team');
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const showMember = (row: SeasonResult, index: number) => {
    const slug = row.memberSlugs?.[index];
    if (slug) {
      setMember({ slug });
      return;
    }
    // A surname alone cannot identify someone in a different competition.
    setMember({
      slug: '',
      fallback: {
        id: row.id,
        slug: '',
        fullName: row.teamMembers?.[index] ?? '',
        countryCode: row.countryCode,
        aliases: [],
        platformAccounts: [],
        bio: 'Arxivda shu jamoa tarkibida qayd etilgan. Boshqa natijalar bilan bog‘lanmagan.',
        results: [
          {
            id: row.id,
            seasonSlug: season.slug,
            audience: 'university',
            university: row.school,
            eventSlug: event.slug,
            eventTitle: event.title,
            teamName: row.teamName,
            rank: row.rank,
            score: row.score,
            award: row.award,
            category: row.category,
            sourceUrl: row.sourceUrl,
          },
        ],
      },
    });
  };
  const teamDetail = selected && (
    <TeamDetail result={selected} event={event} onClose={() => select()} onMember={showMember} />
  );
  const route = season.routes.find((item) =>
    event.routeMemberships.some((membership) => item.code === membership.routeCode)
  );
  const details = (
    <SeasonEventDetail
      event={event}
      seasonSlug={season.slug}
      route={route}
      showResults={false}
      compact
    />
  );

  return (
    <Box>
      <CompetitionStages season={season} event={event} />
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2, md: 2.5, lg: 3 },
          alignItems: 'start',
          gridTemplateColumns: mobile
            ? 'minmax(0, 1fr)'
            : 'minmax(0, 1fr) clamp(338px, 32%, 432px)',
        }}
      >
        {mobile && (
          <Box
            component="details"
            key={`details-${event.id}`}
            sx={{
              p: 1.5,
              borderRadius: 1.25,
              bgcolor: 'background.neutral',
              '& summary': {
                cursor: 'pointer',
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                justifyContent: 'space-between',
                typography: 'subtitle2',
              },
              '& summary::-webkit-details-marker': { display: 'none' },
              '& summary svg': { flexShrink: 0 },
              '&[open] summary': { mb: 2, '& svg': { transform: 'rotate(180deg)' } },
            }}
          >
            <summary aria-label={`${event.title} · Tafsilotlar va manbalar`}>
              {event.title}
              <UiIcon icon="solar:alt-arrow-down-linear" width={17} />
            </summary>
            {details}
          </Box>
        )}
        <TeamStandings
          key={event.id}
          event={event}
          selected={selected}
          onSelect={select}
          onMember={showMember}
        />
        {!mobile && (
          <Box
            component="aside"
            key={`team-${selected?.id ?? event.id}`}
            aria-label={selected ? 'Tanlangan jamoa' : 'Tanlangan musobaqa tafsilotlari'}
            aria-live="polite"
            sx={{
              p: selected ? 0 : 2.5,
              top: 16,
              position: 'sticky',
              maxHeight: 'calc(100dvh - 104px)',
              overflowY: selected ? 'hidden' : 'auto',
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'background.neutral',
              borderRadius: 1.5,
            }}
          >
            {teamDetail ?? details}
          </Box>
        )}
      </Box>
      {mobile && (
        <Drawer
          anchor="bottom"
          open={Boolean(selected)}
          onClose={() => select()}
          slotProps={{
            paper: {
              'aria-label': 'Tanlangan jamoa',
              sx: {
                p: 0,
                maxHeight: '90dvh',
                overflow: 'hidden',
                borderRadius: '20px 20px 0 0',
                bgcolor: 'background.neutral',
              },
            },
          }}
        >
          {teamDetail}
        </Drawer>
      )}
      {member && (
        <SeasonParticipantDialog
          open
          participantSlug={member.slug}
          fallback={member.fallback}
          seasonSlug={season.slug}
          onClose={() => setMember(undefined)}
        />
      )}
    </Box>
  );
}
