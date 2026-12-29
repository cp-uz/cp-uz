import test from 'node:test';
import { drawPair, pairWeight, requestedPair } from '../src/modules/seasons/domain/versus.ts';
import {
  independentContests,
  contestSeason,
  independentYears,
  independentSchedule,
  independentStanding,
  independentSeasonForTarget,
  independentResults,
  independentSummary,
  guestEntries,
} from '../src/modules/seasons/domain/independent-contests.ts';
import {
  findPeople,
  groupSeasonResults,
  otherAchievements,
} from '../src/modules/seasons/domain/people.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  normalizeSeasonDetail,
  normalizeSeasonParticipant,
} from '../src/modules/seasons/data-access/mappers/season.mapper.ts';
import {
  findCurrentSeasonEvent,
  formatPenalty,
  formatSeasonLabel,
  seasonYear,
  formatSeasonNodeDate,
  matchesTeam,
  participantHighlightPresentation,
  seasonAwardPresentation,
  seasonEventPresentation,
  seasonForAudience,
  seasonTimelineLaneCenter,
  seasonTimelineSlotIndexes,
  shouldDeriveSeasonRouteConnections,
  sortedSeasonEvents,
} from '../src/modules/seasons/domain/season-presentation.ts';

const payload = {
  id: 'season-1',
  slug: '2026-2027',
  title: '2026–2027 mavsumi',
  summary: 'Saralashlar va xalqaro olimpiadalar.',
  start_date: '2026-09-01',
  end_date: '2027-09-19',
  verification_status: 'verified',
  verified_at: '2026-09-01T08:00:00Z',
  is_featured: true,
  routes: [
    {
      id: 'route-1',
      code: 'ioi',
      title: 'IOI yo‘nalishi',
      kind: 'selection',
      color: 'blue',
      line_style: 'solid',
      icon: 'solar:diploma-linear',
      order: 1,
    },
  ],
  events: [
    {
      id: 'event-ioi',
      code: 'G1',
      slug: 'ioi-2027',
      title: 'IOI 2027',
      short_title: 'IOI',
      type: 'international',
      event_status: 'scheduled',
      date_precision: 'range',
      start_date: '2027-09-12',
      end_date: '2027-09-19',
      order: 20,
      route_memberships: [{ route_code: 'ioi', order: 20, node_style: 'final' }],
      resources: [{ id: 1, type: 'official_page', title: 'IOI', url: 'https://ioi2027.de' }],
      sources: [],
      results: [],
    },
    {
      id: 'event-school',
      code: '1',
      slug: 'maktab-bosqichi',
      title: 'Maktab bosqichi',
      short_title: 'Maktab',
      type: 'stage',
      event_status: 'tba',
      date_precision: 'tba',
      order: 1,
      route_memberships: [{ route_code: 'ioi', order: 1, node_style: 'default' }],
      resources: [],
      sources: [],
      results: [
        {
          id: 'result-1',
          rank: 1,
          score: '493.100',
          score_label: 'A: 120.0 · B: 173.1 · C: 200',
          medal: 'gold',
          is_local: true,
          participant: {
            id: 'person-1',
            slug: 'test-ishtirokchi',
            full_name: 'Test Ishtirokchi',
            country_code: 'UZB',
            aliases: [],
          },
          team: null,
        },
        {
          id: 'result-2',
          rank: 2,
          medal: 'none',
          is_local: true,
          participant: {
            id: 'person-2',
            slug: 'medalsiz',
            full_name: 'Medalsiz Ishtirokchi',
            country_code: 'UZB',
            aliases: [],
          },
          team: null,
        },
        {
          id: 'result-3',
          rank: 3,
          medal: 'honourable_mention',
          is_local: true,
          participant: {
            id: 'person-3',
            slug: 'faxriy',
            full_name: 'Faxriy Ishtirokchi',
            country_code: 'UZB',
            aliases: [],
          },
          team: null,
        },
      ],
    },
  ],
  edges: [
    {
      id: 'edge-1',
      from_event_code: '1',
      to_event_code: 'G1',
      route_code: 'ioi',
      relation_type: 'qualifies_to',
      line_style: 'dashed',
    },
  ],
};

test('season DTO graph, resources, numeric results and edges are normalized', () => {
  const season = normalizeSeasonDetail(payload);
  assert.equal(season.slug, '2026-2027');
  assert.equal(season.routes[0].icon, 'solar:diploma-linear');
  assert.equal(season.verificationStatus, 'verified');
  assert.equal(season.events[0].resources[0].type, 'official');
  assert.equal(season.events[1].results[0].rank, '1');
  assert.equal(season.events[1].results[0].participantSlug, 'test-ishtirokchi');
  assert.equal(season.events[1].results[0].score, '493.1');
  assert.equal(season.events[1].results[1].award, undefined);
  assert.equal(season.events[1].results[2].award, 'honourable_mention');
  assert.equal(season.relations[0].fromEventCode, '1');
  assert.equal(season.relations[0].lineStyle, 'dashed');
  assert.equal(shouldDeriveSeasonRouteConnections(season, 'ioi'), false);
  assert.equal(shouldDeriveSeasonRouteConnections(season, 'training'), true);
  assert.equal(
    seasonEventPresentation(season.events[0], season.routes[0]).label,
    'Xalqaro olimpiada'
  );
  assert.equal(seasonEventPresentation(season.events[0], season.routes[0]).color, '#A87308');
  assert.equal(formatSeasonNodeDate(season.events[0]), '12–19 sen');
  assert.equal(formatSeasonNodeDate(season.events[1]), 'TBA');
});

