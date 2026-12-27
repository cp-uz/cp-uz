import type { LearningArticle } from 'modules/learning/domain';

import { useState } from 'react';
import { UiIcon } from 'shared/ui/UiIcon';
import { appRoutes } from 'shared/config';
import { Link as RouterLink } from 'react-router';
import { roadmapStages, getArticlePath, resolveStageArticles } from 'modules/learning/domain';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

const firstStages = roadmapStages.slice(0, 4);

export function HomeLearningPaths({ liveArticles }: { liveArticles: LearningArticle[] }) {
  const [selected, setSelected] = useState(firstStages[0]);
  const lessons = resolveStageArticles(selected, liveArticles);
  return (
    <Container
      component="section"
      maxWidth="xl"
      aria-labelledby="first-lessons-heading"
      sx={{ py: { xs: 4, md: 7 } }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Typography
          component="h2"
          id="first-lessons-heading"
          variant="h3"
          sx={{ letterSpacing: '-0.025em' }}
        >
          Dastlabki to‘rt bosqich
        </Typography>
        <Button
          component={RouterLink}
          to={appRoutes.roadmap}
          sx={{ px: 0 }}
          endIcon={<UiIcon icon="solar:arrow-right-linear" width={18} />}
        >
          To‘liq yo‘l xaritasi
        </Button>
      </Stack>
      <Box
        sx={{
          display: 'grid',
          alignItems: 'start',
          gap: { xs: 2, md: 6, lg: 10 },
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            md: 'minmax(300px, 0.75fr) minmax(0,1.25fr)',
          },
        }}
      >
        <TextField
          label="Bosqich"
          select
          value={selected.id}
          size="small"
          fullWidth
          sx={{ display: { md: 'none' } }}
          onChange={(e) =>
            setSelected(firstStages.find((item) => item.id === e.target.value) ?? firstStages[0])
          }
        >
          {firstStages.map((stage) => (
            <MenuItem key={stage.id} value={stage.id}>
              {stage.order}. {stage.title}
            </MenuItem>
          ))}
        </TextField>
        <Stack sx={{ display: { xs: 'none', md: 'flex' } }}>
          {firstStages.map((stage) => (
            <ListItemButton
              key={stage.id}
              selected={stage === selected}
              aria-pressed={stage === selected}
              aria-controls="stage-lessons"
              onClick={() => setSelected(stage)}
              sx={{
                py: 2,
                px: 2.5,
                gap: 2,
                borderLeft: 3,
                borderRadius: 0,
                borderColor: stage === selected ? 'primary.main' : 'divider',
                '&.Mui-selected': { bgcolor: 'rgba(var(--palette-primary-mainChannel) / 0.075)' },
              }}
            >
              <Typography variant="subtitle2" color="text.secondary">
                {String(stage.order).padStart(2, '0')}
              </Typography>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="subtitle1">{stage.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {stage.duration}
                </Typography>
              </Box>
              {stage === selected && <UiIcon icon="solar:alt-arrow-right-linear" width={18} />}
            </ListItemButton>
          ))}
        </Stack>
        <Box id="stage-lessons" aria-live="polite">
          <Stack
            direction="row"
            alignItems="baseline"
            justifyContent="space-between"
            sx={{ pb: 1.5, borderBottom: 1, borderColor: 'divider' }}
          >
            <Typography variant="subtitle2">{selected.order}-bosqich darslari</Typography>
            <Typography variant="body2" color="text.secondary">
              {selected.duration}
            </Typography>
          </Stack>
          <Stack divider={<Divider flexItem />}>
            {lessons.map((article) => (
              <Box
                key={article.sourceId ?? article.slug}
                component={RouterLink}
                to={getArticlePath(article)}
                sx={{
                  py: 1.625,
                  gap: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  '& > svg': { flexShrink: 0 },
                  color: 'text.primary',
                  textDecoration: 'none',
                  '&:hover h3': { textDecoration: 'underline', textUnderlineOffset: '4px' },
                }}
              >
                <Typography variant="subtitle1" component="h3" sx={{ flexGrow: 1 }}>
                  {article.title}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}
                >
                  {article.readTime} daq.
                </Typography>
                <UiIcon icon="solar:alt-arrow-right-linear" width={16} />
              </Box>
            ))}
          </Stack>
          {!lessons.length && (
            <Typography variant="body2" sx={{ mt: 2 }}>
              Bu bosqich darslari hozircha mavjud emas.
            </Typography>
          )}
        </Box>
      </Box>
    </Container>
  );
}
