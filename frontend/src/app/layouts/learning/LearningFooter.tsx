import { apiUrl } from 'shared/api/http';
import { UiIcon } from 'shared/ui/UiIcon';
import { BrandLogo } from 'shared/ui/BrandLogo';
import { lazy, Suspense, useState } from 'react';
import { useLocation, Link as RouterLink } from 'react-router';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { footerItems, isNavItemSelected } from './navigation-items';

const NewYear = lazy(() => import('modules/landing/pages/new-year'));

export function LearningFooter() {
  const [now] = useState(Date.now);
  const holiday =
    now >= Date.parse('2026-12-30T00:00:00+05:00') && now < Date.parse('2027-01-08T00:00:00+05:00');
  const { pathname, search } = useLocation();
  const printing = new URLSearchParams(search).get('pdf-export') === '1';
  return (
    <Box component="footer" sx={{ mt: 'auto', bgcolor: 'background.default' }}>
      <Divider />
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 } }}>
        <Box
          sx={{
            gap: 4,
            display: 'grid',
            alignItems: 'start',
            gridTemplateColumns: { xs: '1fr', md: '1.5fr 1fr 1fr' },
          }}
        >
          <Box>
            <BrandLogo />
            <Typography variant="body2" sx={{ mt: 2, maxWidth: 360, color: 'text.secondary' }}>
              Sport dasturlashni o‘zbek tilida tizimli o‘rganish uchun ochiq kutubxona.
            </Typography>
            {holiday && !printing && (
              <Suspense fallback={null}>
                <NewYear />
              </Suspense>
            )}
          </Box>
          <Stack spacing={1.25}>
            <Typography component="h2" variant="subtitle2" sx={{ color: 'text.primary' }}>
              O‘rganish
            </Typography>
            {footerItems.map((item) => {
              const selected = isNavItemSelected(pathname, item.to);
              return (
                <Button
                  key={item.to}
                  component={RouterLink}
                  to={item.to}
                  aria-current={selected ? 'page' : undefined}
                  color="inherit"
                  size="small"
                  startIcon={<UiIcon icon={item.icon} width={18} />}
                  sx={{
                    px: 0.5,
                    py: 0.625,
                    alignSelf: 'flex-start',
                    fontWeight: 400,
                    color: selected ? 'primary.main' : 'text.secondary',
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Stack>
          <Stack spacing={1.25}>
            <Typography component="h2" variant="subtitle2" sx={{ color: 'text.primary' }}>
              Loyiha
            </Typography>
            <Button
              component="a"
              href="https://github.com/cp-uz/cp-uz"
              target="_blank"
              rel="noreferrer"
              color="inherit"
              size="small"
              startIcon={<UiIcon icon="mingcute:github-line" width={18} />}
              sx={{
                px: 0.5,
                py: 0.625,
                alignSelf: 'flex-start',
                color: 'text.secondary',
                fontWeight: 400,
              }}
            >
              GitHub
            </Button>
            <Button
              component="a"
              href="https://t.me/cp_uz"
              target="_blank"
              rel="noreferrer"
              color="inherit"
              size="small"
              startIcon={<UiIcon icon="mingcute:telegram-line" width={18} />}
              sx={{
                px: 0.5,
                py: 0.625,
                alignSelf: 'flex-start',
                color: 'text.secondary',
                fontWeight: 400,
              }}
            >
              Telegram
            </Button>
            <Button
              component="a"
              href={apiUrl('/community/discord/')}
              target="_blank"
              rel="noreferrer"
              color="inherit"
              size="small"
              startIcon={<UiIcon icon="mingcute:discord-line" width={18} />}
              sx={{
                px: 0.5,
                py: 0.625,
                alignSelf: 'flex-start',
                color: 'text.secondary',
                fontWeight: 400,
              }}
            >
              Discord
            </Button>
          </Stack>
        </Box>
        <Divider sx={{ mt: 3, mb: 2 }} />
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          justifyContent="space-between"
          sx={{
            color: 'text.secondary',
            // Keep the license clear of the snowman in its default lower-right corner.
            'body:has(> canvas[data-winter-decoration][data-effect="snow"]) &': {
              pr: { xs: 7, sm: 10 },
            },
          }}
        >
          <Typography variant="caption">© {new Date().getFullYear()} cp.uz</Typography>
          <Typography variant="caption">
            Matnni ulashganda manbani ko‘rsating va{' '}
            <Link
              href="https://creativecommons.org/licenses/by-sa/4.0/deed.uz"
              target="_blank"
              rel="noreferrer"
              color="inherit"
              sx={{ whiteSpace: 'nowrap' }}
            >
              CC BY-SA 4.0
            </Link>{' '}
            litsenziyasini saqlang.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
