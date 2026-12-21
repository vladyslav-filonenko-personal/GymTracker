/* global require, process, console */
/* eslint-disable no-console */

// Summarises token usage of this project's saved Claude Code sessions.
// Prints numbers and agent/skill names only, never conversation text.
// Usage: node .claude/skills/pipeline-audit/usage.js [days]

const fs = require('fs');
const os = require('os');
const path = require('path');

const PIPELINE_AGENTS = ['developer', 'code-reviewer'];
const PIPELINE_SKILLS = ['ba', 'team-lead', 'device-check', 'pipeline-audit'];

const days = Number(process.argv[2] ?? 30);

if (!Number.isFinite(days) || days <= 0) {
  console.error('Usage: node usage.js [days]');
  process.exit(1);
}

const since = Date.now() - days * 24 * 60 * 60 * 1000;
const configDir = process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), '.claude');
const projectsDir = path.join(configDir, 'projects');
const projectKey = process
  .cwd()
  .replace(/[^a-zA-Z0-9]/g, '-')
  .toLowerCase();

const readJson = text => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const findSkills = (entry, content) => {
  const text = typeof content === 'string' ? content : '';
  const blocks = Array.isArray(content) ? content : [];
  const userText =
    entry.type === 'user'
      ? [text, ...blocks.filter(b => b.type === 'text').map(b => b.text)].join('\n')
      : '';
  const typed = [...userText.matchAll(/<command-name>\/?([\w-]+)<\/command-name>/g)].map(m => m[1]);
  const invoked = blocks
    .filter(b => b.type === 'tool_use' && b.name === 'Skill')
    .map(b => b.input?.skill);

  return [...typed, ...invoked].filter(name => PIPELINE_SKILLS.includes(name));
};

const summarise = file => {
  const usageById = new Map();
  const models = new Set();
  const skills = new Set();
  let start = null;

  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const entry = readJson(line);

    if (!entry) continue;

    const message = entry.message ?? {};

    start ??= entry.timestamp ?? null;
    findSkills(entry, message.content).forEach(name => skills.add(name));

    // One response is stored as several lines with the same id: keep the last one
    if (entry.type === 'assistant' && message.usage) {
      usageById.set(message.id, message.usage);
      models.add(message.model);
    }
  }

  const usages = [...usageById.values()];
  const sum = key => usages.reduce((total, usage) => total + (usage[key] ?? 0), 0);
  const contexts = usages.map(
    u =>
      (u.input_tokens ?? 0) +
      (u.cache_read_input_tokens ?? 0) +
      (u.cache_creation_input_tokens ?? 0),
  );
  const meta = readJson(
    fs.existsSync(file.replace(/\.jsonl$/, '.meta.json'))
      ? fs.readFileSync(file.replace(/\.jsonl$/, '.meta.json'), 'utf8')
      : '',
  );
  const isSubagent = file.split(path.sep).includes('subagents');

  return {
    date: (start ?? '').slice(0, 10),
    session: path.relative(projectsDir, file).split(path.sep)[1].slice(0, 8),
    kind: isSubagent ? (meta?.agentType ?? 'subagent') : 'main',
    skills: [...skills].join(' '),
    model: [...models].filter(m => m !== '<synthetic>').join(' '),
    turns: usages.length,
    peakK: Math.round(Math.max(0, ...contexts) / 1000),
    cacheReadK: Math.round(sum('cache_read_input_tokens') / 1000),
    cacheWriteK: Math.round(sum('cache_creation_input_tokens') / 1000),
    outputK: Math.round(sum('output_tokens') / 1000),
  };
};

const files = (fs.existsSync(projectsDir) ? fs.readdirSync(projectsDir) : [])
  .filter(dir => {
    const name = dir.toLowerCase();

    return name === projectKey || name.startsWith(`${projectKey}--claude-worktrees`);
  })
  .flatMap(dir =>
    fs
      .readdirSync(path.join(projectsDir, dir), { recursive: true })
      .map(file => path.join(projectsDir, dir, file)),
  )
  .filter(file => file.endsWith('.jsonl') && fs.statSync(file).mtimeMs >= since);

const rows = files
  .map(summarise)
  .filter(row => row.turns > 0)
  .sort((a, b) => a.date.localeCompare(b.date));

const pipelineSessions = new Set(
  rows.filter(row => row.skills || PIPELINE_AGENTS.includes(row.kind)).map(row => row.session),
);
const pipelineRows = rows.filter(row => pipelineSessions.has(row.session));

const totals = {};

for (const row of rows) {
  const total = (totals[row.kind] ??= {
    runs: 0,
    turns: 0,
    maxPeakK: 0,
    cacheReadK: 0,
    cacheWriteK: 0,
    outputK: 0,
  });

  total.runs += 1;
  total.turns += row.turns;
  total.maxPeakK = Math.max(total.maxPeakK, row.peakK);
  total.cacheReadK += row.cacheReadK;
  total.cacheWriteK += row.cacheWriteK;
  total.outputK += row.outputK;
}

console.log(`Sessions on this machine active in the last ${days} days. K = thousand tokens.`);
console.log('\nPipeline sessions and their subagents:');

if (pipelineRows.length > 0) console.table(pipelineRows);
else console.log('none');

console.log('\nAll sessions by kind:');
console.table(totals);

for (const agent of PIPELINE_AGENTS) {
  if (!totals[agent]) console.log(`No saved run of ${agent} in this period.`);
}
