import type { RoadmapStage, LearningArticle } from '../entities';

function findRoadmapArticle(articleList: LearningArticle[], slug: string) {
  const normalizeSlug = (value: string) =>
    value
      .toLocaleLowerCase('en')
      .replace(/\.html$/i, '')
      .replace(/_/g, '-');
  const target = normalizeSlug(slug);

  return articleList.find((article) => {
    const publicParts = article.publicPath?.split('/').filter(Boolean) ?? [];
    const routeParts = article.route?.split('/').filter(Boolean) ?? [];
    const sourceParts = article.sourceId?.split('--') ?? [];
    const publicSlug = publicParts[publicParts.length - 1]?.replace(/\.html$/i, '');
    const routeSlug = routeParts[routeParts.length - 1]?.replace(/\.html$/i, '');
    const sourceSlug = sourceParts[sourceParts.length - 1];

    return [article.sourceId, article.slug, publicSlug, routeSlug, sourceSlug]
      .filter((value): value is string => Boolean(value))
      .some((value) => normalizeSlug(value) === target);
  });
}

export function resolveStageArticles(stage: RoadmapStage, articles: LearningArticle[]) {
  return stage.articleSlugs.flatMap((slug) => {
    const article = findRoadmapArticle(articles, slug);
    return article ? [article] : [];
  });
}
