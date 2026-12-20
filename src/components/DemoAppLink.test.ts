import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { DemoAppLink } from './DemoAppLink';

it('links directly to the full app while keeping the demo open and separate', () => {
  const html = renderToStaticMarkup(createElement(DemoAppLink));
  expect(html).toContain('<a href="https://decisioneats.pages.dev/"');
  expect(html).toContain('target="_blank"');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).toContain('aria-label="Open full app in a new tab"');
  expect(html).toContain('aria-describedby="demo-note"');
  expect(html).toContain('id="demo-note">Demo changes won’t transfer.');
});
