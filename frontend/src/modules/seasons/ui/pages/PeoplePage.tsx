import type { PersonStanding } from '../../domain';

import { useRef } from 'react';
import { Seo } from 'shared/ui/Seo';
import { UiIcon } from 'shared/ui/UiIcon';
import { appRoutes } from 'shared/config';
import { useAsyncData } from 'shared/hooks';
import { useLocation, useNavigate, useSearchParams, Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Container from '@mui/material/Container';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { findPeople } from '../../domain';
import { seasonQueries } from '../../application';
import { PeakRating } from '../shared/PeakRating';
import { portraitStyle } from '../shared/portrait';
import { ListPagination } from '../shared/ListPagination';
import { listPage, listParams } from '../shared/list-search';
import { ParticipantHighlights } from '../shared/ParticipantHighlights';
import { SeasonParticipantDialog } from '../shared/SeasonParticipantDialog';

const pageSize = 20;

function PersonCard({ person, open }: { person: PersonStanding; open: () => void }) {
  return (
    <ButtonBase
      onClick={open}
      aria-label={person.name}
      sx={(theme) => ({
        textAlign: 'left',
        width: '100%',
        minWidth: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'space-between',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        borderRadius: '18px',
        overflow: 'hidden',
        transition: theme.transitions.create(['border-color', 'box-shadow']),
        '&:hover, &.Mui-focusVisible': {
          borderColor: 'primary.light',
          boxShadow: '0 5px 18px rgba(30,85,147,0.09)',
          '& h2, & .profile-arrow': { color: 'primary.main' },
          '& .profile-arrow': { transform: 'translateX(3px)' },
        },
        '&.Mui-focusVisible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: 2,
        },
      })}
    >
      <Box
        sx={{
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: 'auto minmax(0,1fr) auto',
          columnGap: { xs: 1.35, sm: 2 },
          rowGap: 0.5,
          px: { xs: 1.75, sm: 2.5 },
          py: { xs: 1.75, sm: 2.25 },
        }}
      >
        <Avatar
          src={person.photoUrl}
          alt=""
          slotProps={{ img: { loading: 'lazy' } }}
          sx={(theme) => ({
            width: { xs: 56, sm: 68 },
            height: { xs: 56, sm: 68 },
            fontWeight: 700,
            fontSize: { xs: 18, sm: 22 },
            color: 'primary.main',
            bgcolor: person.photoUrl
              ? '#f3f6fb'
              : 'rgba(var(--palette-primary-mainChannel) / 0.08)',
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
        <Box
          sx={{
            minWidth: 0,
            overflowWrap: 'anywhere',
            gridColumn: person.cfMaxRating == null ? '2 / -1' : undefined,
          }}
        >
          <Typography
            component="h2"
            variant="h6"
            sx={{
              fontSize: { xs: 16, sm: 18 },
              fontWeight: 700,
              lineHeight: 1.3,
              letterSpacing: '-0.015em',
            }}
          >
            {person.name}
          </Typography>
          {person.cfHandle && (
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.625 }}>
              <Box
                component="img"
                src="/assets/platforms/codeforces.png"
                alt="Codeforces"
                sx={{ width: 16, height: 16, objectFit: 'contain', flexShrink: 0 }}
              />
              <Typography
                component="span"
                variant="body2"
                sx={{ color: 'text.secondary', fontSize: { xs: 12, sm: 14 } }}
              >
                @{person.cfHandle}
              </Typography>
            </Stack>
          )}
        </Box>
        {person.cfMaxRating != null && (
          <PeakRating
            featured
            platform="Codeforces"
            value={person.cfMaxRating}
            title={person.cfMaxTitle}
            date={person.cfDate}
          />
        )}
      </Box>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={(theme) => ({
          flexGrow: 1,
          py: 1.5,
          px: { xs: 1.75, sm: 2.5 },
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'rgba(130,155,184,0.055)',
          ...theme.applyStyles('dark', { bgcolor: 'rgba(130,155,184,0.08)' }),
        })}
      >
        <ParticipantHighlights highlight={person.highlight} />
        <Box
          className="profile-arrow"
          sx={{
            color: 'text.disabled',
            display: { xs: 'none', sm: 'inline-flex' },
            transition: 'transform 140ms',
            flexShrink: 0,
          }}
        >
          <UiIcon icon="solar:alt-arrow-right-linear" width={17} />
        </Box>
      </Stack>
    </ButtonBase>
  );
}

export default function PeoplePage() {
  const { data, loading, error } = useAsyncData(seasonQueries.people, [], []);
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const person = params.get('person');
  const query = params.get('q') ?? '';
  const setQuery = (q: string) => {
    setParams(listParams(params, { q, page: null }), {
      replace: true,
      preventScrollReset: true,
      flushSync: true,
    });
  };
  const header = useRef<HTMLDivElement>(null);
  const rows = findPeople(data, query);
  const count = Math.ceil(rows.length / pageSize);
  const page = listPage(params, count);
  const start = (page - 1) * pageSize;
  return (
    <>
      <Seo
        title="Insonlar"
        description="O‘zbekiston sport dasturchilarining maktab va ICPC natijalari, Codeforces reytinglari."
        path={appRoutes.people}
      />
      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 }, pb: 6 }}>
        <Stack
          ref={header}
          tabIndex={-1}
          sx={{ mb: 3 }}
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ md: 'center' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
            <Typography variant="h3" component="h1">
              Insonlar
            </Typography>
            <Button
              component={RouterLink}
              to={appRoutes.versus}
              color="primary"
              variant="contained"
              startIcon={<UiIcon icon="lucide:swords" width={19} />}
              sx={{ px: 2, minHeight: 38, boxShadow: 'none' }}
            >
              Versus
            </Button>
          </Stack>
          <TextField
            size="small"
            type="search"
            placeholder="Ism, taxallus yoki universitet"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ width: { xs: '100%', md: 365 } }}
            slotProps={{
              htmlInput: { 'aria-label': 'Insonlarni qidirish' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <UiIcon icon="solar:magnifer-linear" width={19} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Stack>
        {loading ? (
          <Skeleton variant="rounded" height={435} />
        ) : error ? (
          <Alert severity="error">Insonlar ro‘yxatini yuklab bo‘lmadi.</Alert>
        ) : (
          <>
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(2,minmax(0,1fr))' },
              }}
            >
              {rows.slice(start, start + pageSize).map((item) => (
                <PersonCard
                  key={item.slug}
                  person={item}
                  open={() =>
                    setParams(listParams(params, { person: item.slug }), {
                      preventScrollReset: true,
                      state: { fromPeopleList: true },
                    })
                  }
                />
              ))}
            </Box>
            {!rows.length && (
              <Stack alignItems="center" sx={{ py: 5 }}>
                <Typography>Profil topilmadi.</Typography>
                <Button onClick={() => setQuery('')}>Qidiruvni tozalash</Button>
              </Stack>
            )}
            <ListPagination label="Insonlar sahifalari" page={page} count={count} header={header} />
          </>
        )}
        {person && (
          <SeasonParticipantDialog
            open
            participantSlug={person}
            onClose={() => {
              if (state?.fromPeopleList) {
                navigate(-1);
              } else {
                setParams(listParams(params, { person: null }), {
                  replace: true,
                  preventScrollReset: true,
                });
              }
            }}
          />
        )}
      </Container>
    </>
  );
}
