import type { LearningCategory } from 'modules/learning/domain';

import { UiIcon } from 'shared/ui/UiIcon';
import { appRoutes } from 'shared/config';
import { Link as RouterLink } from 'react-router';
import { AlgorithmBackdrop } from 'shared/ui/AlgorithmVisual';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

const examples: Record<string, string> = {
  algebra: 'Tub sonlar, Evklid algoritmi, modul arifmetikasi',
  'data-structures': 'DSU, Fenwick daraxti, segment daraxti',
  'dynamic-programming': 'Ryukzak masalasi, o‘suvchi ketma-ketliklar',
  'string-processing': 'Xeshlash, prefiks funksiyasi, suffikslar massivi',
  'linear-algebra': 'Gauss usuli, determinant, matritsa rangi',
  combinatorics: 'Binomial koeffitsiyentlar, Catalan sonlari',
  'numerical-methods': 'Ikkilik qidiruv, Newton usuli, integrallash',
  geometry: 'Kesmalar, qavariq qobiq, ko‘pburchak yuzi',
  graphs: 'BFS, DFS, eng qisqa yo‘l, maksimal oqim',
  miscellaneous: 'O‘yinlar, rejalashtirish, oraliq minimumi',
};

export function HomeCategories({ rootCategories }: { rootCategories: LearningCategory[] }) {
  return (
    <Box
      component="section"
      aria-labelledby="topics-heading"
      sx={{
        position: 'relative',
        isolation: 'isolate',
        py: { xs: 7, md: 9 },
        bgcolor: 'background.neutral',
        contentVisibility: 'auto',
        containIntrinsicSize: 'auto 900px',
      }}
    >
      <AlgorithmBackdrop variant="section" />
      <Container maxWidth="xl">
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
          <Typography
            component="h2"
            id="topics-heading"
            variant="h3"
            sx={{ letterSpacing: '-0.025em' }}
          >
            Mavzular
          </Typography>
          <Button
            component={RouterLink}
            to={appRoutes.algorithms}
            sx={{ px: 0 }}
            endIcon={<UiIcon icon="solar:arrow-right-linear" width={18} />}
          >
            Barcha maqolalar
          </Button>
        </Stack>
        <Box
          sx={{
            gap: { xs: 1, sm: 2 },
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
              lg: 'repeat(5, minmax(0, 1fr))',
            },
          }}
        >
          {rootCategories.map((category) => (
            <Box
              key={category.id}
              className="cp-motion-card"
              component={RouterLink}
              to={appRoutes.algorithmCategory(category.id)}
              sx={{
                p: { xs: 1.5, sm: 2.5 },
                minWidth: 0,
                minHeight: { xs: 176, sm: 210 },
                position: 'relative',
                isolation: 'isolate',
                display: 'block',
                color: 'text.primary',
                borderRadius: 1.5,
                textDecoration: 'none',
                border: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
                transition: (theme) =>
                  theme.transitions.create(['border-color', 'box-shadow', 'transform']),
                '&:hover, &:focus-visible': {
                  borderColor: 'primary.main',
                  boxShadow: '0 4px 20px rgba(3, 111, 220, 0.08)',
                },
              }}
            >
              <AlgorithmBackdrop variant="card" topic={category.id} />
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box sx={{ display: 'flex', color: 'primary.main' }}>
                  <UiIcon icon={category.icon} width={25} />
                </Box>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {category.articleCount} maqola
                </Typography>
              </Stack>
              <Box sx={{ minWidth: 0, mt: { xs: 3, sm: 4 } }}>
                <Typography
                  component="h3"
                  variant="subtitle1"
                  sx={{ fontSize: { xs: 13, sm: 15 }, overflowWrap: 'anywhere' }}
                >
                  {category.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    mt: 0.75,
                    color: 'text.secondary',
                    fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    overflowWrap: 'anywhere',
                  }}
                >
                  {examples[category.id] ?? category.description}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
