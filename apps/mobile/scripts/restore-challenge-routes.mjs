import fs from 'fs';

const transcript =
  'C:/Users/Matheus/.cursor/projects/c-Users-Matheus-Documents-Teste-mobile/agent-transcripts/38acbfcf-ddfc-4b73-88ca-f7cfe3584360/38acbfcf-ddfc-4b73-88ca-f7cfe3584360.jsonl';
const lines = fs.readFileSync(transcript, 'utf8').split(/\n/).filter(Boolean);
const found = {};

for (const line of lines) {
  let obj;
  try {
    obj = JSON.parse(line);
  } catch {
    continue;
  }
  const parts = obj?.message?.content;
  if (!Array.isArray(parts)) continue;
  for (const p of parts) {
    if (p.type !== 'tool_use' || p.name !== 'Write') continue;
    const fp = p.input?.path || '';
    if (!fp.includes('app\\challenges\\') && !fp.includes('app/challenges/')) continue;
    if (!p.input?.contents) continue;
    found[fp] = p.input.contents;
  }
}

const outBase = 'c:/Users/Matheus/Documents/Teste mobile/apps/mobile/app/challenge';
fs.mkdirSync(`${outBase}/[id]`, { recursive: true });

function pick(predicate) {
  return Object.entries(found).find(([k]) => predicate(k));
}

const map = [
  [
    'create.tsx',
    pick((k) => k.endsWith('challenges\\create.tsx') || k.endsWith('challenges/create.tsx')),
    false,
  ],
  [
    '[id]/index.tsx',
    pick((k) => k.endsWith('challenges\\[id].tsx') || k.endsWith('challenges/[id].tsx')),
    true,
  ],
  [
    '[id]/invite.tsx',
    pick((k) => k.includes('challenges\\[id]\\invite') || k.includes('challenges/[id]/invite')),
    false,
  ],
  [
    '[id]/results.tsx',
    pick((k) => k.includes('challenges\\[id]\\results') || k.includes('challenges/[id]/results')),
    false,
  ],
];

for (const [rel, entry, deepenImports] of map) {
  if (!entry) {
    console.log('MISSING', rel);
    continue;
  }
  let content = entry[1]
    .replaceAll('/challenges/', '/challenge/')
    .replaceAll('challenges/[id]', 'challenge/[id]');

  if (deepenImports) {
    content = content.replaceAll("from '../../src/", "from '../../../src/");
  }

  fs.writeFileSync(`${outBase}/${rel}`, content);
  console.log('wrote', rel, content.length);
}
