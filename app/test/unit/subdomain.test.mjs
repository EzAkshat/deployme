import test from 'node:test';
import assert from 'node:assert/strict';

function suggestedSubdomain(name) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 63)
      .replace(/-+$/g, "") || "my-project"
  );
}

test('suggestedSubdomain converts strings to valid subdomains', () => {
  assert.equal(suggestedSubdomain('My Awesome App'), 'my-awesome-app');
  assert.equal(suggestedSubdomain('deployme_platform!'), 'deployme-platform');
  assert.equal(suggestedSubdomain('---leading-trailing---'), 'leading-trailing');
  assert.equal(suggestedSubdomain(''), 'my-project');
  assert.equal(suggestedSubdomain('!!!'), 'my-project');
});

test('suggestedSubdomain truncates to 63 characters', () => {
  const longName = 'a'.repeat(100);
  const result = suggestedSubdomain(longName);
  assert.equal(result.length, 63);
});
