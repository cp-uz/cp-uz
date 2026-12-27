import type { ApiSchema } from 'shared/api/generated';
import type {
  SeasonEvent,
  SeasonDetail,
  SeasonResult,
  SeasonSource,
  SeasonSummary,
  PersonStanding,
  SeasonRelation,
  SeasonResource,
  SeasonParticipant,
  SeasonRouteMembership,
} from '../../domain';

function scoreText(value: string | null | undefined, label?: string): string | undefined {
  return (value ?? label)?.replace(/(\.\d*?[1-9])0+$|\.0+$/, '$1') || undefined;
}

export function normalizeSeasonSummary(
  dto: ApiSchema<'SeasonList'> | ApiSchema<'SeasonGraph'>
): SeasonSummary {
  return {
    id: dto.id,
    audience: dto.audience ?? 'school',
    slug: dto.slug,
    title: dto.title,
    summary: dto.summary ?? '',
    startsOn: dto.start_date,
    endsOn: dto.end_date,
    // These read-only endpoints expose published seasons only.
    status: 'published',
    verificationStatus: dto.verification_status ?? 'unverified',
    verifiedAt: dto.verified_at || undefined,
    featured: dto.is_featured ?? false,
    eventCount: 'event_count' in dto ? dto.event_count : dto.events.length,
  };
}

function normalizeRouteMembership(dto: ApiSchema<'EventRoute'>): SeasonRouteMembership {
  return {
    routeCode: dto.route_code,
    order: dto.order ?? 0,
    nodeStyle: dto.node_style ?? 'default',
    label: dto.label || undefined,
  };
}

const resourceTypes: Record<ApiSchema<'SeasonResourceTypeEnum'>, SeasonResource['type']> = {
  official_page: 'official',
  announcement: 'announcement',
  schedule: 'schedule',
  rules: 'rules',
  registration: 'registration',
  platform: 'platform',
  participants: 'participants',
  tasks: 'problems',
  editorial: 'editorial',
  scoreboard: 'scoreboard',
  results: 'results',
  photos: 'photos',
  videos: 'video',
  mirror: 'other',
  other: 'other',
};

function normalizeResource(dto: ApiSchema<'EventResource'>): SeasonResource {
  return {
    id: dto.id,
    type: resourceTypes[dto.type],
    title: dto.title,
    url: dto.url,
    official: dto.is_official ?? false,
    order: dto.order ?? 0,
  };
}

function normalizeSource(
  dto: ApiSchema<'EventSource'> | ApiSchema<'EventSourceDetail'>
): SeasonSource {
  return {
    id: dto.id,
    type: dto.type,
    title: dto.title,
    url: dto.url,
    publisher: dto.publisher || undefined,
    accessedOn: dto.accessed_on || undefined,
    primary: dto.is_primary ?? false,
    notes: 'notes' in dto ? dto.notes || undefined : undefined,
  };
}

function normalizeResult(dto: ApiSchema<'ResultEntry'>): SeasonResult {
  const participant = dto.participant;
  const team = dto.team;
  const members = team?.members ?? [];
  const roster = team?.roster
    ? team.roster
        .split(',')
        .map((item, index) => {
          const linked = members.find((member) => member.order === index)?.participant;
          return {
            name: linked?.full_name ?? item.trim(),
            slug: linked?.slug,
            photo: linked?.photo_url || undefined,
          };
        })
        .filter(({ name }) => name && !/^(?:\?|[-–]|NO COACH.*)$/i.test(name))
    : members.map(({ participant: person }) => ({
        name: person.full_name,
        slug: person.slug,
        photo: person.photo_url || undefined,
      }));
  const award = dto.award_title || dto.medal;
  return {
    id: dto.id,
    participantId: participant?.id,
    participantSlug: participant?.slug,
    participantName: participant?.full_name ?? '',
    teamName: team?.name,
    teamMembers: roster.map((member) => member.name),
    memberSlugs: roster.map((member) => member.slug),
    memberPhotos: roster.map((member) => member.photo),
    penaltySeconds: dto.penalty_seconds ?? undefined,
    problemResults: dto.problem_results ? dto.problem_results.split(' ') : undefined,
    countryCode: participant?.country_code || team?.country_code || undefined,
    school: participant?.school || team?.school || undefined,
    region: participant?.region || undefined,
    rank: dto.rank == null ? undefined : String(dto.rank),
    score: scoreText(dto.score, dto.score_label),
    award: award === 'none' ? undefined : award,
    category: dto.category || undefined,
    local: dto.is_local ?? true,
    sourceUrl: dto.result_url || undefined,
  };
}

