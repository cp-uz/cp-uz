import type { SeasonEvent } from '../../../domain';

import { useMemo } from 'react';
import { Seo } from 'shared/ui/Seo';
import { UiIcon } from 'shared/ui/UiIcon';
import { appRoutes } from 'shared/config';
import { useAsyncData } from 'shared/hooks';
import { Navigate, useParams, useNavigate, useLocation, Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import Skeleton from '@mui/material/Skeleton';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import { seasonQueries } from '../../../application';
import { seasonEventMonthKey } from '../../../domain';
import { StudentSeason } from '../../shared/StudentSeason';
import { SeasonSelector } from '../../shared/SeasonSelector';
import { SeasonEventDetail } from '../../shared/SeasonEventDetail';
import { SeasonTimeline, SeasonMonthRail, seasonMonthGroups } from '../../shared/SeasonTimeline';

function PageSkeleton() {
  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
      <Stack direction="row" justifyContent="space-between">
        <Skeleton width={190} height={42} />
        <Skeleton variant="rounded" width={144} height={40} />
      </Stack>
      <Skeleton width="min(360px, 90vw)" height={48} sx={{ mt: 1.75 }} />
      <Box
        sx={{
          gap: 3,
          mt: 3,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '88px minmax(0, 1fr) 330px' },
        }}
      >
        <Skeleton sx={{ display: { xs: 'none', md: 'block' } }} height={240} />
        <Skeleton variant="rounded" height={620} />
        <Skeleton variant="rounded" sx={{ display: { xs: 'none', md: 'block' } }} height={520} />
      </Box>
    </Container>
  );
}

