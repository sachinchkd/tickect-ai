import KnowledgeArticle from '../models/KnowledgeArticle.js';

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .slice(0, 80);
}

export async function searchKnowledgeBase(query, limit = 3) {
  const docs = await KnowledgeArticle.find({}).lean();
  const queryTokens = new Set(tokenize(query));

  return docs
    .map((doc) => {
      const haystack = `${doc.title} ${doc.body} ${(doc.tags || []).join(' ')}`;
      const tokens = tokenize(haystack);
      let score = 0;
      tokens.forEach((token) => {
        if (queryTokens.has(token)) score += 1;
      });
      return { ...doc, score };
    })
    .filter((doc) => doc.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
