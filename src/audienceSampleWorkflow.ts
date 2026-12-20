import workflowJson from '@/content/workflows/self-owned-explainer-v1/workflow.json';

export interface AudienceSampleWorkflowStage {
  id: string;
  label: string;
  gate: string;
  description: string;
}

export interface AudienceSampleReference {
  projectId: string;
  role: string;
  learning: string;
}

export interface AudienceSampleWorkflow {
  schemaVersion: 2;
  id: string;
  label: string;
  title: string;
  direction: string;
  kickoffPromptPath: string;
  playbookPath: string;
  stages: AudienceSampleWorkflowStage[];
  samples: AudienceSampleReference[];
}

function requiredText(value: unknown, field: string) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`选题流程缺少 ${field}。`);
  }
  return value.trim();
}

function uniqueValues(values: string[], field: string) {
  if (new Set(values).size !== values.length) {
    throw new Error(`选题流程的 ${field} 不能重复。`);
  }
}

export function parseAudienceSampleWorkflow(input: unknown): AudienceSampleWorkflow {
  if (!input || typeof input !== 'object') throw new Error('选题流程配置必须是对象。');
  const value = input as Record<string, unknown>;
  if (value.schemaVersion !== 2) throw new Error('选题流程只支持 schemaVersion=2。');

  const rawStages = Array.isArray(value.stages) ? value.stages : [];
  const stages = rawStages.map((stage, index) => {
    if (!stage || typeof stage !== 'object') throw new Error(`流程阶段 ${index + 1} 无效。`);
    const item = stage as Record<string, unknown>;
    return {
      id: requiredText(item.id, `stages[${index}].id`),
      label: requiredText(item.label, `stages[${index}].label`),
      gate: typeof item.gate === 'string' ? item.gate.trim() : '',
      description: requiredText(item.description, `stages[${index}].description`),
    };
  });
  if (stages.length < 2) throw new Error('选题流程至少需要两个阶段。');
  uniqueValues(stages.map((stage) => stage.id), '阶段 id');

  if (stages.at(-1)?.gate !== 'Topic Gate' || stages.slice(0, -1).some(stage => stage.gate)) {
    throw new Error('选题流程必须且只能以 Topic Gate 结束。');
  }

  if (!Array.isArray(value.samples)) throw new Error('参考样片必须是数组。');
  const rawSamples = value.samples;
  const samples = rawSamples.map((sample, index) => {
    if (!sample || typeof sample !== 'object') throw new Error(`参考样片 ${index + 1} 无效。`);
    const item = sample as Record<string, unknown>;
    return {
      projectId: requiredText(item.projectId, `samples[${index}].projectId`),
      role: requiredText(item.role, `samples[${index}].role`),
      learning: requiredText(item.learning, `samples[${index}].learning`),
    };
  });
  uniqueValues(samples.map((sample) => sample.projectId), '参考项目 id');

  const kickoffPromptPath = requiredText(value.kickoffPromptPath, 'kickoffPromptPath');
  const playbookPath = requiredText(value.playbookPath, 'playbookPath');
  if (!kickoffPromptPath.startsWith('content/workflows/')) {
    throw new Error('启动提示词必须位于 content/workflows/。');
  }
  if (!playbookPath.startsWith('docs/')) {
    throw new Error('生产手册必须位于 docs/。');
  }
  return {
    schemaVersion: 2,
    id: requiredText(value.id, 'id'),
    label: requiredText(value.label, 'label'),
    title: requiredText(value.title, 'title'),
    direction: requiredText(value.direction, 'direction'),
    kickoffPromptPath,
    playbookPath,
    stages,
    samples,
  };
}

export const audienceSampleWorkflow = parseAudienceSampleWorkflow(workflowJson);
