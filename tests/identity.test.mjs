import test from 'node:test';
import assert from 'node:assert/strict';
import { safeReturnPath, equalSecret } from '../backend/security.mjs';
import { nameInput, emailInput, passwordInput } from '../backend/email-auth.mjs';
import { validateSignature } from '../backend/signatures.mjs';

test('account input normalization and bcrypt byte limit', () => {
  assert.equal(emailInput(' Person@Example.com '),'person@example.com');
  for (const bad of ['user@example.com,user@sample.com','<test@example.com>','a\r\n@example.com','user@example.com:25']) {
    assert.throws(() => emailInput(bad));
  }
  assert.equal(nameInput(' Alice '),'Alice');
  assert.throws(() => nameInput('u\u0000'));
  assert.throws(() => passwordInput('short'));
  assert.throws(() => passwordInput('界'.repeat(25)));
  assert.equal(passwordInput('p'.repeat(72)).length,72);
});
test('OIDC returns only to local paths, including after URL normalization', () => {
  for (const path of ['https://example.com','//example.com','/x/..//example.com','/\\example.com']) assert.equal(safeReturnPath(path),'/');
  assert.equal(safeReturnPath('/studio.html?view=profile'),'/studio.html?view=profile');
  assert.equal(equalSecret('a','b'),false);
  assert.equal(equalSecret('',''),false);
});
test('saved signature rejects non-PNG and truncated PNG content',() => {
  for (const dataUrl of ['data:text/html;base64,AAAA','data:image/png;base64,iVBORw0KGgo=']) {
    assert.throws(() => validateSignature({body:{name:'Sample',dataUrl}}));
  }
});
