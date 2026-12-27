import type { PersonStanding } from './entities';

export type VersusPair = {
  key: string;
  number: number;
  archived?: boolean;
  left: PersonStanding;
  right: PersonStanding;
  pick: PersonStanding;
  reason: string;
  weight: number;
};

export type VersusChoices = Record<string, string>;

export type VersusState = {
  pairs: VersusPair[];
  choices: VersusChoices;
};

// Ranks are one-based positions in the curated directory. They affect exposure only.
export function pairWeight(leftRank: number, rightRank: number) {
  const priority = (rank: number) => (rank <= 10 ? 3 : rank <= 20 ? 2 : 1);
  return (priority(leftRank) + priority(rightRank)) / 2;
}

export function requestedPair(pairs: VersusPair[], requested: string | null) {
  const number = Number(requested);
  const index = pairs.findIndex((pair) => pair.number === number);
  return index < 0 ? null : index;
}

export function drawPair(
  pairs: VersusPair[],
  choices: VersusChoices,
  current = -1,
  seen: ReadonlySet<number> = new Set(),
  random = Math.random
) {
  const last = pairs[current];
  const remaining = pairs.flatMap(({ key, archived }, i) =>
    i !== current && !archived && !choices[key] ? [i] : []
  );
  if (!remaining.length) {
    return { index: last && !last.archived && !choices[last.key] ? current : pairs.length, seen };
  }

  // Revisit skips only after every other unanswered pair has had a turn.
  const visited = remaining.every((i) => seen.has(i)) ? new Set<number>() : new Set(seen);
  if (last) visited.add(current);
  const fresh = remaining.filter((i) => !visited.has(i));
  const recent = last ? [last.left.slug, last.right.slug] : [];
  const different = fresh.filter(
    (i) => !recent.includes(pairs[i].left.slug) && !recent.includes(pairs[i].right.slug)
  );
  const pool = different.length ? different : fresh;
  let ticket = random() * pool.reduce((total, i) => total + pairs[i].weight, 0);
  for (const i of pool) {
    ticket -= pairs[i].weight;
    if (ticket < 0) return { index: i, seen: visited };
  }
  return { index: pool[pool.length - 1], seen: visited };
}
