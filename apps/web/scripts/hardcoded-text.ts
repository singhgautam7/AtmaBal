/**
 * Fails on visible English typed into components. All text belongs in
 * locales/. Used by tests/unit/hardcoded-text.test.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const TEXT_PROPS = new Set(['alt', 'title', 'placeholder', 'label', 'aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'summary']);
const COMPARE = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
]);
const hasWords = (s: string) => /\p{L}{2,}/u.test(s);

export function findHardcodedText(file: string, code: string): string[] {
  const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const report = (node: ts.Node, text: string) => {
    const { line } = tree.getLineAndCharacterOfPosition(node.getStart());
    found.push(`${file}:${line + 1} "${text.trim().slice(0, 60)}"`);
  };
  const strings = (node: ts.Expression): ts.Node[] => {
    if (ts.isStringLiteralLike(node)) return [node];
    if (ts.isTemplateExpression(node)) return [node.head, ...node.templateSpans.map((s) => s.literal)];
    if (ts.isConditionalExpression(node)) return [...strings(node.whenTrue), ...strings(node.whenFalse)];
    if (ts.isParenthesizedExpression(node)) return strings(node.expression);
    if (ts.isBinaryExpression(node)) {
      // `state === 'ready'` compares a code word, it is never shown.
      return COMPARE.has(node.operatorToken.kind) ? [] : [...strings(node.left), ...strings(node.right)];
    }
    return [];
  };
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node) && hasWords(node.text)) report(node, node.text);
    if (ts.isJsxExpression(node) && node.expression && !ts.isJsxAttribute(node.parent)) {
      for (const s of strings(node.expression)) {
        const text = (s as ts.LiteralLikeNode).text;
        if (hasWords(text)) report(s, text);
      }
    }
    if (ts.isJsxAttribute(node) && TEXT_PROPS.has(node.name.getText()) && node.initializer) {
      const parts = ts.isStringLiteral(node.initializer)
        ? [node.initializer]
        : ts.isJsxExpression(node.initializer) && node.initializer.expression
          ? strings(node.initializer.expression)
          : [];
      for (const s of parts) {
        const text = (s as ts.LiteralLikeNode).text;
        if (hasWords(text)) report(s, text);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

export function scan(dir: string): string[] {
  return (fs.readdirSync(dir, { recursive: true }) as string[])
    .filter((f) => f.endsWith('.tsx'))
    .flatMap((f) => findHardcodedText(path.join(dir, f), fs.readFileSync(path.join(dir, f), 'utf8')));
}
