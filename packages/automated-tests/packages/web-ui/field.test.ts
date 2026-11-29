import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { FieldError } from '../../../web-ui/src/components/field';

describe('FieldError', () => {
  test('renders no alert when there are no errors', () => {
    expect(renderToStaticMarkup(createElement(FieldError, { errors: [] }))).toBe('');
  });

  test('renders a single error synchronously', () => {
    const markup = renderToStaticMarkup(
      createElement(FieldError, { errors: [{ message: 'Quantity is required' }] }),
    );
    expect(markup).toContain('role="alert"');
    expect(markup).toContain('Quantity is required');
  });

  test('deduplicates errors and gives explicit children precedence', () => {
    const errors = [{ message: 'Required' }, { message: 'Required' }, { message: 'Too small' }];
    const markup = renderToStaticMarkup(createElement(FieldError, { errors }));
    expect(markup.match(/<li/g)).toHaveLength(2);
    const override = renderToStaticMarkup(createElement(FieldError, { errors }, 'Try again'));
    expect(override).toContain('Try again');
    expect(override).not.toContain('Required');
  });
});
