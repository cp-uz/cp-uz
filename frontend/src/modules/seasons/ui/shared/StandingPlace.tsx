import Box from '@mui/material/Box';

const podium: Record<string, [string, string]> = {
  '1': ['#a46a00', '#f3c561'],
  '2': ['#62748b', '#bacadd'],
  '3': ['#ab5528', '#e89a71'],
};

export function StandingPlace({ rank, labeled = false }: { rank: string; labeled?: boolean }) {
  const tone = podium[rank];
  return (
    <Box
      component="span"
      aria-label={labeled ? `${rank}-o‘rin` : undefined}
      sx={(theme) => ({
        minWidth: labeled ? undefined : 28,
        flexShrink: 0,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        fontVariantNumeric: 'tabular-nums',
        fontWeight: tone ? 700 : labeled ? 600 : 500,
        fontSize: labeled ? 15 : tone ? 17 : 14,
        color: tone?.[0] ?? (labeled ? 'text.primary' : 'text.secondary'),
        ...(labeled && {
          display: 'inline-flex',
          alignItems: 'baseline',
          gap: '2px',
          letterSpacing: '-0.02em',
        }),
        ...theme.applyStyles('dark', { color: tone?.[1] }),
      })}
    >
      {labeled && (
        <Box component="span" aria-hidden sx={{ fontSize: 13, fontWeight: 500, opacity: 0.65 }}>
          #
        </Box>
      )}
      {rank}
    </Box>
  );
}
