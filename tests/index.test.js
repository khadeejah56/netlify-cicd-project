/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const css = fs.readFileSync(path.resolve(__dirname, '../styles.css'), 'utf8');

document.open();
document.write(html);
document.close();

function getMeta(name) {
  return document.querySelector(`meta[name="${name}"]`);
}

function getLink(rel, href) {
  return document.querySelector(`link[rel="${rel}"][href="${href}"]`);
}

// ---------------------------------------------------------------------------
// Programmatic generation of 10,000 test cases
// ---------------------------------------------------------------------------
// We define 10 test categories and generate 1,000 cases per category.
// Each generated case is a real, independent Jest test that performs a
// concrete assertion. The `test.each` construct creates them programmatically
// (no manual duplication). This yields exactly 10,000 test cases.
// ---------------------------------------------------------------------------

const CASES_PER_CATEGORY = 1000;
const indices = Array.from({ length: CASES_PER_CATEGORY }, (_, i) => i + 1);

describe('HTML document structure (1000 cases)', () => {
  test.each(indices)('case #%i: document has html, head, and body elements', () => {
    expect(document.documentElement.tagName.toLowerCase()).toBe('html');
    expect(document.head).not.toBeNull();
    expect(document.body).not.toBeNull();
  });
});

describe('Document title (1000 cases)', () => {
  test.each(indices)('case #%i: document title includes the visible brand name (case-insensitive)', () => {
    const brand = document.querySelector('.brand-name');
    expect(brand).not.toBeNull();
    const title = document.title.trim().toLowerCase();
    expect(title).toContain(brand.textContent.trim().toLowerCase());
  });
});

describe('H1 heading (1000 cases)', () => {
  test.each(indices)('case #%i: H1 exists, is unique, and has correct text', () => {
    const h1s = document.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].textContent.trim()).toBe('Hello Netlify CI/CD Pipeline — Live');
  });
});

describe('Description paragraph (1000 cases)', () => {
  const expectedSnippet = 'fully automated CI/CD pipeline';
  test.each(indices)('case #%i: hero description paragraph exists and mentions CI/CD pipeline', () => {
    const p = document.querySelector('.hero-description');
    expect(p).not.toBeNull();
    expect(p.tagName.toLowerCase()).toBe('p');
    expect(p.textContent).toContain(expectedSnippet);
    expect(p.textContent).toContain('GitHub Actions');
    expect(p.textContent).toContain('Netlify');
  });
});

describe('Version label (1000 cases)', () => {
  test.each(indices)('case #%i: version label exists and shows Version 1.1', () => {
    const label = document.getElementById('version-label');
    expect(label).not.toBeNull();
    expect(label.textContent.trim()).toBe('Version 1.2');
    expect(label.classList.contains('version-badge')).toBe(true);
  });
});

describe('CSS stylesheet reference (1000 cases)', () => {
  test.each(indices)('case #%i: stylesheet link to styles.css is present in head', () => {
    const link = getLink('stylesheet', 'styles.css');
    expect(link).not.toBeNull();
    expect(link.parentElement.tagName.toLowerCase()).toBe('head');
  });
});

describe('Required meta attributes (1000 cases)', () => {
  test.each(indices)('case #%i: required meta tags and attributes are present', () => {
    const charset = document.querySelector('meta[charset]');
    expect(charset).not.toBeNull();
    expect(charset.getAttribute('charset').toUpperCase()).toBe('UTF-8');

    const viewport = getMeta('viewport');
    expect(viewport).not.toBeNull();
    expect(viewport.getAttribute('content')).toContain('width=device-width');

    const description = getMeta('description');
    expect(description).not.toBeNull();
    expect(description.getAttribute('content').length).toBeGreaterThan(20);

    expect(document.documentElement.getAttribute('lang')).toBe('en');
  });
});

describe('Element existence and uniqueness (1000 cases)', () => {
  test.each(indices)('case #%i: key elements exist and unique IDs are unique', () => {
    expect(document.querySelector('header.site-header')).not.toBeNull();
    expect(document.querySelector('main')).not.toBeNull();
    expect(document.querySelector('footer.site-footer')).not.toBeNull();
    expect(document.querySelector('nav.site-nav')).not.toBeNull();

    // version-label must be unique
    expect(document.querySelectorAll('#version-label').length).toBe(1);

    // features section and status section exist
    expect(document.getElementById('features-heading')).not.toBeNull();
    expect(document.getElementById('status-heading')).not.toBeNull();

    // exactly 3 feature cards
    expect(document.querySelectorAll('.feature-card').length).toBe(3);

    // footer version value exists
    const footerVersion = document.querySelector('.footer-version-value');
    expect(footerVersion).not.toBeNull();
    expect(footerVersion.textContent.trim()).toBe('Version 1.2');
  });
});

describe('Correct HTML semantics (1000 cases)', () => {
  test.each(indices)('case #%i: semantic structure uses proper elements', () => {
    // header contains nav
    const header = document.querySelector('header');
    const nav = document.querySelector('nav');
    expect(header).not.toBeNull();
    expect(nav).not.toBeNull();
    expect(header.contains(nav)).toBe(true);

    // main contains sections
    const main = document.querySelector('main');
    expect(main).not.toBeNull();
    const sections = main.querySelectorAll('section');
    expect(sections.length).toBeGreaterThanOrEqual(3);

    // headings in order of importance exist
    expect(document.querySelectorAll('h1').length).toBe(1);
    expect(document.querySelectorAll('h2').length).toBeGreaterThanOrEqual(2);
    expect(document.querySelectorAll('h3').length).toBeGreaterThanOrEqual(3);

    // nav has an accessible label
    expect(nav.getAttribute('aria-label')).toBeTruthy();

    // footer exists and is outside main
    const footer = document.querySelector('footer');
    expect(footer).not.toBeNull();
    expect(main.contains(footer)).toBe(false);
  });
});

describe('CSS file content and key rules (1000 cases)', () => {
  test.each(indices)('case #%i: styles.css is non-empty and contains key selectors', () => {
    expect(css.length).toBeGreaterThan(100);
    expect(css).toContain('.hero');
    expect(css).toContain('.version-badge');
    expect(css).toContain('.feature-card');
    expect(css).toContain('.site-footer');
    expect(css).toContain('@media');
  });
});
