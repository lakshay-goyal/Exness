import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import { describe, expect, test } from 'bun:test';
import ts from 'typescript';

const root = resolve(import.meta.dir, '../..');
const ignored = new Set([
  'node_modules',
  '_generated',
  '.next',
  '.next-dev',
  '.turbo',
  '.expo',
  'dist',
  'build',
  'out',
  'ios',
  'android',
]);

const sourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (ignored.has(entry.name)) return [];
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : [];
  });

const files = [...sourceFiles(join(root, 'apps')), ...sourceFiles(join(root, 'packages'))];

describe('workspace package boundaries', () => {
  test('keeps production env reads in utils and public framework adapters', () => {
    const publicAdapters = new Set([
      'apps/web-trading-client/lib/backend-api.ts',
      'apps/mobile-trading-client/src/lib/env.ts',
    ]);
    const violations: string[] = [];
    for (const file of files) {
      const name = relative(root, file);
      if (
        name.startsWith('packages/utils/') ||
        name.startsWith('packages/automated-tests/') ||
        publicAdapters.has(name)
      )
        continue;
      const source = ts.createSourceFile(
        file,
        readFileSync(file, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
      );
      const visit = (node: ts.Node): void => {
        if (
          ts.isPropertyAccessExpression(node) &&
          ts.isIdentifier(node.expression) &&
          node.expression.text === 'process' &&
          node.name.text === 'env'
        )
          violations.push(name);
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
    expect(violations).toEqual([]);
  });

  test('keeps all test suites in the automated-tests package', () => {
    expect(
      files
        .filter((file) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(file))
        .filter((file) => !relative(root, file).startsWith('packages/automated-tests/')),
    ).toEqual([]);
  });

  test('keeps named type and interface definitions in the shared-contracts package', () => {
    const violations: string[] = [];
    for (const file of files) {
      if (relative(root, file).startsWith('packages/shared-contracts/')) continue;
      const text = readFileSync(file, 'utf8');
      if (!/(?:^|\n)\s*(?:export\s+)?(?:interface|type)\s+\w+/m.test(text)) continue;
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
      for (const node of source.statements) {
        if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
          violations.push(`${relative(root, file)}: ${node.name.text}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  test('keeps production Zod imports in validation, env configuration, and type contracts', () => {
    const violations: string[] = [];
    for (const file of files) {
      const name = relative(root, file);
      if (
        [
          'packages/runtime-validation/',
          'packages/utils/src/env/',
          'packages/shared-contracts/',
          'packages/automated-tests/',
        ].some((prefix) => name.startsWith(prefix))
      )
        continue;
      const text = readFileSync(file, 'utf8');
      if (!/['"]zod(?:\/|['"])/.test(text)) continue;
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
      for (const node of source.statements) {
        if (
          ts.isImportDeclaration(node) &&
          ts.isStringLiteral(node.moduleSpecifier) &&
          /^zod(?:\/|$)/.test(node.moduleSpecifier.text)
        )
          violations.push(name);
      }
    }
    expect(violations).toEqual([]);
  });
});
