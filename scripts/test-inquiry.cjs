// Exercise the actual component submit callback without a browser or live requests.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const React = require('react/jsx-runtime');
function load(file, imports) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(code, { module, exports: module.exports, require: imports });
  return module.exports;
}
const { validateInquiryContact } = load('src/lib/inquiry.ts', require);
let calls = [];
class MockFormData extends FormData {
  constructor(form) {
    super();
    for (const [key, value] of Object.entries(form.values)) this.set(key, value);
  }
}
const code = ts.transpileModule(fs.readFileSync('src/app/StudioHome.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const moduleResult = { exports: {} };
vm.runInNewContext(code, {
  exports: moduleResult.exports, module: moduleResult, Intl, FormData: MockFormData,
  URLSearchParams, AbortSignal,
  fetch: async (url, options) => { calls.push({ url, options }); return { ok: true }; },
  require: (id) => {
    if (id === 'react/jsx-runtime') return React;
    if (id === 'react') return {
      useRef: (value) => ({ current: value }),
      useEffect: () => {},
      useState: (value) => [value, () => {}],
      useSyncExternalStore: () => true,
    };
    if (id === '@/lib/inquiry') return { validateInquiryContact };
    if (id === '@/lib/faqs') return { faqs: [] };
    return { default: () => null };
  },
});
function find(node, type) {
  if (!node || typeof node !== 'object') return;
  if (node.type === type) return node;
  for (const child of [node.props?.children].flat(Infinity)) {
    const result = find(child, type);
    if (result) return result;
  }
}
const formNode = find(moduleResult.exports.default(), 'form');
assert.ok(formNode);
const cases = [
  ['', '', false], ['   ', 'andy@example.com', false],
  ['\u00a0\t', 'andy@example.com', false], ['Andy', ' ', false],
  ['Andy', 'invalid', false], ['Andy', 'a@@example.com', false],
  ['Andy', 'a b@example.com', false], ['Andy', 'a@example..com', false],
  ['Andy', 'a@example.com\r\nBcc:other@example.com', false],
  ['A'.repeat(101), 'andy@example.com', false],
  ['Andy', 'a'.repeat(201) + '@example.com', false],
  ['Andy', 'andy@example.com', true], ["O’Neil", 'andy+brief@example.com', true],
  ['李', 'a@example.com', true], [' Andy ', ' andy@example.com ', true],
];
(async () => {
  for (const [name, email, valid] of cases) {
    calls = [];
    const inputs = Object.fromEntries(['name', 'email'].map((field) => [field, {
      value: field === 'name' ? name : email, error: '',
      setCustomValidity(error) { this.error = error; },
    }]));
    let checked = false;
    const form = {
      values: { 'form-name': 'studio-inquiry', name, email, message: 'Please discuss my website.', business: 'Example', brief: 'estimate', 'bot-field': '' },
      elements: { namedItem: (field) => inputs[field] },
      reportValidity: () => { checked = true; return !inputs.name.error && !inputs.email.error; },
      reset: () => {},
    };
    // Invoke directly, bypassing native browser submit validation.
    await formNode.props.onSubmit({ preventDefault() {}, currentTarget: form, nativeEvent: { submitter: { value: 'send' } } });
    assert.ok(checked);
    assert.equal(calls.length, valid ? 1 : 0, JSON.stringify([name, email]));
    if (valid) {
      assert.equal(calls[0].url, '/__forms.html');
      const payload = new URLSearchParams(calls[0].options.body);
      assert.equal(payload.get('name'), name.trim());
      assert.equal(payload.get('email'), email.trim());
      assert.equal(payload.get('message'), form.values.message);
      assert.equal(payload.get('form-name'), 'studio-inquiry');
      assert.ok(payload.get('brief').includes('$750'));
    }
  }
  console.log(`${cases.length} bypassed-submit cases passed; invalid input made no request, valid payloads preserved contact, message, form identity and estimate.`);
})().catch((error) => { console.error(error); process.exitCode = 1; });
