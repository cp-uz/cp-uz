import type { VersusState } from '../../domain/versus';

import { Seo } from 'shared/ui/Seo';
import { appRoutes } from 'shared/config';
import { UiIcon } from 'shared/ui/UiIcon';
import { useAsyncData } from 'shared/hooks';
import { safeStorage } from 'shared/storage';
import { useSearchParams } from 'react-router';
import { useRef, useState, useEffect } from 'react';
import { useAuthSession, ensureAuthSession } from 'modules/auth/application';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import GlobalStyles from '@mui/material/GlobalStyles';

import { seasonQueries } from '../../application';
import { VersusCard } from '../shared/VersusCard';
import { VersusList } from '../shared/VersusList';
import { drawPair, requestedPair } from '../../domain/versus';
import { SeasonParticipantDialog } from '../shared/SeasonParticipantDialog';

const hideKey = 'cpuz.versus.hide-advice';

function Session({ initial, owner }: { initial: VersusState; owner: number | string }) {
  const { pairs } = initial;
  const [choices, setChoices] = useState(initial.choices);
  const [draw, setDraw] = useState(() => drawPair(pairs, initial.choices));
  const [params, setParams] = useSearchParams();
  const [profile, setProfile] = useState<string | null>(null);
  const [list, setList] = useState(false);
  const [hidden, setHidden] = useState(() => safeStorage.getItem(hideKey) === '1');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const visited = useRef<number[]>([]);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const count = pairs.filter(({ key }) => choices[key]).length;
  const requested = requestedPair(pairs, params.get('pair'));
  const index = requested ?? draw.index;
  const pair = pairs[index];
  const selected = pair && choices[pair.key];
  const remaining = pairs.filter(({ archived, key }) => !archived && !choices[key]).length;
  const complete = remaining === 0;

  function show(next: number, remember = true) {
    if (remember && index !== next && pair) {
      visited.current.push(index);
      setDraw({ ...draw, seen: new Set(draw.seen).add(index) });
    }
    setError('');
    setList(false);
    setParams(
      { pair: String(pairs[next].number) },
      {
        replace: true,
        preventScrollReset: true,
      }
    );
  }

  function previous() {
    const last = visited.current.pop();
    if (last !== undefined) show(last, false);
  }

  function advance(answers = choices) {
    const next = drawPair(pairs, answers, index, draw.seen);
    if (pair?.archived && !answers[pair.key]) {
      visited.current = visited.current.filter((i) => i !== index);
    } else if (pair && index !== next.index) {
      visited.current.push(index);
    }
    setError('');
    setDraw(next);
    if (params.has('pair')) {
      setParams({}, { replace: true, preventScrollReset: true });
    }
  }

  async function choose(value: string | null) {
    if (!pair || pending.current) return;
    if (value === selected) {
      advance();
      return;
    }
    pending.current = true;
    setSaving(true);
    setError('');
    try {
      const result = await seasonQueries.saveChoice(owner, {
        key: pair.key,
        selected: value,
        previous: selected ?? null,
      });
      if (!mounted.current) return;
      setChoices(result.choices);
      if (result.conflict) {
        setError('Tanlov boshqa oynada o‘zgargan. Oxirgi saqlangan tanlov ko‘rsatilmoqda.');
      } else if (value !== null || pair.archived) {
        advance(result.choices);
      }
    } catch {
      if (mounted.current) setError('Tanlov saqlanmadi. Qayta tanlab ko‘ring.');
    } finally {
      pending.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  useEffect(() => {
    if (!pair || list || profile || saving) return undefined;
    function keydown(event: KeyboardEvent) {
      if (
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.defaultPrevented ||
        document.querySelector('[role="dialog"]') ||
        (event.target instanceof HTMLElement &&
          event.target.closest('input,select,textarea,[contenteditable="true"]'))
      )
        return;
      if (event.key === '1' || event.key === '2') {
        event.preventDefault();
        void choose(event.key === '1' ? pair.left.slug : pair.right.slug);
      }
    }
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  });

  if (!pairs.length) return <Alert severity="info">Hozircha juftliklar yo‘q.</Alert>;
  return (
    <>
      {error && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      {!pair ? (
        <Stack alignItems="center" textAlign="center" sx={{ py: 8 }} spacing={2}>
          <UiIcon icon="solar:check-circle-linear" width={48} color="var(--palette-success-main)" />
          <Typography component="h1" variant="h4">
            Barcha tanlovlaringiz saqlandi
          </Typography>
          <Typography color="text.secondary">
            {count} ta juftlikni taqqosladingiz. Istalgan tanlovni o‘zgartirishingiz mumkin.
          </Typography>
          <Button variant="contained" color="primary" onClick={() => setList(true)}>
            Tanlovlarni ko‘rish
          </Button>
        </Stack>
      ) : (
        <>
          <Typography
            component="h1"
            variant="h3"
            align="center"
            sx={{
              mt: { xs: 0.75, sm: 1.5 },
              mb: { xs: 2.5, sm: 4 },
              fontSize: { xs: 22, sm: 30, md: 35 },
              letterSpacing: '-0.03em',
            }}
          >
            Kim yuqoriroq turishi kerak?
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0,1fr))',
              columnGap: { xs: 1, sm: 2.5 },
            }}
          >
            {[pair.left, pair.right].map((person, side) => (
              <VersusCard
                key={person.slug}
                person={person}
                shortcut={side + 1}
                selected={selected === person.slug}
                saving={saving}
                onOpen={() => setProfile(person.slug)}
                onChoose={() => void choose(person.slug)}
              />
            ))}
          </Box>
          <Box
            component="aside"
            sx={{
              mt: { xs: 2, sm: 2.5 },
              p: { xs: 1.5, sm: 2.5 },
              borderRadius: '15px',
              bgcolor: 'rgba(var(--palette-primary-mainChannel) / 0.075)',
            }}
          >
            <Stack direction="row" alignItems="start" spacing={{ xs: 1, sm: 1.75 }}>
              <Box
                sx={{ display: { xs: 'none', sm: 'inline-flex' }, color: 'primary.main', pt: 0.25 }}
              >
                <UiIcon icon="solar:lightbulb-linear" width={23} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="baseline"
                  spacing={1}
                >
                  <Typography
                    variant="subtitle1"
                    sx={(theme) => ({
                      color: 'primary.dark',
                      fontSize: { xs: 14, sm: 16 },
                      ...theme.applyStyles('dark', { color: 'primary.light' }),
                    })}
                  >
                    AI tavsiyasi{!hidden && ' · ' + pair.pick.name}
                  </Typography>
                  <Button
                    size="small"
                    color="primary"
                    sx={{ flexShrink: 0, minWidth: 0, p: 0.25 }}
                    aria-expanded={!hidden}
                    onClick={() => {
                      safeStorage.setItem(hideKey, hidden ? '0' : '1');
                      setHidden(!hidden);
                    }}
                  >
                    {hidden ? 'Ko‘rsatish' : 'Yashirish'}
                  </Button>
                </Stack>
                {!hidden && (
                  <Typography sx={{ mt: 0.25, fontSize: { xs: 14, sm: 15 }, lineHeight: 1.6 }}>
                    {pair.reason}
                  </Typography>
                )}
              </Box>
            </Stack>
          </Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            sx={{ mt: 2, rowGap: 1 }}
          >
            <Button
              color="inherit"
              startIcon={<UiIcon icon="solar:arrow-left-linear" width={17} />}
              disabled={saving || !visited.current.length}
              onClick={previous}
            >
              Oldingi
            </Button>
            {saving ? (
              <Typography role="status" variant="body2" color="text.secondary">
                Saqlanmoqda…
              </Typography>
            ) : selected ? (
              <Button
                color="inherit"
                size="small"
                sx={{
                  color: 'text.secondary',
                  order: { xs: 3, sm: 0 },
                  width: { xs: '100%', sm: 'auto' },
                }}
                onClick={() => void choose(null)}
                disabled={saving}
              >
                Tanlovni bekor qilish
              </Button>
            ) : (
              count > 0 && (
                <Button
                  size="small"
                  color="inherit"
                  sx={{
                    color: 'text.secondary',
                    order: { xs: 3, sm: 0 },
                    width: { xs: '100%', sm: 'auto' },
                  }}
                  onClick={() => setList(true)}
                >
                  Tanlovlar · {count}
                </Button>
              )
            )}
            <Button
              color="primary"
              endIcon={<UiIcon icon="solar:arrow-right-linear" width={17} />}
              onClick={() => advance()}
              disabled={saving || (!selected && remaining === 1)}
            >
              {complete ? 'Yakunlash' : selected ? 'Keyingisi' : 'O‘tkazib yuborish'}
            </Button>
          </Stack>
        </>
      )}
      {list && (
        <VersusList
          pairs={pairs}
          choices={choices}
          onClose={() => setList(false)}
          onSelect={show}
        />
      )}
      {profile && (
        <SeasonParticipantDialog open participantSlug={profile} onClose={() => setProfile(null)} />
      )}
    </>
  );
}