export function normalizeStanding(dto: ApiSchema<'Standing'>): PersonStanding {
  return {
    slug: dto.slug,
    name: dto.full_name,
    photoUrl: dto.photo_url || undefined,
    school: dto.school,
    university: dto.university,
    teamName: dto.team_name,
    schoolCount: dto.school_count,
    universityCount: dto.university_count,
    medals: dto.medals,
    cfHandle: dto.cf_handle,
    cfMaxRating: dto.cf_max_rating ?? undefined,
    cfMaxTitle: dto.cf_max_title || undefined,
    cfDate: dto.cf_date ?? undefined,
    highlight: dto.highlight,
  };
}

export function normalizeSeasonParticipant(dto: ApiSchema<'ParticipantDetail'>): SeasonParticipant {
  return {
    standing: dto.standing ? normalizeStanding(dto.standing) : undefined,
    id: dto.id,
    slug: dto.slug,
    fullName: dto.full_name,
    aliases: dto.aliases,
    countryCode: dto.country_code || undefined,
    region: dto.region || undefined,
    school: dto.school || undefined,
    bio: dto.bio || undefined,
    photoUrl: dto.photo_url || undefined,
    platformAccounts: dto.platform_accounts
      .map((account) => ({
        id: account.id,
        platform: account.platform,
        platformLabel: account.platform_label,
        maxTitle: account.max_rating_title || undefined,
        ratingDate: account.rating_date ?? undefined,
        maxRating: account.max_rating ?? undefined,
        handle: account.handle,
        url: account.url,
        title: account.title || undefined,
        verified: account.is_verified ?? false,
        order: account.order ?? 0,
      }))
      .sort((left, right) => left.order - right.order),
    results: dto.season_results.map((result) => {
      const award = result.award_title || result.medal;
      return {
        id: result.id,
        eventSlug: result.event_slug,
        seasonSlug: result.season_slug,
        audience: result.audience === 'university' ? 'university' : 'school',
        teamName: result.team_name || undefined,
        university: result.university || undefined,
        eventTitle: result.event_title,
        eventShortTitle: result.event_short_title || undefined,
        eventStartDate: result.event_start_date || undefined,
        eventEndDate: result.event_end_date || undefined,
        rank: result.rank == null ? undefined : String(result.rank),
        score: scoreText(result.score, result.score_label),
        award: award === 'none' ? undefined : award,
        category: result.category || undefined,
        sourceUrl: result.result_url || undefined,
      };
    }),
  };
}

export function normalizeSeasonEvent(
  dto: ApiSchema<'EventGraph'> | ApiSchema<'EventDetail'>
): SeasonEvent {
  const startDate = dto.start_date || undefined;
  return {
    id: dto.id,
    slug: dto.slug,
    code: dto.code,
    title: dto.title,
    shortTitle: dto.short_title || dto.title,
    summary: dto.summary ?? '',
    description: dto.description ?? '',
    type: dto.type,
    status: dto.event_status ?? 'tba',
    datePrecision: dto.date_precision ?? 'tba',
    startDate,
    endDate: dto.end_date || undefined,
    dateLabel: dto.date_label ?? '',
    timezone: dto.timezone || undefined,
    monthKey: startDate?.slice(0, 7),
    location: dto.location || undefined,
    venue: dto.venue || undefined,
    mode: dto.mode || undefined,
    platform: dto.platform || undefined,
    organizer: dto.organizer || undefined,
    eligibility: dto.eligibility || undefined,
    gradeMin: dto.grade_min ?? undefined,
    gradeMax: dto.grade_max ?? undefined,
    featured: dto.is_featured ?? false,
    verificationStatus: dto.verification_status ?? 'unverified',
    verifiedAt: dto.verified_at || undefined,
    order: dto.order ?? 0,
    routeMemberships: dto.route_memberships.map(normalizeRouteMembership),
    resources: dto.resources.map(normalizeResource),
    sources: dto.sources.map(normalizeSource),
    results: dto.results.map(normalizeResult),
  };
}

function normalizeRelation(dto: ApiSchema<'EventEdge'>): SeasonRelation {
  return {
    id: dto.id,
    fromEventCode: dto.from_event_code,
    toEventCode: dto.to_event_code,
    relationType: dto.relation_type,
    routeCode: dto.route_code || undefined,
    lineStyle: dto.line_style ?? 'solid',
    label: dto.label || undefined,
  };
}

export function normalizeSeasonDetail(dto: ApiSchema<'SeasonGraph'>): SeasonDetail {
  return {
    ...normalizeSeasonSummary(dto),
    routes: dto.routes
      .map((route) => ({
        id: route.id,
        code: route.code,
        title: route.title,
        description: route.description ?? '',
        kind: route.kind,
        color: route.color ?? 'neutral',
        lineStyle: route.line_style ?? 'solid',
        icon: route.icon || undefined,
        order: route.order ?? 0,
      }))
      .sort((left, right) => left.order - right.order),
    events: dto.events.map(normalizeSeasonEvent),
    relations: dto.edges.map(normalizeRelation),
    lastVerifiedAt: dto.verified_at || undefined,
  };
}
