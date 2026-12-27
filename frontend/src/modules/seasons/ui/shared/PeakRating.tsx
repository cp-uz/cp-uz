import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';

const kepTitles = new Set([
  'ritor',
  'liktor',
  'legat',
  'master',
  'magistr',
  'pretor',
  'archon',
  'malik',
  'ridwan',
]);
const abbreviations: Record<string, string> = {
  'legendary grandmaster': 'LGM',
  'international grandmaster': 'IGM',
  grandmaster: 'GM',
  'international master': 'IM',
  master: 'M',
  'candidate master': 'CM',
  expert: 'E',
  specialist: 'Specialist',
  pupil: 'Pupil',
  newbie: 'Newbie',
};

const titleColors: Record<string, string> = {
  'legendary grandmaster': '#9e1327',
  'international grandmaster': '#c71d31',
  grandmaster: '#e52936',
  'international master': '#eb8100',
  master: '#edb100',
  'candidate master': '#9333c8',
  expert: '#205bd8',
  specialist: '#089490',
  pupil: '#199348',
  newbie: '#596778',
};

type PeakRatingProps = {
  platform: string;
  value: number;
  featured?: boolean;
  title?: string;
  date?: string;
};

export function PeakRating({ platform, value, title, date, featured = false }: PeakRatingProps) {
  const rank = title?.toLowerCase() || '';
  const kepIcon =
    platform === 'KEP.uz' && kepTitles.has(rank) ? `/assets/platforms/kep/${rank}.svg` : undefined;
  const label =
    platform === 'Codeforces' || platform === 'RoboContest' || platform === 'Robocontest'
      ? abbreviations[rank] || title
      : title;
  const color = titleColors[rank] ?? '#2160c6';
  const description = `${platform} · Eng yuqori reyting ${value}${title ? ' · ' + title : ''}${date ? ' · ' + date : ''}`;
  return (
    <Tooltip title={kepIcon ? title : description} arrow>
      <Box
        component="span"
        aria-label={description}
        sx={{
          display: 'inline-flex',
          flexDirection: featured ? 'column' : 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: featured ? 0.375 : 0.75,
          fontVariantNumeric: 'tabular-nums',
          fontSize: featured ? { xs: 16, sm: 18 } : 14,
          fontWeight: 700,
          lineHeight: 1.4,
          color: 'text.primary',
        }}
      >
        {value}
        {kepIcon && (
          <Box
            component="img"
            src={kepIcon}
            alt={title}
            sx={{ width: 28, height: 26, objectFit: 'contain', flexShrink: 0 }}
          />
        )}
        {label && !kepIcon && (
          <Box
            component="span"
            sx={{
              borderRadius: '6px',
              fontSize: 11,
              lineHeight: '20px',
              fontWeight: 750,
              px: 0.875,
              minWidth: featured ? 36 : undefined,
              textAlign: 'center',
              bgcolor: color,
              color: '#fff',
              textShadow: rank.includes('master') ? '0 1px 2px rgb(0 0 0 / 24%)' : undefined,
            }}
          >
            {label}
          </Box>
        )}
      </Box>
    </Tooltip>
  );
}
