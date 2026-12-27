import { UiIcon } from 'shared/ui/UiIcon';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { participantHighlightPresentation } from '../../domain/season-presentation';

function Achievement({ text, full }: { text: string; full: boolean }) {
  const award = participantHighlightPresentation(text);
  const longWin = !full && text.length > 44 && /\d{4} g‘olibi$/.test(text);
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        minWidth: 0,
        '@container (max-width: 354px)': { gap: 0.5, '& svg': { width: 18 } },
        ...(!full && { '@container (min-width: 460px)': { minWidth: 'calc(50% - 8px)' } }),
      }}
    >
      <Box
        component="span"
        sx={(theme) => ({
          display: 'inline-flex',
          flexShrink: 0,
          color: award.color,
          ...('darkColor' in award && theme.applyStyles('dark', { color: award.darkColor })),
        })}
      >
        <UiIcon icon={award.icon} width={21} />
      </Box>
      <Typography
        component="span"
        sx={{
          fontWeight: 550,
          fontSize: { xs: 13, sm: 14 },
          lineHeight: 1.5,
          textWrap: 'pretty',
          ...(longWin && {
            '@container (max-width: 354px)': { fontSize: 13 },
            '@container (max-width: 325px)': { fontSize: 12, letterSpacing: '-0.1px' },
          }),
        }}
      >
        {text}
      </Typography>
    </Box>
  );
}

export function ParticipantHighlights({
  highlight,
  stacked = false,
}: {
  highlight: string;
  stacked?: boolean;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: stacked ? 'column' : 'row',
        containerType: 'inline-size',
        flexGrow: 1,
        flexWrap: 'wrap',
        minWidth: 0,
        columnGap: 2,
        rowGap: 0.75,
      }}
    >
      {highlight.split(' • ').map((text) => (
        <Achievement key={text} text={text} full={stacked} />
      ))}
    </Box>
  );
}
