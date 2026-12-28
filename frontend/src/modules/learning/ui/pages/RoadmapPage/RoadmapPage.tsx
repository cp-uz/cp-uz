import { Seo } from 'shared/ui/Seo';
import { UiIcon } from 'shared/ui/UiIcon';
import { appRoutes } from 'shared/config';
import { useAsyncData } from 'shared/hooks';
import { Link as RouterLink } from 'react-router';
import { getAuthSession } from 'modules/auth/application';
import { useLocalStorageList } from 'modules/engagement/application';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { learningQueries as learningApi } from '../../../application';
import { roadmapStages, getArticlePath, resolveStageArticles } from '../../../domain';

export default function RoadmapPage() {
  const { data: liveArticles, loading, error } = useAsyncData(learningApi.listArticles, [], []);
  const completed = useLocalStorageList('cpuz:completed', []);
  const stages = roadmapStages.map((stage) => {
    const lessons = resolveStageArticles(stage, liveArticles);
    const unfinished = lessons.filter(
      (article) => !completed.has(article.sourceId ?? article.slug)
    );
    return { ...stage, lessons, next: unfinished[0], count: lessons.length - unfinished.length };
  });
  const total = stages.reduce((sum, stage) => sum + stage.lessons.length, 0);
  const finished = stages.reduce((sum, stage) => sum + stage.count, 0);
  const missing = stages.reduce(
    (sum, stage) => sum + stage.articleSlugs.length - stage.lessons.length,
    0
  );
  const completion = total ? Math.round((finished / total) * 100) : 0;
  const nextLesson = stages.find((stage) => stage.next)?.next;

  return (
    <>
      <Seo
        title="O‘rganish yo‘l xaritasi"
        description="Sport dasturlash mavzulari, ularni o‘rganish tartibi va har bir bosqichdagi darslar."
        path={appRoutes.roadmap}
      />
      <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 5 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ md: 'center' }}
          justifyContent="space-between"
          spacing={2.5}
        >
          <Box>
            <Typography component="h1" variant="h3" sx={{ letterSpacing: '-0.025em' }}>
              Yo‘l xaritasi
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.75, color: 'text.secondary' }}>
              O‘qigan darsingizni belgilang. Natija{' '}
              {getAuthSession() ? 'profilingizda' : 'shu qurilmada'} saqlanadi.
            </Typography>
          </Box>
          {total > 0 && (
            <Box sx={{ width: { md: 340 } }}>
              <Stack direction="row" alignItems="baseline" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">
                  Tugallangan darslar · {finished} / {total}
                </Typography>
                <Typography variant="subtitle1">{completion}%</Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={completion}
                aria-label="Yo‘l xaritasidagi natija"
                sx={{ mt: 1, height: 5 }}
              />
            </Box>
          )}
        </Stack>
        <Divider sx={{ my: { xs: 2.5, md: 4 } }} />
        {loading && <LinearProgress aria-label="Yo‘l xaritasi yuklanmoqda" />}
        {error && (
          <Alert severity="error">
            Darslarni yuklab bo‘lmadi. Ulanishni tekshirib, sahifani yangilang.
          </Alert>
        )}
        {!loading && !error && missing > 0 && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {missing} ta dars hozircha mavjud emas.
          </Alert>
        )}
        {!loading && !error && (
          <Box
            id="bosqichlar"
            sx={{
              display: 'grid',
              alignItems: 'start',
              gap: { xs: 3, md: 5, lg: 8 },
              gridTemplateColumns: {
                xs: 'minmax(0,1fr)',
                md: '280px minmax(0,1fr)',
                lg: '310px minmax(0,1fr)',
              },
            }}
          >
            <TextField
              select
              fullWidth
              size="small"
              label="Bosqichga o‘tish"
              value=""
              sx={{ display: { md: 'none' } }}
              slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
              onChange={(event) => {
                const section = document.getElementById(event.target.value);
                section?.focus({ preventScroll: true });
                section?.scrollIntoView({ block: 'start' });
              }}
            >
              <MenuItem value="" disabled>
                {stages.length} ta bosqichdan tanlang
              </MenuItem>
              {stages.map((stage) => (
                <MenuItem key={stage.id} value={stage.id} sx={{ whiteSpace: 'normal' }}>
                  {stage.order}. {stage.title}
                </MenuItem>
              ))}
            </TextField>
            <Box
              component="nav"
              aria-label="Bosqichlar"
              sx={{
                display: { xs: 'none', md: 'block' },
                position: 'sticky',
                top: 24,
                maxHeight: 'calc(100vh - 115px)',
                overflowY: 'auto',
                pr: 3,
                borderRight: 1,
                borderColor: 'divider',
              }}
            >
              <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.secondary' }}>
                {stages.length} ta bosqich
              </Typography>
              <Stack spacing={0.25}>
                {stages.map((stage) => (
                  <Link
                    key={stage.id}
                    href={`#${stage.id}`}
                    underline="hover"
                    color="text.primary"
                    sx={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 1.5,
                      flexShrink: 0,
                      py: 1.25,
                      px: 0.5,
                      fontSize: '0.875rem',
                      textUnderlineOffset: '3px',
                      fontWeight: stage.next && stage.next === nextLesson ? 700 : 400,
                    }}
                  >
                    <Typography
                      component="span"
                      variant="body2"
                      sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}
                    >
                      {String(stage.order).padStart(2, '0')}
                    </Typography>
                    {stage.title}
                    {stage.lessons.length > 0 && !stage.next && (
                      <UiIcon icon="solar:check-circle-bold" width={16} />
                    )}
                  </Link>
                ))}
              </Stack>
              <Button
                component={RouterLink}
                to={appRoutes.algorithms}
                sx={{ px: 0, mt: 2 }}
                endIcon={<UiIcon icon="solar:arrow-right-linear" width={17} />}
              >
                Mavzular kutubxonasi
              </Button>
            </Box>
            <Stack divider={<Divider flexItem />} spacing={{ xs: 3.5, md: 5 }}>
              {stages.map((stage) => (
                <Box
                  component="article"
                  tabIndex={-1}
                  id={stage.id}
                  key={stage.id}
                  sx={{ minWidth: 0 }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={(theme) => ({
                        color: 'primary.dark',
                        ...theme.applyStyles('dark', { color: 'primary.light' }),
                      })}
                    >
                      {stage.order}-bosqich · {stage.duration}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stage.count} / {stage.lessons.length} dars
                    </Typography>
                  </Stack>
                  <Typography component="h2" variant="h4" sx={{ mt: 1, letterSpacing: '-0.02em' }}>
                    {stage.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ mt: 0.75, maxWidth: 720, color: 'text.secondary' }}
                  >
                    {stage.description}
                  </Typography>
                  {stage.prerequisiteStageIds.length > 0 && (
                    <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ mt: 1.5 }}>
                      <Typography variant="body2" color="text.secondary">
                        Avvalgi bosqichlar
                      </Typography>
                      {stage.prerequisiteStageIds.map((id) => (
                        <Link
                          key={id}
                          href={`#${id}`}
                          variant="body2"
                          underline="always"
                          color="text.primary"
                        >
                          {stages.find((item) => item.id === id)?.title}
                        </Link>
                      ))}
                    </Stack>
                  )}
                  <Box
                    component="details"
                    sx={{
                      mt: 1.25,
                      typography: 'body2',
                      '& summary': { cursor: 'pointer', fontWeight: 600, width: 'fit-content' },
                      '&[open] summary': { mb: 0.75 },
                    }}
                  >
                    <summary>Bosqich maqsadi</summary>
                    {stage.objective.replace(/^Maqsad: /, '')}
                  </Box>
                  <Stack
                    divider={<Divider flexItem />}
                    sx={{ mt: 2, borderBlock: '1px solid', borderColor: 'divider' }}
                  >
                    {stage.lessons.map((article) => {
                      const key = article.sourceId ?? article.slug;
                      const done = completed.has(key);
                      const label = done ? 'Belgini olib tashlash' : 'Tugallangan deb belgilash';
                      return (
                        <Stack
                          key={key}
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          sx={{ py: 0.5 }}
                        >
                          <Tooltip title={label}>
                            <IconButton
                              aria-label={`“${article.title}” — ${label}`}
                              aria-pressed={done}
                              color={done ? 'success' : 'default'}
                              onClick={() => completed.toggle(key)}
                              sx={{ width: 40, height: 40 }}
                            >
                              {done ? (
                                <UiIcon icon="solar:check-circle-bold" width={22} />
                              ) : (
                                <Box
                                  aria-hidden
                                  component="span"
                                  sx={{
                                    width: 18,
                                    height: 18,
                                    border: '1.5px solid',
                                    borderRadius: '50%',
                                  }}
                                />
                              )}
                            </IconButton>
                          </Tooltip>
                          <Box
                            component={RouterLink}
                            to={getArticlePath(article)}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.75,
                              minWidth: 0,
                              flexGrow: 1,
                              '& > svg': { flexShrink: 0 },
                              py: 1.25,
                              textDecoration: 'none',
                              color: 'text.primary',
                              '&:hover h3': {
                                textDecoration: 'underline',
                                textUnderlineOffset: '3px',
                              },
                            }}
                          >
                            <Typography
                              component="h3"
                              variant="subtitle1"
                              sx={{ flexGrow: 1, overflowWrap: 'anywhere' }}
                            >
                              {article.title}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ display: { xs: 'none', sm: 'block' }, flexShrink: 0 }}
                            >
                              {article.difficulty}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ minWidth: 56, textAlign: 'right', whiteSpace: 'nowrap' }}
                            >
                              {article.readTime} daq.
                            </Typography>
                            <UiIcon icon="solar:alt-arrow-right-linear" width={16} />
                          </Box>
                        </Stack>
                      );
                    })}
                  </Stack>
                  {stage.next ? (
                    <Button
                      component={RouterLink}
                      color="primary"
                      variant={stage.next === nextLesson ? 'contained' : 'text'}
                      to={getArticlePath(stage.next)}
                      endIcon={<UiIcon icon="solar:arrow-right-linear" width={18} />}
                      sx={{ mt: 2.5, minHeight: 42 }}
                    >
                      {stage.count ? 'Davom ettirish' : 'Boshlash'}
                    </Button>
                  ) : (
                    stage.lessons.length > 0 && (
                      <Typography variant="subtitle2" sx={{ mt: 2 }}>
                        Bosqich tugallandi
                      </Typography>
                    )
                  )}
                </Box>
              ))}
            </Stack>
          </Box>
        )}
      </Container>
    </>
  );
}
