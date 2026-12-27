import type { ApiSchema } from 'shared/api/generated';
import type { VersusState, VersusChoices } from '../../domain/versus';

import { authenticatedRequest } from 'modules/auth/application';
import { ApiError, InvalidApiResponseError } from 'shared/api/http';

import { pairWeight } from '../../domain/versus';
import { seasonRepository } from './season.repository.impl';

const path = '/api/v1/people/versus/';

function readChoices(payload: unknown): VersusChoices {
  if (!payload || typeof payload !== 'object' || !('choices' in payload)) {
    throw new InvalidApiResponseError();
  }
  const { choices } = payload;
  if (
    !choices ||
    typeof choices !== 'object' ||
    Array.isArray(choices) ||
    Object.entries(choices).some(
      ([key, value]) => typeof value !== 'string' || !key.split('|').includes(value)
    )
  )
    throw new InvalidApiResponseError();
  return choices as VersusChoices;
}

export const versusRepository = {
  async load(owner: number | string): Promise<VersusState> {
    const [people, data] = await Promise.all([
      seasonRepository.people(),
      authenticatedRequest<ApiSchema<'VersusState'>>(
        path,
        { cache: 'no-store', headers: { Accept: 'application/json' } },
        { expectedUserId: owner }
      ),
    ]);
    const choices = readChoices(data);
    if (!Array.isArray(data.pairs)) throw new InvalidApiResponseError();
    const peopleBySlug = new Map(
      people.map((person, index) => [person.slug, { person, rank: index + 1 }])
    );
    const pairs = data.pairs.flatMap(({ key, number, archived, a, b, pick, why }) => {
      const left = peopleBySlug.get(a);
      const right = peopleBySlug.get(b);
      if (!left || !right) return [];
      if (!key || a === b || ![a, b].includes(pick) || !why) throw new InvalidApiResponseError();
      return [
        {
          key,
          number,
          archived,
          left: left.person,
          right: right.person,
          pick: pick === a ? left.person : right.person,
          reason: why,
          weight: pairWeight(left.rank, right.rank),
        },
      ];
    });
    return { pairs, choices };
  },

  async save(owner: number | string, vote: ApiSchema<'VersusVoteRequest'>) {
    try {
      const response = await authenticatedRequest<ApiSchema<'VersusChoices'>>(
        path,
        { method: 'PUT', body: JSON.stringify(vote) },
        { expectedUserId: owner }
      );
      const choices = readChoices(response);
      if ((choices[vote.key] ?? null) !== vote.selected) throw new InvalidApiResponseError();
      return { choices, conflict: false };
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        return { choices: readChoices(error.payload), conflict: true };
      }
      throw error;
    }
  },
};
