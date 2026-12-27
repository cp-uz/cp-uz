import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';

function description(letter: string, mark: string) {
  if (mark === '.') return `${letter} · Urinish yo‘q`;
  if (mark === '+') return `${letter} · Birinchi urinishda yechildi`;
  return mark.startsWith('+')
    ? `${letter} · ${mark.slice(1)} ta xatodan so‘ng yechildi`
    : `${letter} · ${mark.slice(1)} ta urinish, yechilmadi`;
}

export function TeamProblems({ marks, compact = false }: { marks: string[]; compact?: boolean }) {
  const columns = compact || marks.length <= 7 ? marks.length : Math.ceil(marks.length / 2);
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))`,
        gap: compact ? '3px' : '5px',
        textAlign: 'center',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {marks.map((mark, index) => {
        const label = String.fromCharCode(65 + index);
        const solved = mark.startsWith('+');
        const empty = mark === '.';
        const tone = empty ? 'idle' : solved ? 'solved' : 'failed';
        const title = description(label, mark);
        return compact ? (
          <Box
            key={label}
            component="span"
            title={title}
            aria-label={title}
            role="img"
            sx={(theme) => ({
              height: 15,
              borderRadius: '3px',
              bgcolor: empty ? '#e5eaf0' : solved ? '#23ac7c' : '#f0806f',
              ...theme.applyStyles('dark', {
                bgcolor: empty ? '#394655' : solved ? '#37b98b' : '#e47a6c',
              }),
            })}
          />
        ) : (
          <Tooltip key={label} arrow title={title} enterTouchDelay={100}>
            <Box
              component="span"
              tabIndex={0}
              aria-label={title}
              data-state={tone}
              sx={(theme) => ({
                borderRadius: '8px',
                py: 0.625,
                fontSize: 12,
                fontWeight: 600,
                lineHeight: 1.4,
                bgcolor: 'action.hover',
                color: 'text.secondary',
                '&[data-state=solved]': { bgcolor: '#d3f3e4', color: '#086944' },
                '&[data-state=failed]': { bgcolor: '#ffe2dd', color: '#af372d' },
                '&:focus-visible': { outline: '2px solid', outlineOffset: 1 },
                '& strong': { display: 'block', fontSize: 13, fontWeight: 700 },
                ...theme.applyStyles('dark', {
                  '&[data-state=solved]': { bgcolor: '#153f36', color: '#85edc0' },
                  '&[data-state=failed]': { bgcolor: '#542b2b', color: '#ffb4a7' },
                }),
              })}
            >
              {label}
              <strong>{empty ? '·' : mark}</strong>
            </Box>
          </Tooltip>
        );
      })}
    </Box>
  );
}
