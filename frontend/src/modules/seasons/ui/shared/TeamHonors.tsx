import type { SeasonResult } from '../../domain';

import { UiIcon } from 'shared/ui/UiIcon';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';

import { seasonAwardPresentation } from '../../domain';

function Honor({
  label,
  advanced,
  compact,
  icon,
}: {
  label: string;
  advanced?: boolean;
  compact: boolean;
  icon?: string;
}) {
  const badge = (
    <Box
      component="span"
      role={compact ? 'img' : undefined}
      aria-label={compact ? label : undefined}
      sx={(theme) => ({
        display: 'inline-flex',
        gap: 0.875,
        alignItems: 'center',
        alignSelf: 'flex-start',
        justifyContent: 'center',
        lineHeight: 1.4,
        fontWeight: 550,
        fontSize: 13,
        color: 'text.primary',
        '& svg': { flexShrink: 0, color: advanced ? '#009669' : '#db8309' },
        ...theme.applyStyles('dark', {
          '& svg': { color: advanced ? '#67dfb0' : '#ffc655' },
        }),
      })}
    >
      {advanced ? (
        <svg
          aria-hidden="true"
          width={compact ? 17 : 18}
          height={compact ? 17 : 18}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 6 6 6-6 6m8-12 6 6-6 6" />
        </svg>
      ) : (
        <UiIcon icon={icon ?? 'solar:gift-bold'} width={18} />
      )}
      {!compact && label}
    </Box>
  );
  return compact ? (
    <Tooltip title={label} arrow>
      {badge}
    </Tooltip>
  ) : (
    badge
  );
}

export function TeamHonors({
  result,
  compact = false,
}: {
  result: SeasonResult;
  compact?: boolean;
}) {
  const award = seasonAwardPresentation(result.award);
  const qualification = result.category?.includes('yo‘llanma');
  if (!award && !(qualification || (!compact && result.category))) return null;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        flexDirection: compact ? 'row' : 'column',
        verticalAlign: 'middle',
        ml: compact ? { xs: 0.5, sm: 0 } : 0,
        flexShrink: 0,
        gap: compact ? 0.625 : 1,
        alignItems: compact ? 'center' : 'flex-start',
        mt: compact ? 0 : 1.75,
      }}
    >
      {result.category && qualification && (
        <Honor label={result.category} advanced compact={compact} />
      )}
      {award && (
        <Honor
          label={award.label}
          compact={compact}
          icon={
            award.label.includes('diplom') && !award.label.includes('mln so‘m')
              ? 'solar:diploma-bold'
              : /medal|chempioni/.test(award.label)
                ? award.icon
                : undefined
          }
        />
      )}
      {!compact && result.category && !qualification && (
        <Box component="span" sx={{ fontSize: 13, color: 'text.secondary' }}>
          {result.category}
        </Box>
      )}
    </Box>
  );
}
