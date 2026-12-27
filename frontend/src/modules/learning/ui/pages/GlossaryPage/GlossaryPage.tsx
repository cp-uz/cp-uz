import { Seo } from 'shared/ui/Seo';
import { UiIcon } from 'shared/ui/UiIcon';
import { appRoutes } from 'shared/config';
import { useLocation } from 'react-router';
import { useMemo, useState, useEffect } from 'react';
import { useAsyncData, useDebouncedValue } from 'shared/hooks';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { GlossaryQuiz } from './GlossaryQuiz';
import { learningQueries as learningApi } from '../../../application';
import {
  normalizeSearchText,
  sortGlossaryByEnglish,
  getGlossaryDisplayLabels,
  getEnglishGlossaryInitial,
} from '../../../domain';

const letterAnchorId = (letter: string) => `lugat-harf-${normalizeSearchText(letter)}`;

export default function GlossaryPage() {
  const { hash } = useLocation();
  const { data, loading, error } = useAsyncData(learningApi.getGlossary, [], []);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const filtered = useMemo(
    () =>
      sortGlossaryByEnglish(
        data.filter((item) => {
          const matchesQuery = normalizeSearchText(
            `${item.term} ${item.english} ${item.aliases?.join(' ') ?? ''} ${item.definition}`
          ).includes(normalizeSearchText(debouncedQuery));

          return matchesQuery;
        })
      ),
    [data, debouncedQuery]
  );
  const groups = useMemo(
    () => Array.from(new Set(filtered.map((item) => getEnglishGlossaryInitial(item.english)))),
    [filtered]
  );

  const clearSearch = () => setQuery('');

  useEffect(() => {
    if (hash !== '#mini-test' || loading || !data.length) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById('mini-test')?.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [data.length, hash, loading]);

  return (
    <>
      <Seo
        title="Algoritmik atamalar lug‘ati"
        description="Sport dasturlash va algoritmlardagi atamalarning ravon o‘zbekcha izohlari."
        path={appRoutes.dictionary}
      />

      <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 5 } }}>
        <Box
          sx={{
            display: 'grid',
            alignItems: 'center',
            gap: 2,
            gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) minmax(340px, 540px)' },
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            useFlexGap
            flexWrap="wrap"
            alignItems="center"
            justifyContent={{ xs: 'space-between', md: 'flex-start' }}
          >
            <Typography component="h1" variant="h3" sx={{ letterSpacing: '-0.025em' }}>
              Atamalar lug‘ati
            </Typography>
            {data.length > 0 && (
              <Button
                component="a"
                href="#mini-test"
                color="inherit"
                variant="outlined"
                endIcon={<UiIcon icon="solar:arrow-down-linear" width={17} />}
              >
                Mini test
              </Button>
            )}
          </Stack>
          <TextField
            fullWidth
            size="small"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="O‘zbekcha yoki inglizcha qidiring"
            slotProps={{
              htmlInput: { 'aria-label': 'Atamalarni qidirish' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <UiIcon icon="solar:magnifer-linear" width={21} />
                  </InputAdornment>
                ),
                endAdornment: query ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setQuery('')}
                      aria-label="Qidiruvni tozalash"
                    >
                      <UiIcon icon="solar:close-circle-linear" width={19} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />
        </Box>
        {groups.length > 0 && (
          <Box
            component="nav"
            aria-label="Inglizcha bosh harflar"
            sx={{
              position: { md: 'sticky' },
              top: 'var(--layout-header-desktop-height)',
              zIndex: 1,
              bgcolor: 'background.default',
              mt: { xs: 2, md: 3 },
              py: 1,
              borderBlock: '1px solid',
              borderColor: 'divider',
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(auto-fit,minmax(36px,1fr))',
                sm: 'repeat(13,1fr)',
                lg: 'repeat(26,1fr)',
              },
            }}
          >
            {groups.map((group) => (
              <Button
                key={group}
                component="a"
                href={`#${letterAnchorId(group)}`}
                color="inherit"
                sx={{
                  minWidth: 0,
                  px: 0,
                  minHeight: 38,
                  fontSize: 15,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                {group}
              </Button>
            ))}
          </Box>
        )}
        {!loading && !error && (
          <Typography variant="body2" aria-live="polite" color="text.secondary" sx={{ mt: 2.5 }}>
            {filtered.length} ta {debouncedQuery ? 'natija' : 'atama'}
          </Typography>
        )}

        {loading ? (
          <Stack alignItems="center" spacing={1.5} sx={{ py: 9 }}>
            <CircularProgress size={30} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Lug‘at yuklanmoqda…
            </Typography>
          </Stack>
        ) : error ? (
          <Box sx={{ py: { xs: 7, md: 10 }, maxWidth: 560 }}>
            <UiIcon icon="solar:server-square-cloud-linear" width={36} />
            <Typography variant="h5" sx={{ mt: 2 }}>
              Lug‘atni yuklab bo‘lmadi
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
              Server bilan ulanishni tekshirib, sahifani yangilang.
            </Typography>
          </Box>
        ) : filtered.length > 0 ? (
          <Stack divider={<Divider flexItem />}>
            {groups.map((group) => (
              <Box
                component="section"
                id={letterAnchorId(group)}
                key={group}
                sx={{
                  py: { xs: 2.5, md: 3 },
                  display: 'grid',
                  gap: { xs: 1, md: 2 },
                  scrollMarginTop: { md: 100, lg: 60 },
                  gridTemplateColumns: { xs: 'minmax(0,1fr)', md: '80px minmax(0,1fr)' },
                }}
              >
                <Typography
                  component="h2"
                  variant="h3"
                  sx={{ color: 'primary.main', lineHeight: 1.1 }}
                >
                  {group}
                </Typography>
                <Stack divider={<Divider flexItem />}>
                  {filtered
                    .filter((item) => getEnglishGlossaryInitial(item.english) === group)
                    .map((item) => {
                      const labels = getGlossaryDisplayLabels(item);
                      return (
                        <Box
                          component="article"
                          key={item.english}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                              xs: 'minmax(0,1fr)',
                              sm: 'minmax(0,0.85fr) minmax(0,1.65fr)',
                            },
                            gap: { xs: 0.75, sm: 4 },
                            py: 2.25,
                            overflowWrap: 'anywhere',
                            '&:first-of-type': { pt: 0 },
                            '&:last-of-type': { pb: 0 },
                          }}
                        >
                          <Box>
                            <Typography component="h3" variant="subtitle1" lang="en">
                              {labels.primary}
                            </Typography>
                            {labels.secondary !== labels.primary && (
                              <Typography variant="body2" color="text.secondary">
                                {labels.secondary}
                              </Typography>
                            )}
                          </Box>
                          <Typography sx={{ lineHeight: 1.6, maxWidth: 760 }}>
                            {item.definition}
                          </Typography>
                        </Box>
                      );
                    })}
                </Stack>
              </Box>
            ))}
          </Stack>
        ) : (
          <Box sx={{ py: { xs: 7, md: 10 }, maxWidth: 520 }}>
            <Box sx={{ color: 'primary.main', display: 'flex' }}>
              <UiIcon icon="solar:notebook-bookmark-linear" width={36} />
            </Box>
            <Typography variant="h5" sx={{ mt: 2 }}>
              Atama topilmadi
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
              Atamani boshqacha yozib yoki so‘rovni qisqartirib ko‘ring.
            </Typography>
            <Button variant="contained" type="button" onClick={clearSearch} sx={{ mt: 3 }}>
              Qidiruvni tozalash
            </Button>
          </Box>
        )}

        {!loading && !error && data.length > 0 && <GlossaryQuiz terms={data} />}

        <Divider sx={{ mt: { xs: 4, md: 6 }, mb: 4 }} />

        <Stack
          component="aside"
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ md: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box sx={{ color: 'primary.main', display: 'flex', mt: 0.25 }}>
              <UiIcon icon="solar:chat-square-arrow-linear" width={23} />
            </Box>
            <Box>
              <Typography variant="subtitle1">Kerakli atamani topmadingizmi?</Typography>
              <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
                Atama va uni qayerda uchratganingizni yozing — tahririyat taklifni ko‘rib chiqadi.
              </Typography>
            </Box>
          </Stack>
          <Button
            component="a"
            href="https://github.com/cp-uz/cp-uz/issues"
            target="_blank"
            rel="noreferrer"
            endIcon={<UiIcon icon="solar:arrow-right-up-linear" width={18} />}
            sx={{ flexShrink: 0 }}
          >
            Atama taklif qilish
          </Button>
        </Stack>
      </Container>
    </>
  );
}