test('compact node dates include same-month and cross-month ranges', () => {
  const season = normalizeSeasonDetail(payload);
  const event = season.events[0];
  assert.equal(
    formatSeasonNodeDate({ ...event, startDate: '2026-08-09', endDate: '2026-08-16' }),
    '9–16 avg'
  );
  assert.equal(
    formatSeasonNodeDate({ ...event, startDate: '2026-01-28', endDate: '2026-02-02' }),
    '28 yan – 2 fev'
  );
});

test('new season keeps ordered TBA stages before a dated international final', () => {
  const season = normalizeSeasonDetail(payload);
  assert.deepEqual(
    sortedSeasonEvents(season).map((event) => event.code),
    ['1', 'G1']
  );
  assert.equal(findCurrentSeasonEvent(season, new Date('2026-09-01T00:00:00Z'))?.code, '1');
});

test('events with the same start date share one timeline row while TBA stays separate', () => {
  const season = normalizeSeasonDetail(payload);
  const datedEvent = season.events[0];
  const sameDateEvent = { ...datedEvent, id: 'same-date', code: 'G2', slug: 'same-date' };
  const { slotByEvent, slotCount } = seasonTimelineSlotIndexes([
    season.events[1],
    datedEvent,
    sameDateEvent,
  ]);

  assert.equal(slotByEvent.get(datedEvent.id), slotByEvent.get(sameDateEvent.id));
  assert.notEqual(slotByEvent.get(season.events[1].id), slotByEvent.get(datedEvent.id));
  assert.equal(slotCount, 2);
});

test('timeline lanes stay centered under two- and three-route headers', () => {
  assert.deepEqual(
    [0, 1].map((index) => seasonTimelineLaneCenter(index, 2, 560)),
    [140, 420]
  );
  assert.deepEqual(
    [0, 1, 2].map((index) => seasonTimelineLaneCenter(index, 3, 600)),
    [100, 300, 500]
  );
});

test('an ended season opens its latest dated completed event instead of stale TBA', () => {
  const endedPayload = {
    ...payload,
    end_date: '2026-08-31',
    events: payload.events.map((event) =>
      event.code === 'G1'
        ? {
            ...event,
            event_status: 'completed',
            start_date: '2026-08-09',
            end_date: '2026-08-16',
          }
        : event
    ),
  };
  const season = normalizeSeasonDetail(endedPayload);
  assert.equal(findCurrentSeasonEvent(season, new Date('2026-09-01T00:00:00Z'))?.code, 'G1');
});

test('event rows have medal tooltips and participant history includes the visible award', () => {
  const detailSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonEventDetail.tsx', import.meta.url),
    'utf8'
  );
  const dialogSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/ParticipantHistory.tsx', import.meta.url),
    'utf8'
  );
  const awardSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonAwardIcon.tsx', import.meta.url),
    'utf8'
  );
  assert.match(detailSource, /sm: '38px minmax\(0, 1fr\) 24px 72px 20px'/);
  assert.match(detailSource, /fontVariantNumeric: 'tabular-nums'/);
  assert.match(
    detailSource,
    /<SeasonAwardIcon award=\{result\.award\} size=\{18\} reserveSpace \/>/
  );
  assert.match(
    dialogSource,
    /<SeasonAwardIcon award=\{award\} size=\{18\} focusable=\{false\} \/>/
  );
  assert.match(dialogSource, /\{medal\.label\}/);
  assert.match(awardSource, /<Tooltip title=\{presentation\.label\} arrow>/);
  assert.match(awardSource, /tabIndex=\{focusable \? 0 : undefined\}/);
  assert.match(awardSource, /aria-label=\{presentation\.label\}/);
  assert.doesNotMatch(detailSource, /function (?:formatAward|awardPresentation)/);
  assert.doesNotMatch(dialogSource, /function (?:awardLabel|awardColor)/);
});

test('participant dialog stays roomy while platform accounts remain compact on mobile', () => {
  const dialogSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonParticipantDialog.tsx', import.meta.url),
    'utf8'
  );

  assert.match(dialogSource, /m: \{ xs: 1\.25, sm: 2 \}/);
  assert.match(dialogSource, /width: \{ xs: 'calc\(100% - 20px\)', sm: 'calc\(100% - 32px\)' \}/);
  assert.match(dialogSource, /px: \{ xs: 2, sm: 3 \}/);
  assert.match(dialogSource, /minHeight: 56/);
  assert.match(dialogSource, /gridTemplateColumns: '28px minmax\(0, 1fr\) 14px'/);
  assert.match(
    dialogSource,
    /UZB: \{ label: 'O‘zbekiston', src: '\/assets\/countries\/uz\.svg' \}/
  );
  assert.match(dialogSource, /src=\{country\.src\}/);
  assert.match(dialogSource, /alt=\{country\.label\}/);
  assert.doesNotMatch(dialogSource, /label=\{participant\.countryCode\}/);
  assert.match(
    dialogSource,
    /const PARTICIPANT_AVATAR_FALLBACK = '\/assets\/seasons\/participants\/participant-avatar\.svg'/
  );
  assert.match(dialogSource, /src=\{participant\.photoUrl \|\| PARTICIPANT_AVATAR_FALLBACK\}/);
  assert.doesNotMatch(dialogSource, /function initials/);
});

test('honourable mentions use a diploma on cards and in result history', () => {
  const diploma = seasonAwardPresentation('honourable_mention');
  assert.equal(diploma.icon, 'solar:diploma-bold-duotone');
  assert.equal(participantHighlightPresentation('IOI 2026 · Faxriy yorliq'), diploma);
  assert.equal(participantHighlightPresentation('IOI 2024 · Faxriy e’tirof'), diploma);
  assert.equal(
    participantHighlightPresentation('IZhO 2025 · Bronza medal').icon,
    'solar:medal-ribbon-star-bold-duotone'
  );
  assert.equal(
    participantHighlightPresentation('ICPC Uzbekistan 2026 g‘olibi').icon,
    'solar:cup-star-bold-duotone'
  );
});

