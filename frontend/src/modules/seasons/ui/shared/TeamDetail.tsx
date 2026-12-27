import type { SeasonEvent, SeasonResult } from '../../domain';

import { UiIcon } from 'shared/ui/UiIcon';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { TeamHonors } from './TeamHonors';
import { formatPenalty } from '../../domain';
import { MemberAvatar } from './MemberAvatar';
import { TeamProblems } from './TeamProblems';

export function TeamDetail({
  result,
  event,
  onClose,
  onMember,
}: {
  result: SeasonResult;
  event: SeasonEvent;
  onClose: () => void;
  onMember: (result: SeasonResult, index: number) => void;
}) {
  const timed = event.results.some((item) => (item.penaltySeconds ?? 0) % 60 !== 0);
  const marks = result.problemResults;
  const stats = [
    { label: 'O‘rin', value: result.rank },
    { label: 'Yechildi', value: result.score, total: marks?.length },
    { label: 'Jarima', value: formatPenalty(result.penaltySeconds, timed), timed },
  ];
  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        sx={{
          px: 2.5,
          pt: 2,
          pb: 1.25,
          flexShrink: 0,
        }}
      >
        <ButtonBase
          onClick={onClose}
          aria-label="Musobaqaga qaytish"
          title="Musobaqaga qaytish"
          sx={{
            gap: 1,
            textAlign: 'left',
            color: 'text.secondary',
            borderRadius: 1,
            '&:hover, &.Mui-focusVisible': { color: 'primary.main' },
          }}
        >
          <UiIcon icon="solar:arrow-left-linear" width={17} style={{ flexShrink: 0 }} />
          <Typography component="span" sx={{ fontWeight: 600, fontSize: 13, lineHeight: 1.4 }}>
            {event.title}
          </Typography>
        </ButtonBase>
        {result.sourceUrl && (
          <Tooltip title="Rasmiy jadvalni ochish" arrow>
            <Link
              href={result.sourceUrl}
              target="_blank"
              rel="noreferrer"
              underline="hover"
              aria-label="Rasmiy jadvalni ochish"
              sx={{
                display: 'inline-flex',
                gap: 0.5,
                flexShrink: 0,
                alignItems: 'center',
                fontSize: 12,
                fontWeight: 600,
                py: 0.5,
              }}
            >
              Jadval
              <UiIcon icon="solar:arrow-right-up-linear" width={15} />
            </Link>
          </Tooltip>
        )}
      </Stack>
      <Box sx={{ overflowY: 'auto', minHeight: 0, px: 2.5, pt: 0.5, pb: 2.5 }}>
        <Typography
          component="h2"
          sx={{
            fontWeight: 700,
            fontSize: 20,
            lineHeight: 1.3,
            letterSpacing: '-0.025em',
            overflowWrap: 'anywhere',
          }}
        >
          {result.teamName || result.participantName}
        </Typography>
        {result.school && result.school !== result.teamName && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ color: 'text.secondary', mt: 0.75, '& svg': { flexShrink: 0 } }}
          >
            <UiIcon icon="solar:square-academic-cap-linear" width={17} />
            <Typography sx={{ fontSize: 13, lineHeight: 1.4 }}>{result.school}</Typography>
          </Stack>
        )}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: timed ? '1fr 1fr 1.3fr' : 'repeat(3,1fr)',
            mt: 2,
            py: 1.5,
            borderBlock: '1px solid',
            borderColor: 'divider',
          }}
        >
          {stats.map((stat) => (
            <Box
              key={stat.label}
              sx={{
                textAlign: 'center',
                fontVariantNumeric: 'tabular-nums',
                '&:not(:first-of-type)': { borderLeft: 1, borderColor: 'divider' },
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="center"
                gap={0.5}
                sx={{
                  fontWeight: 650,
                  fontSize: stat.timed ? 16 : 19,
                  lineHeight: '26px',
                }}
              >
                <span>{stat.value ?? '—'}</span>
                {stat.total && stat.value != null ? (
                  <Box
                    component="span"
                    sx={{ color: 'text.secondary', fontSize: 14, fontWeight: 550 }}
                  >
                    / {stat.total}
                  </Box>
                ) : null}
              </Stack>
              <Typography variant="caption" color="text.secondary">
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>
        <TeamHonors result={result} />
        {!!result.teamMembers?.length && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" component="h3" sx={{ mb: 1, fontWeight: 700 }}>
              Jamoa a’zolari
            </Typography>
            <Stack divider={<Divider />}>
              {result.teamMembers.map((member, index) => (
                <ButtonBase
                  key={index}
                  onClick={() => onMember(result, index)}
                  sx={{
                    justifyContent: 'flex-start',
                    gap: 1.25,
                    py: 1,
                    borderRadius: 0.75,
                    textAlign: 'left',
                    '&:hover, &.Mui-focusVisible': {
                      color: 'primary.main',
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  <MemberAvatar name={member} photo={result.memberPhotos?.[index]} />
                  <Typography
                    component="span"
                    variant="body2"
                    sx={{ flex: 1, fontWeight: 500, overflowWrap: 'anywhere' }}
                  >
                    {member}
                  </Typography>
                  <UiIcon
                    icon="solar:alt-arrow-right-linear"
                    width={16}
                    style={{ opacity: 0.55 }}
                  />
                </ButtonBase>
              ))}
            </Stack>
          </Box>
        )}
        {marks && marks.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Stack
              alignItems="center"
              direction="row"
              justifyContent="space-between"
              sx={{ mb: 1.25 }}
            >
              <Typography component="h3" variant="subtitle2" sx={{ fontWeight: 700 }}>
                Masalalar
              </Typography>
              <Tooltip
                title="+ birinchi urinishda yechildi. +2 ikki xatodan so‘ng yechildi. −2 ikki urinishda yechilmadi. Nuqta urinish bo‘lmaganini bildiradi."
                arrow
                enterTouchDelay={100}
              >
                <ButtonBase
                  aria-label="Masala belgilari haqida"
                  sx={{
                    color: 'text.secondary',
                    p: 0.5,
                    my: -0.5,
                    '&:hover, &.Mui-focusVisible': { color: 'primary.main' },
                  }}
                >
                  <UiIcon icon="solar:info-circle-linear" width={17} />
                </ButtonBase>
              </Tooltip>
            </Stack>
            <TeamProblems marks={marks} />
          </Box>
        )}
      </Box>
    </>
  );
}
