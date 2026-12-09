import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ruleset from '../index';
import { createWithRules } from './__helpers__/tester';

// valid/: OpenEDI documents that must lint clean. 850-readme.json is the specification's own example.
// invalid/: documents with planted defects. Together they must make every rule fire at least once,
// so a rule whose selector silently matches nothing fails this suite instead of passing everything.
const dir = path.join(__dirname, '__fixtures__');
const read = (kind: string) =>
  fs
    .readdirSync(path.join(dir, kind))
    .filter(f => f.endsWith('.json'))
    .map(f => ({ name: f, body: fs.readFileSync(path.join(dir, kind, f), 'utf8') }));
const ruleNames = Object.keys(ruleset.rules) as (keyof typeof ruleset.rules)[];

describe('valid OpenEDI documents', () => {
  for (const { name, body } of read('valid')) {
    it(`${name} has no findings`, async () => {
      const results = await createWithRules(ruleNames).run(body);
      expect(results.filter(r => r.code.toString().startsWith('openedi-'))).toEqual([]);
    });
  }
});

describe('invalid OpenEDI documents', () => {
  it('fire every rule', async () => {
    const fired = new Set<string>();
    for (const { body } of read('invalid')) {
      for (const r of await createWithRules(ruleNames).run(body)) fired.add(String(r.code));
    }
    expect(ruleNames.filter(n => !fired.has(n))).toEqual([]);
  });
});