test('award presentation unifies medals and both honourable mention spellings', () => {
  assert.equal(seasonAwardPresentation('gold')?.label, 'Oltin medal');
  assert.equal(seasonAwardPresentation('bronze')?.label, 'Bronza medal');
  assert.equal(seasonAwardPresentation('honourable_mention')?.label, 'Faxriy e’tirof');
  assert.deepEqual(
    seasonAwardPresentation('honorable mention'),
    seasonAwardPresentation('honourable_mention')
  );
  assert.equal(seasonAwardPresentation('participation'), undefined);
  assert.equal(seasonAwardPresentation('Ishtirokchi'), undefined);
  assert.equal(seasonAwardPresentation('Maxsus sovrin')?.label, 'Maxsus sovrin');
});

test('all three views share a single season selector and year labels', () => {
  const pageSource = readFileSync(
    new URL('../src/modules/seasons/ui/pages/SeasonPage/SeasonPage.tsx', import.meta.url),
    'utf8'
  );
  const previewSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonPreview.tsx', import.meta.url),
    'utf8'
  );
  const selectorSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonSelector.tsx', import.meta.url),
    'utf8'
  );

  assert.equal(formatSeasonLabel('2025-2026'), '2025–2026');
  assert.equal(formatSeasonLabel('archive'), 'archive');
  const independentSource = readFileSync(
    new URL('../src/modules/seasons/ui/pages/IndependentPage.tsx', import.meta.url),
    'utf8'
  );
  assert.match(independentSource, /<SeasonSelector/);
  assert.match(pageSource, /<SeasonSelector/);
  assert.match(previewSource, /<SeasonSelector/);
  assert.doesNotMatch(pageSource, /<MenuItem/);
  assert.doesNotMatch(previewSource, /<MenuItem/);
  assert.match(selectorSource, /formatSeasonLabel\(option\)/);
  assert.match(selectorSource, /<SeasonAudienceSwitch/);
});

test('selected timeline nodes keep an opaque surface above route lines', () => {
  const source = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonEventNode.tsx', import.meta.url),
    'utf8'
  );
  assert.match(source, /bgcolor: theme\.vars\.palette\.background\.paper/);
  assert.match(source, /boxShadow: selected/);
  assert.doesNotMatch(source, /bgcolor: selected \? alpha/);
});

test('official and independent season finals use local brand assets', () => {
  const source = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonRouteMark.tsx', import.meta.url),
    'utf8'
  );
  assert.match(source, /G2: '\/assets\/seasons\/izho\.png'/);
  assert.match(source, /U1: '\/assets\/seasons\/vkoshp\.ico'/);
  assert.match(source, /U2: '\/assets\/seasons\/info1cup\.png'/);
});

test('season page starts from its first dated month and keeps mobile navigation compact', () => {
  const pageSource = readFileSync(
    new URL('../src/modules/seasons/ui/pages/SeasonPage/SeasonPage.tsx', import.meta.url),
    'utf8'
  );
  const timelineSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonTimeline.tsx', import.meta.url),
    'utf8'
  );
  const nodeSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonEventNode.tsx', import.meta.url),
    'utf8'
  );

  assert.doesNotMatch(pageSource, />Sport dasturlash mavsumi<\/Typography>/);
  assert.match(pageSource, /navigableMonthGroups\[0\]/);
  assert.match(timelineSource, /filter\(\(group\) => group\.key !== 'tba'\)/);
  assert.match(timelineSource, /Yo‘nalishlarni ko‘rish uchun yon tomonga suring/);
  assert.match(timelineSource, /compactTimeline \? 116 : 134/);
  assert.match(nodeSource, /const squareEventLogo = event\.code === 'G2'/);
});

