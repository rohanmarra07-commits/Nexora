import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREER_GUIDES } from '../data/careerGuides';
import { generateCareerGuidePdf } from './pdfGenerator';

test('generateCareerGuidePdf creates a valid multi-page PDF 1.4 buffer with guide content', () => {
  const guide = CAREER_GUIDES[0];
  const bytes = generateCareerGuidePdf(guide);
  const text = Buffer.from(bytes).toString('utf8');

  assert.ok(text.startsWith('%PDF-1.4\n'), 'Must begin with %PDF-1.4 header');
  assert.ok(text.includes('%%EOF'), 'Must end with %%EOF marker');
  assert.ok(text.includes('Investment Banking'), 'Must contain career guide title');
  assert.ok(text.includes('90-Day Actionable Career Roadmap'), 'Must include roadmap section');
  assert.ok(bytes.byteLength > 2000, 'Generated PDF should contain substantial content');
});

test('all 6 career guides compile into valid PDF documents', () => {
  assert.equal(CAREER_GUIDES.length, 6);
  for (const guide of CAREER_GUIDES) {
    const bytes = generateCareerGuidePdf(guide);
    const text = Buffer.from(bytes).toString('utf8');
    assert.ok(text.startsWith('%PDF-1.4'));
    assert.ok(text.includes('%%EOF'));
  }
});
