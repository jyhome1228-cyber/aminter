// Run with Node. Exercise only the entry guard, stopping at the first DOM access.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const host = 'aminternational.co.kr';
const routes = require('../i18n/pages.json');
const parameters = '?type=partnership&product=askra%20organic&utm_source=naver#contact-form';
let tests = 0;
for (const prefix of ['', 'en/', 'zh/', 'ja/']) {
  const code = fs.readFileSync(path.join(root,prefix,'script.js'),'utf8');
  const first = code.indexOf('  const nav = document.getElementById');
  assert(first > 0);
  const guard = new vm.Script(code.slice(0,first) + ' continued(); })();');
  const check = (href,expected) => {
    const events = [];
    guard.runInNewContext({URL,location:{href,replace:to=>events.push(to)},continued:()=>events.push(null)});
    assert.deepEqual(events,[expected],href);
    tests++;
  };
  for (const file of routes) {
    const dir = '/' + prefix;
    const canonical = dir + (file==='index.html'?'':file) + parameters;
    const url = 'https://' + host + canonical;
    check('http://'+host+dir+file+parameters, url);
    check('http://www.'+host+canonical, url);
    check('https://www.'+host+canonical, url);
    check(url,null);
    check('http://localhost:8000'+dir+file+parameters,null);
  }
  check('https://'+host+'/'+prefix+'index.html','https://'+host+'/'+prefix);
}
console.log(tests, 'canonical, locale, query, fragment and local preview cases passed.');
