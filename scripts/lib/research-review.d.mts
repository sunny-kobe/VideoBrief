import type { ResearchFact, ResearchUncertainty, ShortVideoProject } from '../../src/shortVideoBrief';

export function researchEvidenceSources(project: ShortVideoProject): ShortVideoProject['sources'];
export function researchReviewInputs(project: ShortVideoProject): {
  sources: ShortVideoProject['sources'];
  sourceIssues: string[];
  keyClaims: ResearchFact[];
  requiredRisks: ResearchUncertainty[];
};
