import type { IndependentContest, independentSchedule } from '../../domain/independent-contests';

import { appRoutes } from 'shared/config';
import { UiIcon } from 'shared/ui/UiIcon';
import { formatUzbekDate } from 'shared/lib/i18n';
import { Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { formatSeasonLabel } from '../../domain';
import { independentYears } from '../../domain/independent-contests';

export function contestDate({ startDate, endDate }: IndependentContest) {
  if (!endDate) return formatUzbekDate(startDate);
  if (startDate.slice(0, 7) === endDate.slice(0, 7)) {
    return `${Number(startDate.slice(-2))}–${formatUzbekDate(endDate)}`;
  }
  return `${formatUzbekDate(startDate)} – ${formatUzbekDate(endDate)}`;
}

type LinksProps = ReturnType<typeof independentSchedule> & { year: string };

export function IndependentLinks({ year, contests, calendar }: LinksProps) {
  const entries = [
    ...contests.map((contest) => ({
      title: contest.name,
      date: contestDate(contest),
      link: appRoutes.independentSeason(year, contest.id),
      icon: 'solar:cup-star-linear',
    })),
    ...calendar.map((event) => ({
      title: event.shortTitle,
      date:
        event.datePrecision === 'tba'
          ? 'Sana kutilmoqda'
          : event.dateLabel || formatUzbekDate(event.startDate),
      link: appRoutes.seasonEvent(year, event.slug),
      icon: 'solar:notebook-bookmark-linear',
    })),
  ];
  if (!entries.length) {
    return (
      <Stack alignItems="center" sx={{ py: 5, px: 2, textAlign: 'center' }} spacing={1.5}>
        <UiIcon icon="solar:calendar-mark-linear" width={30} color="text.secondary" />
        <Typography color="text.secondary">
          {formatSeasonLabel(year)} mavsumiga hali norasmiy musobaqalar qo‘shilmagan.
        </Typography>
        <Button
          component={RouterLink}
          to={appRoutes.independentSeason(independentYears[0])}
          endIcon={<UiIcon icon="solar:arrow-right-linear" width={16} />}
        >
          {formatSeasonLabel(independentYears[0])} mavsumini ko‘rish
        </Button>
      </Stack>
    );
  }
  return (
    <Box>
      {entries.map(({ title, date, link, icon }) => (
        <ButtonBase
          key={link}
          component={RouterLink}
          to={link}
          sx={{
            display: 'flex',
            gap: 1.5,
            textAlign: 'left',
            width: '100%',
            px: { xs: 2, sm: 2.5 },
            py: 1.75,
            '& + &': { borderTop: 1, borderColor: 'divider' },
            '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover', color: 'primary.main' },
            '& > svg': { flexShrink: 0 },
          }}
        >
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 38,
              height: 38,
              borderRadius: 1.25,
              flexShrink: 0,
              color: 'primary.main',
              bgcolor: 'background.neutral',
            }}
          >
            <UiIcon icon={icon} width={21} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2">{title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {date}
            </Typography>
          </Box>
          <UiIcon icon="solar:alt-arrow-right-linear" width={16} />
        </ButtonBase>
      ))}
    </Box>
  );
}
