import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { audienceSampleWorkflow as workflow, parseAudienceSampleWorkflow } from '../src/audienceSampleWorkflow';

test('self-owned discovery is research only and can return no recommendation', () => {
  const prompt = readFileSync(workflow.kickoffPromptPath, 'utf8');
  const playbook = readFileSync(workflow.playbookPath, 'utf8');
  assert.equal(workflow.schemaVersion, 2);
  assert.equal(workflow.stages.at(-1)?.gate, 'Topic Gate');
  for (const term of ['不推荐', '3–5 个命题', '横向比较', '认识门槛', '前 3 秒钩子', '燃点 / 高潮', '结尾回报', '标题', '封面', '反证', '一手', '受众信号', '不创建', '不渲染', '不上传', '不发布', '小红书']) {
    assert.ok(prompt.includes(term), term);
  }
  assert.ok(readFileSync('AGENTS.md', 'utf8').includes(workflow.kickoffPromptPath));
  assert.ok(playbook.includes(workflow.kickoffPromptPath));
  const active = [prompt, JSON.stringify(workflow), playbook.split(/^### .*Canonical production/m)[0]].join('\n');
  assert.doesNotMatch(active, /8[-–]12 个|三题核验|唯一推荐|180[-–]300|slotsPerCycle|topicScore|styleExperimentPath|40 分评分/);
  for (const sample of workflow.samples) assert.ok(existsSync(`content/projects/${sample.projectId}/project.json`));
});

test('the creative reference is shared by discovery and shot design without requiring local media', () => {
  const prompt = readFileSync(workflow.kickoffPromptPath, 'utf8');
  const playbook = readFileSync(workflow.playbookPath, 'utf8');
  const shots = readFileSync('docs/creative-shot-workflow.zh-CN.md', 'utf8');
  for (const entry of [readFileSync('AGENTS.md', 'utf8'), workflow.direction, prompt, playbook, shots]) {
    assert.ok(entry.includes('《听见一座楼梯》'));
  }
  assert.ok(playbook.includes('### 体验式知识短片'));
  assert.match(prompt, /参与[\s\S]*对照[\s\S]*再试一次/);
  assert.doesNotMatch(playbook, /正媒体博主/);
});

test('the workflow stops at exactly one final Topic Gate, independently of historical samples', () => {
  assert.deepEqual(parseAudienceSampleWorkflow({ ...workflow, samples: [] }).samples, []);
  const stages = workflow.stages;
  assert.throws(() => parseAudienceSampleWorkflow({ ...workflow, stages: stages.slice(0, -1) }), /Topic Gate/);
  assert.throws(() => parseAudienceSampleWorkflow({ ...workflow, stages: [...stages].reverse() }), /Topic Gate/);
  assert.throws(() => parseAudienceSampleWorkflow({ ...workflow, stages: stages.map(s => ({ ...s, gate: 'Topic Gate' })) }), /Topic Gate/);
  assert.throws(() => parseAudienceSampleWorkflow({ ...workflow, samples: [workflow.samples[0], workflow.samples[0]] }), /参考项目 id 不能重复/);
});
