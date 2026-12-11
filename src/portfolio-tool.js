export async function registerPortfolioTool() {
  if (typeof document.modelContext?.registerTool !== 'function') return;
  await document.modelContext.registerTool({
    name: 'get_portfolio_index',
    description: 'Find public apps, technical guides, resume and contact information for Awais Ahmad.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    async execute(_input, { signal } = {}) {
      const response = await fetch('/llms.txt', { signal });
      if (!response.ok) return { error: 'Portfolio index unavailable', status: response.status };
      return response.text();
    },
  });
}
