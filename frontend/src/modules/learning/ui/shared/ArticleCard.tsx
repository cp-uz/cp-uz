import type { LearningArticle } from '../../domain';

import { UiIcon } from 'shared/ui/UiIcon';
import { Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { getArticlePath, rootCategoryIcon } from '../../domain';

type ArticleCardProps = {
  article: LearningArticle;
  compact?: boolean;
  bookmarked?: boolean;
  onBookmark?: (slug: string) => void;
};

export function ArticleCard({ article, compact, bookmarked, onBookmark }: ArticleCardProps) {
  const level = { 'Boshlang‘ich': 1, 'O‘rta': 2, Yuqori: 3 }[article.difficulty];
  const editorialStatus = article.editorialStatus ?? 'draft';
  const statusLabel = editorialStatus === 'draft' ? 'Tarjima qoralamasi' : 'Tekshiruvda';
  return (
    <Box
      component="article"
      sx={{
        display: 'grid',
        position: 'relative',
        minWidth: 0,
        gridTemplateColumns: compact ? 'minmax(0,1fr) auto' : 'minmax(0,1fr)',
        gridTemplateRows: compact ? 'auto' : '1fr auto',
        columnGap: 1.5,
        alignItems: compact ? 'center' : 'stretch',
        border: compact ? 0 : 1,
        borderBottom: 1,
        borderColor: 'divider',
        borderRadius: compact ? 0 : '16px',
        bgcolor: compact ? 'transparent' : 'background.paper',
        transition: 'border-color 160ms, box-shadow 160ms',
        ...(compact
          ? {
              py: 1.5,
              '&:hover h3': { textDecoration: 'underline', textUnderlineOffset: '4px' },
            }
          : {
              '&:hover, &:focus-within': {
                borderColor: 'primary.light',
                boxShadow: '0 6px 18px rgba(36, 91, 150, 0.08)',
              },
              '& a:hover h3, & a:focus-visible h3': { color: 'primary.main' },
            }),
      }}
    >
      <Box
        component={RouterLink}
        to={getArticlePath(article)}
        sx={{
          minWidth: 0,
          color: 'text.primary',
          textDecoration: 'none',
          overflowWrap: 'anywhere',
          display: compact ? 'grid' : 'flex',
          flexDirection: 'column',
          alignItems: compact ? 'center' : 'stretch',
          gap: compact ? { xs: 0.625, sm: 1 } : 1.5,
          gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) auto' },
          p: compact ? 0 : { xs: 2, sm: 2.5 },
          borderRadius: 'inherit',
        }}
      >
        {!compact && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.25}
            sx={{ pr: onBookmark ? 5 : 0, color: 'primary.main' }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(var(--palette-primary-mainChannel) / 0.09)',
                borderRadius: '10px',
              }}
            >
              <UiIcon icon={rootCategoryIcon(article.categoryId)} width={21} />
            </Box>
            <Typography component="span" variant="subtitle2">
              {article.category}
            </Typography>
          </Stack>
        )}
        <Box>
          <Typography component="h3" variant={compact ? 'subtitle1' : 'h6'}>
            {article.title}
          </Typography>
          {!compact && (
            <Typography
              variant="body2"
              sx={(theme) => ({
                mt: 0.75,
                color: 'text.secondary',
                ...theme.mixins.maxLine({ line: 2 }),
              })}
            >
              {article.summary}
            </Typography>
          )}
        </Box>
        <Stack
          direction="row"
          useFlexGap
          flexWrap="wrap"
          alignItems="center"
          sx={{
            gap: compact ? 0.75 : 2.25,
            mt: compact ? 0 : 'auto',
            pt: compact ? 0 : 0.5,
            color: 'text.secondary',
            fontSize: '0.8125rem',
            lineHeight: 1.6,
            ...(compact && {
              gap: { xs: 0.75, lg: 1.5 },
              textAlign: { lg: 'right' },
              '& > span': { whiteSpace: { lg: 'nowrap' } },
            }),
          }}
        >
          {compact && (
            <>
              <Box component="span" sx={{ width: { lg: 160 } }}>
                {article.category}
              </Box>
              <Box component="span" aria-hidden sx={{ display: { lg: 'none' } }}>
                ·
              </Box>
            </>
          )}
          <Stack
            component="span"
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ width: compact ? { lg: 94 } : undefined }}
          >
            {!compact && (
              <Box
                component="span"
                aria-hidden
                sx={{
                  display: 'inline-flex',
                  gap: '2px',
                  alignItems: 'end',
                  color: ['success.main', 'warning.main', 'error.main'][level - 1],
                }}
              >
                {[1, 2, 3].map((n) => (
                  <Box
                    component="span"
                    key={n}
                    sx={{
                      width: 3,
                      height: n * 4 + 1,
                      borderRadius: '2px',
                      bgcolor: n <= level ? 'currentColor' : 'divider',
                    }}
                  />
                ))}
              </Box>
            )}
            <span>{article.difficulty}</span>
          </Stack>
          {compact && (
            <Box component="span" aria-hidden sx={{ display: { lg: 'none' } }}>
              ·
            </Box>
          )}
          <Stack
            component="span"
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ fontVariantNumeric: 'tabular-nums', width: compact ? { lg: 54 } : undefined }}
          >
            {!compact && <UiIcon icon="solar:clock-circle-linear" width={16} />}
            <span>{article.readTime} daq.</span>
          </Stack>
          {editorialStatus !== 'published' && (
            <Box component="strong" sx={{ width: '100%' }}>
              {statusLabel}
            </Box>
          )}
        </Stack>
      </Box>
      {onBookmark && (
        <Tooltip title={bookmarked ? 'Saqlanganlardan olib tashlash' : 'Saqlash'}>
          <IconButton
            color={bookmarked ? 'primary' : 'default'}
            aria-pressed={Boolean(bookmarked)}
            aria-label={`${article.title} — ${bookmarked ? 'Saqlanganlardan olib tashlash' : 'Keyinroq uchun saqlash'}`}
            sx={{
              width: 40,
              height: 40,
              ...(!compact && {
                position: 'absolute',
                top: { xs: 13, sm: 17 },
                right: { xs: 10, sm: 14 },
              }),
            }}
            onClick={() => onBookmark(article.sourceId ?? article.slug)}
          >
            <UiIcon
              icon={bookmarked ? 'solar:bookmark-bold' : 'solar:bookmark-linear'}
              width={19}
            />
          </IconButton>
        </Tooltip>
      )}
      {typeof article.progress === 'number' && article.progress > 0 && article.progress < 100 && (
        <LinearProgress
          variant="determinate"
          value={article.progress}
          aria-label={`${article.progress}% o‘qilgan`}
          sx={{
            gridColumn: '1 / -1',
            mt: compact ? 1.5 : 0,
            mx: compact ? 0 : 2.5,
            mb: compact ? 0 : 1.5,
            height: 4,
            borderRadius: 1,
          }}
        />
      )}
    </Box>
  );
}