export default function SeasonPage() {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { hash, search } = useLocation();
  const { seasonSlug = '', eventSlug } = useParams();
  const {
    data: season,
    loading,
    error,
  } = useAsyncData(
    () => (seasonSlug ? seasonQueries.get(seasonSlug) : seasonQueries.getFeatured()),
    null,
    [seasonSlug]
  );
  const { data: seasons } = useAsyncData(seasonQueries.list, [], []);
  const university = season?.audience === 'university';
  // Team standings and their sources are already part of the season graph.
  const detailSlug = season?.audience === 'school' ? eventSlug : undefined;
  const { data: fetchedEvent, loading: eventLoading } = useAsyncData(
    () => (detailSlug ? seasonQueries.getEvent(seasonSlug, detailSlug) : Promise.resolve(null)),
    null,
    [seasonSlug, detailSlug]
  );

  const graphEvent = useMemo(
    () => season?.events.find((event) => event.slug === eventSlug),
    [eventSlug, season]
  );
  // Results on hidden regional routes can still be opened from a participant profile.
  const listedEvents =
    university && season.routes.length
      ? season.events.filter((event) => event.routeMemberships.length > 0)
      : season?.events;
  const monthGroups = season && !university ? seasonMonthGroups(season) : [];
  const navigableMonthGroups = monthGroups.filter((group) => group.key !== 'tba');
  const hashMonth = hash.startsWith('#season-month-')
    ? hash.slice('#season-month-'.length)
    : undefined;
  const defaultMonthGroup =
    navigableMonthGroups.find((group) => group.anchorKey === hashMonth) ?? navigableMonthGroups[0];
  const defaultEvent = university
    ? (listedEvents?.find((event) => event.featured) ?? listedEvents?.[0])
    : defaultMonthGroup?.events[0];
  const matchingFetchedEvent = fetchedEvent?.slug === eventSlug ? fetchedEvent : undefined;
  const selectedEvent: SeasonEvent | undefined = eventSlug
    ? (matchingFetchedEvent ?? graphEvent)
    : defaultEvent;
  const invalidEvent = Boolean(eventSlug && (university || !eventLoading) && !selectedEvent);
  const selectedRoute = season?.routes.find((route) =>
    selectedEvent?.routeMemberships.some((membership) => membership.routeCode === route.code)
  );
  const selectedMonth = eventSlug
    ? selectedEvent
      ? seasonEventMonthKey(selectedEvent)
      : undefined
    : defaultMonthGroup?.key;

  if (loading) return <PageSkeleton />;

  if (error || !season) {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 8, md: 12 } }}>
        <Alert severity="error">
          Bu mavsum ma’lumotlarini yuklab bo‘lmadi. Manzilni yoki server ulanishini tekshiring.
        </Alert>
        <Button component={RouterLink} to="/" sx={{ mt: 2 }}>
          Bosh sahifaga qaytish
        </Button>
      </Container>
    );
  }

  // Resolve the featured season before showing its timeline so selecting an event
  // does not change the season data key and temporarily replace it with a skeleton.
  if (!seasonSlug) {
    return <Navigate to={`${appRoutes.season(season.slug)}${search}${hash}`} replace />;
  }

  return (
    <>
      <Seo
        title={`${selectedEvent && eventSlug ? `${selectedEvent.title} · ` : ''}${season.title}`}
        description={selectedEvent && eventSlug ? selectedEvent.summary : season.summary}
        path={
          eventSlug ? appRoutes.seasonEvent(season.slug, eventSlug) : appRoutes.season(season.slug)
        }
      />

      <Container maxWidth="xl" sx={{ pt: { xs: 2, md: 4 }, pb: { xs: 4, md: 6 } }}>
        <SeasonSelector
          seasons={seasons}
          value={season}
          count={university ? listedEvents?.length : season.eventCount || season.events.length}
        />

        {invalidEvent && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            Bu mavsumda “{eventSlug}” nomli musobaqa topilmadi. Boshqa bosqichni tanlang.
          </Alert>
        )}

        {university ? (
          <StudentSeason
            key={selectedEvent?.id}
            season={season}
            event={selectedEvent ?? defaultEvent}
          />
        ) : (
          <Box
            sx={{
              gap: { md: 2.5, lg: 3.5 },
              display: 'grid',
              alignItems: 'start',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: '76px minmax(0, 1fr) minmax(290px, 330px)',
              },
            }}
          >
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <SeasonMonthRail groups={monthGroups} selectedMonth={selectedMonth} />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <SeasonTimeline
                season={season}
                selectedMonth={selectedMonth}
                selectedEventSlug={selectedEvent?.slug}
              />
            </Box>

            <Box
              component="aside"
              aria-label="Tanlangan musobaqa tafsilotlari"
              sx={{
                top: 20,
                p: 2.5,
                maxHeight: 'calc(100vh - 116px)',
                display: { xs: 'none', md: 'block' },
                position: 'sticky',
                overflowY: 'auto',
                bgcolor: 'background.neutral',
                borderRadius: 1.5,
              }}
            >
              {selectedEvent ? (
                <SeasonEventDetail
                  event={selectedEvent}
                  route={selectedRoute}
                  seasonSlug={season.slug}
                  compact
                />
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Batafsil ma’lumot uchun grafikdagi tugunni tanlang.
                </Typography>
              )}
            </Box>
          </Box>
        )}
      </Container>

      <Drawer
        anchor="bottom"
        open={!university && mobile && Boolean(eventSlug && selectedEvent)}
        onClose={() => navigate(appRoutes.season(season.slug))}
        slotProps={{
          paper: {
            sx: {
              px: 2.5,
              pt: 1,
              pb: 4,
              maxHeight: '88dvh',
              borderRadius: '16px 16px 0 0',
              backgroundImage: 'none',
            },
          },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Box
            sx={{
              width: 38,
              height: 4,
              ml: 'calc(50% - 19px)',
              bgcolor: 'divider',
              borderRadius: 2,
            }}
          />
          <IconButton
            aria-label="Tafsilotlarni yopish"
            onClick={() => navigate(appRoutes.season(season.slug))}
          >
            <UiIcon icon="solar:close-circle-linear" width={22} />
          </IconButton>
        </Stack>
        {selectedEvent && (
          <SeasonEventDetail event={selectedEvent} route={selectedRoute} seasonSlug={season.slug} />
        )}
      </Drawer>
    </>
  );
}
