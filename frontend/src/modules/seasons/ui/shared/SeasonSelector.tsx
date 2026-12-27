import type { SeasonChoice, SeasonSummary } from '../../domain';

import { UiIcon } from 'shared/ui/UiIcon';
import { appRoutes } from 'shared/config';
import { useNavigate, Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Select from '@mui/material/Select';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { independentYears } from '../../domain/independent-contests';
import { seasonYear, formatSeasonLabel, seasonForAudience, verificationLabel } from '../../domain';

type SeasonSelectorProps = {
  ariaLabel?: string;
  onChange?: (choice: SeasonChoice) => void;
  seasons: SeasonSummary[];
  value: SeasonChoice;
  count?: number;
  action?: React.ReactNode;
};

const tabs = [
  { key: 'school', label: 'Maktabchilar', icon: 'solar:notebook-bookmark-linear' },
  { key: 'university', label: 'Talabalar', icon: 'solar:square-academic-cap-linear' },
  { key: 'independent', label: 'Norasmiy', icon: 'solar:cup-star-linear' },
] as const;

export function seasonPath(choice: SeasonChoice) {
  return choice.audience === 'independent'
    ? appRoutes.independentSeason(choice.slug)
    : appRoutes.season(choice.slug);
}

function SeasonAudienceSwitch({
  seasons,
  value,
  onChange,
}: Pick<SeasonSelectorProps, 'seasons' | 'value' | 'onChange'>) {
  const year = seasonYear(value.slug);
  return (
    <Box
      component="nav"
      aria-label="Musobaqa toifalari"
      sx={{
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: { xs: 'space-between', sm: 'flex-start' },
        gap: { xs: 0, sm: 3.5, md: 4 },
        width: { xs: '100%', sm: 'auto' },
      }}
    >
      {tabs.map(({ key, label, icon }) => {
        const selected = key === value.audience;
        const choice =
          key === 'independent'
            ? { audience: key, slug: year }
            : seasonForAudience(seasons, year, key);
        const props =
          onChange || !choice
            ? {
                'aria-pressed': selected,
                onClick: () => {
                  if (!selected && choice) onChange?.(choice);
                },
              }
            : {
                component: RouterLink,
                to: seasonPath(choice),
                'aria-current': selected ? ('page' as const) : undefined,
              };
        return (
          <ButtonBase
            key={key}
            {...props}
            disabled={!choice}
            title={
              choice && seasonYear(choice.slug) !== year
                ? `${label} · ${formatSeasonLabel(choice.slug)}`
                : undefined
            }
            sx={(theme) => ({
              position: 'relative',
              minHeight: { xs: 46, sm: 50 },
              gap: { xs: 0.625, sm: 1 },
              px: 0.25,
              whiteSpace: 'nowrap',
              fontSize: { xs: 13, sm: 15 },
              fontWeight: 650,
              color: selected ? 'primary.main' : 'text.secondary',
              transition: theme.transitions.create('color'),
              '&:hover': { color: 'primary.main' },
              '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: -2, borderRadius: 1 },
              '&.Mui-disabled': { opacity: 0.55 },
              '& svg': {
                width: { xs: 17, sm: 20 },
                height: 'auto',
                '@media(max-width: 359px)': { display: 'none' },
              },
              ...(selected && {
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: -1,
                  height: 3,
                  bgcolor: 'currentColor',
                  borderRadius: '3px 3px 0 0',
                },
              }),
              ...theme.applyStyles('dark', {
                color: selected ? 'primary.light' : 'text.secondary',
                '&:hover': { color: 'primary.light' },
              }),
            })}
          >
            <UiIcon icon={icon} width={20} />
            {label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}

export function SeasonSelector({
  ariaLabel = 'Olimpiada mavsumini tanlash',
  onChange,
  seasons,
  value,
  count,
  action,
}: SeasonSelectorProps) {
  const navigate = useNavigate();
  const { audience, slug } = value;
  const independent = audience === 'independent';
  const current = independent ? undefined : seasons.find((item) => item.slug === slug);
  const options = independent
    ? [
        ...new Set([
          slug,
          ...independentYears,
          ...seasons.filter((s) => s.audience === 'school').map((s) => s.slug),
        ]),
      ]
    : seasons.filter((item) => item.audience === audience).map((item) => item.slug);
  if (!options.includes(slug)) options.push(slug);
  options.sort((a, b) => seasonYear(b).localeCompare(seasonYear(a)));
  const info = [current?.summary, verificationLabel(current?.verificationStatus)]
    .filter(Boolean)
    .join(' ');
  const preview = Boolean(onChange);
  return (
    <Box component="header" sx={{ mb: { xs: 2, md: 3 } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Typography
          id={preview ? 'season-preview-title' : undefined}
          component={preview ? 'h2' : 'h1'}
          variant="h3"
          sx={{ letterSpacing: '-0.025em', '@media(max-width: 420px)': { fontSize: 22 } }}
        >
          Musobaqalar
        </Typography>
        <Select
          size="small"
          value={slug}
          inputProps={{ 'aria-label': ariaLabel }}
          startAdornment={
            <InputAdornment
              position="start"
              sx={{ color: 'text.secondary', '@media(max-width: 359px)': { display: 'none' } }}
            >
              <UiIcon icon="solar:calendar-mark-linear" width={18} />
            </InputAdornment>
          }
          onChange={(event) => {
            const next = { audience, slug: event.target.value };
            if (onChange) onChange(next);
            else navigate(seasonPath(next));
          }}
          MenuProps={{ slotProps: { paper: { sx: { maxHeight: 352 } } } }}
          sx={{
            height: 40,
            borderRadius: 1.25,
            bgcolor: 'background.paper',
            fontSize: { xs: 14, sm: 15 },
            fontWeight: 650,
            fontVariantNumeric: 'tabular-nums',
            '& .MuiSelect-select': { pr: { xs: 3.75, sm: 5 } },
          }}
        >
          {options.map((option) => (
            <MenuItem key={option} value={option}>
              {formatSeasonLabel(option)}
            </MenuItem>
          ))}
        </Select>
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          mt: { xs: 1.25, sm: 1.75 },
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <SeasonAudienceSwitch seasons={seasons} value={value} onChange={onChange} />
        {action}
        {count != null && count > 0 && (
          <Tooltip title={info} arrow>
            <Stack
              component="span"
              tabIndex={info ? 0 : undefined}
              direction="row"
              alignItems="center"
              spacing={0.75}
              sx={{
                display: { xs: 'none', sm: 'flex' },
                color: 'text.secondary',
                fontSize: 13,
                cursor: info ? 'help' : undefined,
              }}
            >
              <span>
                {count} ta{' '}
                {independent ? 'musobaqa' : audience === 'university' ? 'bosqich' : 'voqea'}
              </span>
              {info && <UiIcon icon="solar:info-circle-linear" width={16} />}
            </Stack>
          </Tooltip>
        )}
      </Stack>
    </Box>
  );
}