test('landing preview selects a season and keeps independent contests off the main route', () => {
  const source = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonPreview.tsx', import.meta.url),
    'utf8'
  );
  assert.match(source, /Bosh sahifadagi olimpiada mavsumini tanlash/);
  assert.match(source, /route\.code\.toLocaleLowerCase\('en'\) === 'main'/);
  assert.match(source, /event\.type !== 'unofficial'/);
  assert.match(source, /event\.type !== 'training'/);
  assert.match(source, /<IndependentLinks/);
  assert.match(source, /seasonPath\(selected\)/);
  assert.match(source, /completedCount[\s\S]*?bosqich yakunlangan/);
  assert.match(source, /Sana kutilmoqda/);
  assert.doesNotMatch(source, />\s*Barcha yo‘llar\s*</);
  assert.doesNotMatch(source, /Mavsum finali/);
  assert.doesNotMatch(source, /badge: 'Keyingi'/);
  assert.doesNotMatch(source, /`Keyingi:/);
});

test('audience switches keep the year and fall back to the featured or latest season', () => {
  const school = normalizeSeasonDetail(payload);
  assert.equal(school.audience, 'school');
  const university = normalizeSeasonDetail({
    ...payload,
    slug: 'talabalar-2026-2027',
    audience: 'university',
    is_featured: false,
  });
  const archive = { ...university, slug: 'talabalar-2003-2004', startsOn: '2003-09-01' };
  const seasons = [archive, school, university];
  assert.equal(formatSeasonLabel(university.slug), '2026–2027');
  assert.equal(seasonForAudience(seasons, school.slug, 'university'), university);
  assert.equal(seasonForAudience(seasons, archive.slug, 'school'), school);
  assert.equal(seasonForAudience(seasons, '2003-2004', 'university'), archive);
  assert.equal(seasonYear(archive.slug), '2003-2004');
  assert.equal(seasonForAudience(seasons, 'missing', 'university'), university);
  assert.equal(seasonForAudience([school], school.slug, 'university'), undefined);
});

test('team standings keep zeros, attempts, precise penalties and the original roster', () => {
  const season = normalizeSeasonDetail({
    ...payload,
    audience: 'university',
    events: [
      {
        ...payload.events[0],
        is_featured: true,
        results: [
          {
            id: 'team-1',
            rank: 42,
            score: '0.000',
            penalty_seconds: 0,
            problem_results: '. -2 .',
            team: {
              name: 'Three',
              school: 'New Uzbekistan University',
              roster: 'A, Oʻrinboyeva, C',
              members: [
                {
                  order: 1,
                  participant: { full_name: 'Oʻrinboyeva', slug: 'or', photo_url: '/or.jpg' },
                },
              ],
            },
          },
          {
            id: 'team-2',
            rank: 43,
            score: null,
            score_label: '',
            problem_results: '',
            team: { name: 'No score', roster: '', members: [] },
          },
        ],
      },
    ],
  });
  assert.equal(season.events[0].featured, true);
  const [result, missing] = season.events[0].results;
  assert.equal(missing.score, undefined);
  assert.equal(missing.problemResults, undefined);
  assert.deepEqual(missing.teamMembers, []);
  assert.equal(result.score, '0');
  assert.deepEqual(result.problemResults, ['.', '-2', '.']);
  assert.deepEqual(result.teamMembers, ['A', 'Oʻrinboyeva', 'C']);
  assert.deepEqual(result.memberSlugs, [undefined, 'or', undefined]);
  assert.deepEqual(result.memberPhotos, [undefined, '/or.jpg', undefined]);
  assert.equal(matchesTeam(result, " THREE  o'rinbo"), true);
  assert.equal(matchesTeam(result, 'uzbekistan'), true);
  assert.equal(matchesTeam(result, 'NewUU'), true);
  assert.equal(
    matchesTeam({ ...result, school: 'National University of Uzbekistan' }, 'O‘zMU'),
    true
  );
  assert.equal(
    matchesTeam(
      { ...result, school: 'Tashkent University of Information Technologies' },
      'TATU Three'
    ),
    true
  );
  assert.equal(matchesTeam({ ...result, teamName: 'TUIT7', school: undefined }, 'TATU'), true);
  assert.equal(matchesTeam(result, 'TATU'), false);
  assert.equal(matchesTeam(result, 'absent'), false);
  assert.equal(formatPenalty(result.penaltySeconds, false), '0');
  assert.equal(formatPenalty(63540, false), '1059');
  assert.equal(formatPenalty(42714, true), '11:51:54');
  assert.equal(formatPenalty(undefined, true), '—');
});

test('participant profile normalizes public accounts and season results', () => {
  const participant = normalizeSeasonParticipant({
    id: 'person-1',
    slug: 'test-ishtirokchi',
    full_name: 'Test Ishtirokchi',
    country_code: 'UZB',
    aliases: [],
    bio: 'Olimpiada ishtirokchisi.',
    platform_accounts: [
      {
        id: 'account-1',
        platform: 'codeforces',
        platform_label: 'Codeforces',
        handle: 'tester',
        max_rating: 2434,
        max_rating_title: 'Grandmaster',
        rating_date: '2026-12-27',
        url: 'https://codeforces.com/profile/tester',
        is_verified: true,
      },
    ],
    season_results: [
      {
        id: 'result-1',
        event_slug: 'ioi-2026',
        event_title: 'IOI 2026',
        event_short_title: 'IOI',
        event_start_date: null,
        event_end_date: null,
        rank: 12,
        score: '303.480',
        medal: 'silver',
      },
    ],
  });

  assert.equal(participant.slug, 'test-ishtirokchi');
  assert.equal(participant.platformAccounts[0].handle, 'tester');
  assert.equal(participant.platformAccounts[0].verified, true);
  assert.equal(participant.platformAccounts[0].maxRating, 2434);
  assert.equal(participant.platformAccounts[0].maxTitle, 'Grandmaster');
  assert.equal(participant.results[0].eventSlug, 'ioi-2026');
  assert.equal(participant.results[0].score, '303.48');

  const detailSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonEventDetail.tsx', import.meta.url),
    'utf8'
  );
  const dialogSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/SeasonParticipantDialog.tsx', import.meta.url),
    'utf8'
  );
  assert.match(detailSource, /setParticipantSlug\(result\.participantSlug/);
  assert.match(dialogSource, /Platformalar/);
  assert.match(dialogSource, /assets\/platforms\/codeforces\.png/);
  const historySource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/ParticipantHistory.tsx', import.meta.url),
    'utf8'
  );
  assert.match(dialogSource, /ParticipantHistory/);
  const placeSource = readFileSync(
    new URL('../src/modules/seasons/ui/shared/StandingPlace.tsx', import.meta.url),
    'utf8'
  );
  assert.match(historySource, /<StandingPlace rank=\{rank\} labeled/);
  assert.match(placeSource, /-o‘rin/);
  assert.match(dialogSource, /PeakRating/);
  assert.doesNotMatch(dialogSource, /Umumiy ball|contestPoints|cfPoints|result\.points/);
  assert.doesNotMatch(dialogSource, /formatUzbekDate/);
  assert.match(historySource, /SeasonAwardIcon/);
  assert.match(historySource, /formatSeasonLabel/);
  assert.doesNotMatch(historySource, /mavsumidagi natijalar/);
});

test('directory search keeps manual order and does not invent accounts', () => {
  const people = [
    { name: 'O‘tkir', schoolCount: 1, universityCount: 2, highlight: 'IOI 2025' },
    { name: 'Ali', cfHandle: 'someHandle', schoolCount: 1, universityCount: 0, cfMaxRating: 2600 },
  ];
  assert.deepEqual(findPeople(people, ''), people);
  assert.deepEqual(findPeople(people, '@somehandle'), [people[1]]);
  assert.deepEqual(findPeople(people, "O'tkir IOI"), [people[0]]);
});

test('Versus uses the directory order for odds and keeps direct pair links stable', () => {
  const pairs = [
    { key: 'a|b', weight: pairWeight(1, 10) },
    { key: 'c|d', weight: pairWeight(11, 20) },
    { key: 'e|f', weight: pairWeight(21, 51) },
  ].map(({ key, weight }, i) => ({
    key,
    weight,
    number: i + 1,
    left: { slug: key[0] },
    right: { slug: key[2] },
  }));
  assert.equal(pairWeight(24, 2), pairWeight(2, 24));
  assert.equal(pairWeight(2, 24), 2);
  const draws = Array.from(
    { length: 60 },
    (_, i) => drawPair(pairs, {}, -1, new Set(), () => (i + 0.5) / 60).index
  );
  assert.deepEqual(
    pairs.map((_, i) => draws.filter((n) => n === i).length),
    [30, 20, 10]
  );
  assert.equal(requestedPair(pairs, '2'), 1);
  assert.equal(requestedPair(pairs.slice(1), '2'), 0);
  assert.equal(requestedPair(pairs.slice(1), '1'), null);
  assert.equal(drawPair([{ ...pairs[0], archived: true }], {}).index, 1);
  for (const bad of ['4', '2.5', '0', '-1', null, 'abc'])
    assert.equal(requestedPair(pairs, bad), null);
});

test('Versus rotates skips, avoids back-to-back contestants and never draws saved pairs', () => {
  const pairs = ['a|b', 'a|c', 'd|e', 'f|g'].map((key) => ({
    key,
    left: { slug: key[0] },
    right: { slug: key[2] },
    weight: 1,
  }));
  const choices = { 'f|g': 'g' };
  const first = drawPair(pairs, choices, -1, new Set(), () => 0);
  const second = drawPair(pairs, choices, first.index, first.seen, () => 0);
  const third = drawPair(pairs, choices, second.index, second.seen, () => 0);
  assert.deepEqual([first.index, second.index, third.index], [0, 2, 1]);
  assert.equal(drawPair(pairs, choices, third.index, third.seen).index, 2);
  choices['d|e'] = 'd';
  assert.equal(drawPair(pairs, choices, 1, third.seen).index, 0);
  choices['a|b'] = 'a';
  assert.equal(drawPair(pairs, choices, 1).index, 1);
  choices['a|c'] = 'c';
  assert.equal(drawPair(pairs, choices, 1).index, pairs.length);
  assert.equal(drawPair([], {}).index, 0);
});

test('Nazarbek’s Frontend title belongs only to his profile, outside CP results and Versus', () => {
  const slug = 'icpc-nazarbek-boltabayev';
  const { people } = JSON.parse(
    readFileSync(new URL('../../content/seasons/people.json', import.meta.url), 'utf8')
  );
  const pairs = JSON.parse(
    readFileSync(new URL('../../backend/apps/seasons/versus_pairs.json', import.meta.url), 'utf8')
  );
  const title = otherAchievements.find(
    (row) => row.slug === slug && row.title === 'Yandex Cup 2025'
  );
  assert.ok(title);
  assert.equal(title.rank, '1');
  assert.match(title.detail, /Frontend/);
  assert.match(title.source, /86107\/leaderboard$/);
  assert.doesNotMatch(people[slug].highlight, /Yandex Cup 2025|Frontend/i);
  assert.ok(independentResults(slug).every(({ contest }) => contest.source !== title.source));
  for (const pair of pairs.filter(({ a, b }) => a === slug || b === slug)) {
    assert.doesNotMatch(pair.why, /Yandex Cup 2025|Frontend/i);
  }
});

test('independent summaries separate prize, team and overall rank from division results', () => {
  const summary = (slug, id) => {
    const { contest, result } = independentResults(slug).find((row) => row.contest.id === id);
    return independentSummary(contest, result);
  };
  const nomination = summary('mardon-hazratov', 'kep-junior-2024');
  assert.equal(nomination.nomination, 'Tasodifiy sovrin');
  assert.equal(nomination.rank, '6');
  assert.equal(nomination.overallOnly, true);
  assert.equal(nomination.penalty, '472 daq.');
  assert.equal(nomination.context, '');
  const rayxona = summary('rayxona-sanakulova', 'revo-cup-2026');
  assert.equal(rayxona.nomination, 'Eng yaxshi qiz ishtirokchi');
  assert.equal(rayxona.rank, '10');
  assert.equal(rayxona.overallOnly, false);
  assert.equal(rayxona.solved, '7 ta masala');
  assert.equal(rayxona.penalty, '237 daq.');
  assert.equal(rayxona.prize, '2 mln so‘m');
  const marathon = summary('icpc-akmal-ashirmatov', 'it-marafon-2022');
  assert.equal(marathon.team, 'Awesome Team');
  assert.equal(marathon.prize, 'Jamoaga 9 mln so‘m');
  assert.equal(marathon.solved, '7 ta masala');
  assert.equal(marathon.penalty, '546 daq.');
  const online = summary('icpc-nazarbek-boltabayev', 'respublika-onlayn-2020');
  assert.equal(online.rank, '2');
  assert.equal(online.overallOnly, false);
  assert.equal(online.context, 'Talabalar · Umumiy 3-o‘rin');
  assert.equal(summary('asilbek-sunnatov', 'kep-junior-2024').context, 'Kattalar · 10–11-sinf');
});

test('participant history groups only results with the same season, team and audience', () => {
  const row = {
    seasonSlug: 'talabalar-2026-2027',
    audience: 'university',
    teamName: 'Attack',
    id: 1,
  };
  const rows = [
    row,
    { ...row, id: 2 },
    { ...row, id: 3, teamName: 'DASH' },
    { ...row, id: 4, seasonSlug: 'talabalar-2025-2026' },
    { id: 5, audience: 'school' },
  ];
  const groups = groupSeasonResults(rows, '2026-2027');
  assert.deepEqual(
    groups.map((group) => group.rows.map((item) => item.id)),
    [[1, 2], [3], [4], [5]]
  );
  assert.equal(groups[3].slug, '2026-2027');
});

test('VKOShP 2026 uses ministry medals with NERC ranks and diplomas', () => {
  function results(year, suffix = '') {
    const path = `../../content/seasons/${year}-${year + 1}/events/vkoshp-${year}${suffix}.json`;
    return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')).results;
  }
  const final = results(2026);
  const qualified = results(2026, '-internet-saralashi').slice(0, 3);
  assert.deepEqual(final.map((row) => [row.rank, row.score, row.penalty_seconds / 60]), [
    [20, 8, 1329],
    [65, 6, 471],
    [97, 6, 650],
  ]);
  assert.deepEqual(final.map((row) => row.medal), ['gold', 'silver', 'silver']);
  assert.ok(final.every((row) => !row.award_title));
  assert.equal(final[0].category, 'NERC · I darajali diplom');
  for (const row of final.slice(1)) {
    assert.equal(row.category, 'NERC · III darajali diplom');
  }
  const members = (row) => row.team.members.map((member) => member.participant).sort();
  assert.equal(new Set(final.flatMap(members)).size, 9);
  for (const row of final) {
    assert.ok(qualified.some((entry) => members(entry).join() === members(row).join()));
    const marks = row.problem_results.split(' ');
    assert.equal(marks.length, 12);
    assert.equal(marks.filter((mark) => mark.startsWith('+')).length, row.score);
  }
  const [show] = results(2022);
  assert.equal(show.rank, 77);
  assert.ok(members(show).includes('asilbek-sunnatov'));
  assert.equal(show.award_title, 'III darajali diplom');
  assert.match(show.category, /Maktab.*bronza medal/);
  assert.equal(results(2017)[0].award_title, 'III darajali diplom');
});

test('standings separate prizes from scores without repeating profile-only labels', () => {
  const revo = independentContests.find((item) => item.id === 'revo-cup-2026');
  const winner = independentStanding(revo.results[0]);
  assert.equal(winner.solved, '11 ta masala');
  assert.equal(winner.penalty, '487 daq.');
  assert.equal(winner.prize, '30 mln so‘m');
  assert.equal(winner.nomination, 'First Blood');
  assert.equal(winner.notes, '');
  const team = independentContests.find((item) => item.id === 'it-marafon-2022');
  assert.equal(independentStanding(team.results[0]).prize, '15 mln so‘m');
  assert.equal(independentSummary(team, team.results[0]).prize, 'Jamoaga 15 mln so‘m');
  const other = independentStanding({ name: 'A', detail: 'TATU · 7 ta masala' });
  assert.equal(other.notes, 'TATU');
  assert.equal(other.penalty, undefined);
  assert.equal(other.prize, undefined);
});

test('IZhO 2022 uses overall ranks and keeps tied scores together', () => {
  const { results } = JSON.parse(
    readFileSync(new URL('../../content/seasons/2021-2022/events/izho-2022.json', import.meta.url), 'utf8')
  );
  assert.equal(results.length, 18);
  assert.deepEqual(
    results.slice(0, 5).map((r) => [r.participant, r.rank, r.score]),
    [
      ['dilshodbek-xojayev', 75, 165],
      ['icpc-svyatoslav-kim', 192, 77],
      ['husanboy-mansuraliyev', 226, 53],
      ['azamat-rustamov', 255, 37],
      ['asilbek-sunnatov', 256, 35],
    ]
  );
  assert.equal(results[0].medal, 'silver');
  assert.equal(results.filter((row) => row.medal !== 'none').length, 1);
  assert.deepEqual(results.filter((r) => r.score === 9).map((r) => r.rank), [282, 282]);
});

test('InfO(1)Cup ranks are published and Khayyam awards have no inferred scores', () => {
  const results = (season, slug) => JSON.parse(
    readFileSync(new URL(`../../content/seasons/${season}/events/${slug}.json`, import.meta.url), 'utf8')
  ).results;
  const cup = results('2024-2025', 'info1cup-2025');
  assert.deepEqual(cup.map((row) => [row.rank, row.score, row.medal]), [
    [27, 231, 'silver'], [32, 221, 'silver'], [85, 137, 'bronze'], [88, 135, 'bronze'],
  ]);
  const khayyam = results('2025-2026', 'khimio-tj-2025');
  assert.deepEqual(khayyam.map((row) => row.medal), ['gold', 'gold', 'silver', 'honourable_mention']);
  assert.ok(khayyam.every((row) => row.rank == null && row.score == null));
  const maqsud = independentResults('maqsud-baxriddinov');
  assert.equal(maqsud.find(({ contest }) => contest.id === 'dg-contest-2023').result.place, '3');
  assert.equal(maqsud.find(({ contest }) => contest.id === 'it-marafon-2021').result.place, '2');
  assert.equal(maqsud.find(({ contest }) => contest.id === 'respublika-onlayn-2020').result.place, '1');
});

test('MSITF programming results link only named winners to profiles', () => {
  const winner = (slug) =>
    independentResults(slug).find(({ contest }) => contest.id === 'msitf-2025')?.result;
  assert.equal(winner('shohruh-rahmatillayev').place, '1');
  assert.equal(winner('icpc-davlatbek-mirokilov').place, '2');
  const festival = independentSchedule('2023-2024').contests.find((c) => c.id === 'msitf-2024');
  const school = festival.results.filter((row) => row.division === 'O‘quvchilar');
  assert.deepEqual(school.map((row) => [row.place, row.name]), [
    ['1', 'Asilbek Sunnatov'],
    ['2', 'Javohir Toshtemirov'],
    ['3', 'Anasxon Komilov'],
  ]);
  assert.equal(school[1].prize, '20 mln so‘mlik vaucher');
  for (const slug of ['asilbek-sunnatov', 'javohir-toshtemirov']) {
    assert.ok(independentResults(slug).some(({ contest }) => contest.id === festival.id));
  }
  const [tatu, newuu, adu] = festival.results.filter((row) => row.division === 'Talabalar');
  assert.equal(tatu.place, '2');
  assert.equal(tatu.people, undefined);
  assert.equal(newuu.place, '3');
  assert.equal(newuu.prize, '10 mln so‘mlik vaucher');
  assert.deepEqual(newuu.people, ['azamat-rustamov']);
  const victory = independentResults('azamat-rustamov').find((r) => r.contest.id === 'newuu-2022');
  assert.equal(victory.result.place, '1');
  assert.ok(adu.nomination);
  assert.equal(adu.place, undefined);
});

test('archive links use selected profiles and each division keeps its own podium', () => {
  const directory = JSON.parse(
    readFileSync(new URL('../../content/seasons/people.json', import.meta.url), 'utf8')
  );
  assert.equal(
    new Set(independentContests.map((contest) => contest.id)).size,
    independentContests.length
  );
  for (const contest of independentContests) {
    assert.ok(contest.source.startsWith('https://'));
    for (const result of contest.results) {
      for (const slug of result.people ?? []) assert.ok(directory.people[slug], slug);
      if (result.members) assert.ok(result.members.length >= (result.people?.length ?? 0));
    }
  }
  const robo = independentContests.find((c) => c.id === 'robo-coders-2019');
  assert.equal(robo.results.filter((result) => result.place).length, 9);
  const youngest = independentResults('behruz-azam').find(({ contest }) => contest === robo);
  assert.equal(youngest.result.nomination, 'Eng yosh dasturchi');
  assert.equal(youngest.result.place, undefined);
  for (const division of ['16–20 yosh', '21–25 yosh', '26–30 yosh']) {
    assert.deepEqual(
      robo.results.filter((row) => row.division === division).map((row) => row.place),
      ['1', '2', '3']
    );
  }
  const marafon = independentContests.find((c) => c.id === 'it-marafon-2022');
  assert.equal(marafon.team, true);
  assert.deepEqual(
    marafon.results.map(({ place, name, prize }) => [place, name, prize]),
    [
      ['1', 'MimCpAs', '15 mln so‘m'],
      ['2', 'AlgoExperts', '12 mln so‘m'],
      ['3', 'Awesome Team', '9 mln so‘m'],
    ]
  );
  const sunnat = independentResults('icpc-sunatullo-hojiyev');
  const online = independentResults('icpc-nazarbek-boltabayev').find(
    ({ contest }) => contest.id === 'respublika-onlayn-2020'
  );
  assert.equal(online.result.place, '2');
  assert.equal(online.contest.name, 'Davlat inspeksiyasining onlayn musobaqasi 2020');
  assert.equal(online.result.division, 'Talabalar');
  assert.match(online.result.detail, /Umumiy 3-o‘rin/);
  assert.equal(independentSeasonForTarget(online.contest.id), '2019-2020');
  const asadullo = independentResults('icpc-asadullo-ganiev');
  const tuit = asadullo.find(({ contest }) => contest.id === 'tuit-open-2018');
  assert.equal(tuit.result.division, 'Litsey va kollejlar');
  assert.equal(tuit.result.place, '2');
  assert.equal(independentSeasonForTarget('westminster-open-spring-2019'), '2018-2019');
  assert.equal(asadullo.find(({ contest }) => contest.id === 'rucode-3-2021').result.place, '12');
  const kbtu = independentResults('muhammadayubxon-erkinov').find(
    ({ contest }) => contest.id === 'kbtu-open-fall-2026'
  );
  assert.equal(kbtu.result.place, '3');
  const podium = independentContests.find(({ id }) => id === 'robo-coders-2026');
  assert.deepEqual(
    podium.results.map(({ place, people }) => [place, people[0]]),
    [
      ['1', 'icpc-davlatbek-mirokilov'],
      ['2', 'husanboy-mansuraliyev'],
      ['3', 'ravshan-rahmiddinov'],
    ]
  );
  const kep = (slug) =>
    independentResults(slug)
      .filter(({ contest }) => contest.id === 'kep-junior-2024')
      .map(({ result }) => [result.division, result.place, result.prize]);
  assert.deepEqual(kep('asilbek-sunnatov'), [['Kattalar · 10–11-sinf', '1', '4 mln so‘m']]);
  assert.deepEqual(kep('timur-kadirbergenov'), [
    ['Yosh toifa · 5–9-sinf', '1', '3 mln so‘m'],
    ['Arena', '2', '1 mln so‘m'],
  ]);
  assert.deepEqual(kep('humoyun-abduraufov'), [['Yosh toifa · 5–9-sinf', '2', '2 mln so‘m']]);
  assert.equal(sunnat.find(({ contest }) => contest.id === robo.id).result.place, '2');
  assert.equal(guestEntries.find((g) => g.slug === 'icpc-ildar-yalalov').rank, 6);
  assert.equal(
    independentResults('shohruh-rahmatillayev').find(
      ({ contest }) => contest.id === 'it-park-code-cup-2026'
    ).result.place,
    '1'
  );
});

test('new profiles keep personal prizes, team results and qualifying places separate', () => {
  const bobosher = independentResults('bobosher-musurmonov');
  const get = (id) => bobosher.find(({ contest }) => contest.id === id).result;
  const kazan = get('kelajak-oyinlari-2024');
  assert.equal(kazan.place, undefined);
  assert.equal(kazan.prize, '4 500 AQSH dollari');
  assert.equal(kazan.detail, '946 ball');
  assert.equal(get('rtrm-cup-2024-students').name, 'B-Force');
  assert.equal(get('it-marafon-2024-1').place, '12');
  assert.equal(get('revo-cup-2026').nomination, 'Eng yaxshi yechim');
  const ninja = independentResults('ismoilmirzo-inoyatov').find(
    ({ contest }) => contest.id === 'ninja-it-contest-2024'
  );
  assert.equal(ninja.result.place, '6');
});

test('the archive includes tournament qualifiers and excludes regular platform rounds', () => {
  const results = independentResults('dilyorbek-valijonov');
  const place = (id) => results.find(({ contest }) => contest.id === id)?.result.place;
  assert.equal(place('rtrm-cup-2024-saralash'), '1');
  assert.equal(place('ninja-it-contest-2024-saralash-1'), '1');
  assert.equal(place('ninja-it-contest-2024'), undefined);
  assert.equal(place('robocontest-weekly-3'), undefined);
  assert.equal(independentSeasonForTarget('robocontest-weekly-3'), undefined);
  for (const contest of independentContests) {
    assert.doesNotMatch(contest.name, /\b(weekly|monthly|daily)\b|\bround\s*#\d+/i);
  }
  assert.equal(independentSeasonForTarget('rtrm-cup-2024-saralash'), '2023-2024');
});

test('regional team results link the roster of each stage and preserve overall places', () => {
  const row = (slug, id) =>
    independentResults(slug).find(({ contest }) => contest.id === id)?.result;
  const shavkat = 'icpc-shavkat-aminov';
  const murodjon = 'icpc-murodjon-davronov';
  const qudrat = 'icpc-qudrat-ibadullayev';
  const islom = 'icpc-islom-iskandarov';
  for (const slug of [shavkat, murodjon, qudrat]) {
    assert.equal(row(slug, 'pottosin-2017-saralash').place, '55');
    const final = row(slug, 'pottosin-2017');
    assert.equal(final.place, '39');
    assert.match(final.detail, /44-o‘rin.*24-o‘rin.*1029/);
  }
  assert.equal(independentSeasonForTarget('pottosin-2017'), '2017-2018');
  assert.equal(row(islom, 'pottosin-2017'), undefined);
  assert.equal(row(islom, 'pottosin-2016-saralash').place, '144');
  assert.equal(row(murodjon, 'pottosin-2016-saralash').place, '186–187');
  assert.equal(row(islom, 'tatu-filiallar-2017').place, '1');
  assert.equal(row(murodjon, 'tatu-filiallar-2017').place, '3');
  assert.equal(row('icpc-sirojiddin-abdukarimov', 'bsuir-open-2017').place, '43');
  assert.equal(row('icpc-sunatullo-hojiyev', 'bsuir-open-2017'), undefined);
  assert.equal(row(murodjon, 'bsuir-open-2019-yarim-final').place, '70');
  assert.equal(row(qudrat, 'bsuir-open-2019-yarim-final'), undefined);
  assert.equal(row('icpc-akmal-ashirmatov', 'pottosin-2022').place, '20');
});

test('unofficial contests use the September boundary and preserve old contest links', () => {
  assert.equal(contestSeason('2026-08-31'), '2025-2026');
  assert.equal(contestSeason('2026-09-01'), '2026-2027');
  assert.equal(independentSeasonForTarget('kep-junior-2024'), '2023-2024');
  assert.equal(independentSeasonForTarget('robo-coders-2019'), '2018-2019');
  assert.equal(independentSeasonForTarget('unknown'), undefined);
  assert.deepEqual(
    independentSchedule('2025-2026').contests.map((c) => c.id),
    ['it-park-code-cup-2026', 'robo-coders-2026', 'kbtu-open-fall-2025']
  );
  assert.deepEqual(independentSchedule('2003-2004').contests, []);
  const all = independentYears.flatMap((year) => independentSchedule(year).contests);
  assert.equal(all.length, independentContests.length);
  assert.deepEqual(new Set(all), new Set(independentContests));
  const { contests, calendar } = independentSchedule('2026-2027', [
    { type: 'unofficial', slug: 'revo-cup-2026' },
    { type: 'unofficial', slug: 'vkoshp-2026' },
    { type: 'stage', slug: 'ioi' },
  ]);
  assert.deepEqual(
    contests.map((c) => c.id),
    ['revo-cup-2026', 'kbtu-open-fall-2026']
  );
  assert.deepEqual(
    calendar.map((c) => c.slug),
    ['vkoshp-2026']
  );
});
