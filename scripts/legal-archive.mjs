import { createHash } from 'node:crypto';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const root = 'docs/legal';
const archive = root + '/editions';
const index = archive + '/manifest.json';
assert(!process.argv.includes('--append'), 'Use the administrator editor to publish new editions');
const against = process.argv.indexOf('--against');
const langs = ['fr', 'en', 'es', 'it'];
const types = {
  'terms-of-use': 'terms_of_service_acceptance',
  'privacy-policy': 'privacy_notice_acknowledgement',
  'sensitive-data-consent': 'sensitive_data_consent',
  'location-consent': 'location_consent',
};
const documents = JSON.parse(readFileSync('config/site.json')).legalDocuments;
const sha = value => createHash('sha256').update(value, 'utf8').digest('hex');
const read = file => new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file)).replace(/\r\n?/g, '\n');
const versions = existsSync(index) ? JSON.parse(read(index)) : [];
const seen = new Set();

function describe(slug, texts) {
  const hashes = texts.map(sha);
  const version = 'ed-' + sha(JSON.stringify([slug, langs, hashes])).slice(0, 40);
  return { slug, consent_type: types[slug] ?? null, version, translations: langs.map((language, i) => ({
    language, sha256: hashes[i], url: 'https://www.histae.com/' + language + '/legal/' + slug + '/' + version + '/',
  })) };
}

for (const item of versions) {
  assert(Object.hasOwn(documents, item.slug) && /^ed-[a-f0-9]{40}$/.test(item.version));
  assert(!seen.has(item.version), 'duplicate edition');
  seen.add(item.version);
  const texts = langs.map(lang => read(archive + '/' + item.version + '/' + lang + '.md'));
  assert.deepEqual(item, describe(item.slug, texts), 'altered archive ' + item.version);
}

if (existsSync(archive)) {
  for (const dir of readdirSync(archive, { withFileTypes: true }).filter(item => item.isDirectory())) {
    assert(seen.has(dir.name), 'Missing manifest entry for archived edition ' + dir.name);
  }
}
if (against !== -1) {
  const prior = process.argv[against + 1];
  assert(prior, 'Missing previous manifest path');
  if (existsSync(prior)) {
    for (const old of JSON.parse(read(prior))) {
      assert.deepEqual(versions.find(item => item.version === old.version), old, 'Removed or altered archived edition ' + old.version);
    }
  }
}

for (const slug of Object.keys(documents)) {
  assert.equal(versions.filter(item => item.slug === slug).length, 1, 'Expected one migration backup per document');
}
console.log(versions.length + ' archives, ' + versions.length * langs.length + ' translations');
