// Shared by the browser review panel and Node production gates. Never truncate a decision queue.
export function researchEvidenceSources(project) {
  const sources = project.sources ?? [];
  const explicitResearchSources = sources.filter((source) => source.materialRole === 'research');
  if (explicitResearchSources.length > 0) return explicitResearchSources;

  const referencedIds = new Set([
    ...(project.research?.transcripts ?? []).map((segment) => segment.sourceId),
    ...(project.research?.facts ?? []).flatMap((fact) => (
      fact.kind === 'claim' ? (fact.sourceReferences ?? []).map((reference) => reference.sourceId) : []
    )),
    ...(project.research?.uncertainties ?? []).flatMap((item) => (
      (item.sourceReferences ?? []).map((reference) => reference.sourceId)
    )),
  ]);
  return sources.filter((source) => referencedIds.has(source.id));
}

export function researchReviewInputs(project) {
  const issues = [];
  const sources = researchEvidenceSources(project);
  const sourceIds = new Set(sources.map((source) => source.id));
  if (!sources.some((source) => source.processing?.status === 'completed')) {
    issues.push('没有来源完成内容理解。');
  }
  if (sources.some((source) => ['idle', 'pending', 'running'].includes(source.processing?.status))) {
    issues.push('仍有来源等待内容理解。');
  }
  const failedSourceCount = sources.filter((source) => source.processing?.status === 'failed').length;
  if (failedSourceCount > 0) issues.push(`有 ${failedSourceCount} 份来源内容理解失败，需重试或移除。`);

  const claims = (project.research?.facts ?? []).filter((fact) => (
    fact.kind === 'claim'
    && fact.reviewPriority !== 'reference'
    && (fact.sourceReferences ?? []).some((reference) => sourceIds.has(reference.sourceId))
  ));
  const requiredClaims = claims.filter((fact) => fact.reviewPriority === 'required');
  const keyClaims = requiredClaims.length > 0 ? requiredClaims : claims;
  const requiredRisks = (project.research?.uncertainties ?? []).filter((item) => (
    item.riskLevel === 'high'
    && item.reviewPriority === 'required'
    && (item.sourceReferences ?? []).some((reference) => sourceIds.has(reference.sourceId))
  ));
  return { sources, sourceIssues: issues, keyClaims, requiredRisks };
}