export default function VersusPage() {
  const session = useAuthSession();
  const owner = session?.user.id;
  const [retry, setRetry] = useState(0);
  const { data, loading, error } = useAsyncData(
    async () => {
      if (owner == null) {
        await ensureAuthSession();
        return null;
      }
      return seasonQueries.versus(owner);
    },
    null,
    [owner, retry]
  );

  return (
    <>
      <Seo
        title="Versus · Insonlar"
        description="Sport dasturchilari natijalarini solishtiring va har bir juftlikda kimni yuqoriroq qo‘yishingizni tanlang."
        path={appRoutes.versus}
        robots="noindex,follow"
      />
      <GlobalStyles
        styles={{
          '@media (max-width: 1100px)': {
            'body > [data-winter-extras]': { display: 'none' },
          },
        }}
      />
      <Container
        maxWidth={false}
        sx={{ maxWidth: 1024, pt: { xs: 2, sm: 3 }, pb: 6, px: { xs: 1.5, sm: 3 } }}
      >
        {error ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" onClick={() => setRetry((n) => n + 1)}>
                Qayta urinish
              </Button>
            }
          >
            Juftliklarni yuklab bo‘lmadi.
          </Alert>
        ) : loading || !data || owner == null ? (
          <Skeleton variant="rounded" height={365} />
        ) : (
          <Session key={owner} initial={data} owner={owner} />
        )}
      </Container>
    </>
  );
}
