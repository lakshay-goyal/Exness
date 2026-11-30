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

// Parse each module once; every architecture rule inspects the same source snapshot.
const modules = files.map((file) => ({
  file,
  source: ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true),
}));

describe('workspace package boundaries', () => {
  test('keeps one class per production module', () => {
    const violations: string[] = [];
    for (const { file, source } of modules) {
      if (relative(root, file).startsWith('packages/automated-tests/')) continue;
      let classCount = 0;
      const visit = (node: ts.Node): void => {
        if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) classCount += 1;
        ts.forEachChild(node, visit);
      };
      visit(source);
      if (classCount > 1) violations.push(relative(root, file));
    }
    expect(violations).toEqual([]);
  });

  test('keeps local runtime imports acyclic', () => {
    const productionModules = modules.filter(
      ({ file }) => !relative(root, file).startsWith('packages/automated-tests/'),
    );
    const productionFiles = productionModules.map(({ file }) => file);
    const productionPaths = new Set(productionFiles);
    const dependencies = new Map<string, string[]>();
    for (const { file, source } of productionModules) {
      const targets: string[] = [];
      for (const node of source.statements) {
        if (!(ts.isImportDeclaration(node) || ts.isExportDeclaration(node))) continue;
        if (!node.moduleSpecifier || !ts.isStringLiteral(node.moduleSpecifier)) continue;
        if (ts.isExportDeclaration(node) && node.isTypeOnly) continue;
        if (ts.isImportDeclaration(node)) {
          const clause = node.importClause;
          if (clause?.phaseModifier === ts.SyntaxKind.TypeKeyword) continue;
          if (
            clause?.namedBindings &&
            ts.isNamedImports(clause.namedBindings) &&
            !clause.name &&
            clause.namedBindings.elements.every((element) => element.isTypeOnly)
          )
            continue;
        }
        const specifier = node.moduleSpecifier.text;
        let target: string;
        if (specifier.startsWith('.')) {
          target = resolve(file, '..', specifier).replace(/\.js$/, '');
        } else if (specifier.startsWith('@/')) {
          const base = relative(root, file).startsWith('apps/mobile-trading-client/')
            ? 'apps/mobile-trading-client/src'
            : 'apps/web-trading-client';
          target = resolve(root, base, specifier.slice(2));
        } else continue;
        const resolved = [
          target,
          `${target}.ts`,
          `${target}.tsx`,
          join(target, 'index.ts'),
          join(target, 'index.tsx'),
        ].find((candidate) => productionPaths.has(candidate));
        if (resolved) targets.push(resolved);
      }
      dependencies.set(file, targets);
    }
    const visited = new Set<string>();
    const active = new Set<string>();
    const cycles: string[] = [];
    const visit = (file: string, chain: string[]): void => {
      if (active.has(file)) {
        cycles.push(
          [...chain.slice(chain.indexOf(file)), file]
            .map((item) => relative(root, item))
            .join(' -> '),
        );
        return;
      }
      if (visited.has(file)) return;
      visited.add(file);
      active.add(file);
      for (const dependency of dependencies.get(file) ?? []) visit(dependency, [...chain, file]);
      active.delete(file);
    };
    for (const file of productionFiles) visit(file, []);
    expect(cycles).toEqual([]);
  });

  test('keeps production env reads in utils and public framework adapters', () => {
    const publicAdapters = new Set([
      'apps/web-trading-client/lib/backend-api.ts',
      'apps/mobile-trading-client/src/shared/config/env.ts',
    ]);
    const violations: string[] = [];
    for (const { file, source } of modules) {
      const name = relative(root, file);
      if (
        name.startsWith('packages/utils/') ||
        name.startsWith('packages/automated-tests/') ||
        publicAdapters.has(name)
      )
        continue;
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
    for (const { file, source } of modules) {
      if (relative(root, file).startsWith('packages/shared-contracts/')) continue;
      const text = source.text;
      if (!/(?:^|\n)\s*(?:export\s+)?(?:interface|type)\s+\w+/m.test(text)) continue;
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
    for (const { file, source } of modules) {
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
      const text = source.text;
      if (!/['"]zod(?:\/|['"])/.test(text)) continue;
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
