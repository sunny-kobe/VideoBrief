import type { ResearchFact, ShortVideoProject } from './shortVideoBrief';
import { researchReviewInputs } from '../scripts/lib/research-review.mjs';

function priorityScore(priority: ResearchFact['reviewPriority']) {
  return priority === 'required' ? 3 : priority === 'supporting' ? 2 : 1;
}

function rankByReviewValue<T extends { reviewPriority: ResearchFact['reviewPriority']; briefRelevance: number; id: string }>(
  left: T,
  right: T,
) {
  return priorityScore(right.reviewPriority) - priorityScore(left.reviewPriority)
    || right.briefRelevance - left.briefRelevance
    || left.id.localeCompare(right.id);
}

// A short prompt has a budget; the human review queue does not. Filter before budgeting.
export function narrativeFacts(project: ShortVideoProject, allowUnconfirmed = false) {
  const facts = researchReviewInputs(project).keyClaims
    .filter(fact => allowUnconfirmed ? fact.reviewStatus !== 'rejected' : fact.reviewStatus === 'confirmed')
    .sort(rankByReviewValue);
  return project.brief.targetDurationSeconds >= 180 ? facts : facts.slice(0, 12);
}

export function researchReviewSummary(project: ShortVideoProject) {
  const { sources, sourceIssues, keyClaims, requiredRisks } = researchReviewInputs(project);
  const keyFacts = keyClaims.sort(rankByReviewValue);
  const requiredUncertainties = requiredRisks.sort(rankByReviewValue);
  const pendingFacts = keyFacts.filter((fact) => fact.reviewStatus === 'proposed');
  const confirmedFacts = keyFacts.filter((fact) => fact.reviewStatus === 'confirmed');
  const unresolvedUncertainties = requiredUncertainties.filter((item) => !item.resolution.trim());
  const completedSources = sources.filter(source => source.processing.status === 'completed').length;
  const allSourcesProcessed = sourceIssues.length === 0;

  return {
    keyFacts,
    keyFactIds: new Set(keyFacts.map((fact) => fact.id)),
    requiredUncertainties,
    requiredUncertaintyIds: new Set(requiredUncertainties.map((item) => item.id)),
    pendingFacts,
    confirmedFacts,
    unresolvedUncertainties,
    completedSources,
    allSourcesProcessed,
    sourceIssues,
    ready: allSourcesProcessed
      && keyFacts.length > 0
      && pendingFacts.length === 0
      && confirmedFacts.length > 0
      && unresolvedUncertainties.length === 0,
  };
}
