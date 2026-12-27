import type { PersonStanding, SeasonParticipantResult } from './entities';

// Profile-only results outside algorithmic programming. Keep these out of CP highlights and Versus.
export const otherAchievements = [
  {
    slug: 'icpc-nazarbek-boltabayev',
    title: 'Yandex Cup 2025',
    detail: 'Frontend yo‘nalishi · 158 ball',
    rank: '1',
    source: 'https://new.contest.yandex.ru/contests/86107/leaderboard',
  },
];

function normalize(value: string) {
  return value.toLowerCase().replace(/['‘’ʻʼ`]/g, '');
}

export function findPeople(people: PersonStanding[], query: string) {
  const words = normalize(query.trim()).replace(/^@/, '').split(/\s+/);
  return people.filter((person) => {
    const text = normalize(
      [
        person.name,
        person.cfHandle,
        person.school,
        person.university,
        person.teamName,
        person.highlight,
      ].join(' ')
    );
    return words.every((word) => text.includes(word));
  });
}

// A person can represent different teams in one season. Keep their rows separate.
export function groupSeasonResults(results: SeasonParticipantResult[], fallbackSlug = '') {
  const groups = new Map<
    string,
    {
      slug: string;
      audience: SeasonParticipantResult['audience'];
      team?: string;
      rows: SeasonParticipantResult[];
    }
  >();
  for (const row of results) {
    const slug = row.seasonSlug || fallbackSlug;
    const key = JSON.stringify([slug, row.audience, row.teamName]);
    const group = groups.get(key);
    if (group) group.rows.push(row);
    else groups.set(key, { slug, audience: row.audience, team: row.teamName, rows: [row] });
  }
  return [...groups.values()];
}
