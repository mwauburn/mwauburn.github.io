import test from 'node:test';
import assert from 'node:assert/strict';
import { registerPortfolioTool } from '../src/portfolio-tool.js';

test('portfolio discovery works with and without WebMCP', async t => {
  const document = {};
  Object.defineProperty(globalThis, 'document', { configurable: true, value: document });
  t.after(() => { delete globalThis.document; });
  await registerPortfolioTool();

  let tool;
  document.modelContext = { registerTool(value) { tool = value; } };
  await registerPortfolioTool();
  assert.equal(tool.annotations.readOnlyHint, true);
  const signal = new AbortController().signal;
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(path, '/llms.txt');
    assert.equal(options.signal, signal);
    return new Response('# Portfolio');
  });
  assert.equal(await tool.execute({}, {signal}), '# Portfolio');
  globalThis.fetch.mock.mockImplementation(async () => new Response(null, {status: 503}));
  assert.equal((await tool.execute({})).status, 503);
});
