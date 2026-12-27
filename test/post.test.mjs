// Notiserna om meddelanden. Kör: node test/post.test.mjs
import assert from 'node:assert/strict';
import { farSkicka, meddelanden, notistext, PAUS, PER_DYGN } from '../tjanst/post.js';
const m = { text: 'Hemlig text', namn: 'Kim', tid: 1 };
for (const [vag, v] of [['/', { a: { '1-0': m } }], ['/a', { '1-0': m }], ['/a/1-0', m], ['/', { 'a/1-0': m }]]) assert.deepEqual(meddelanden(vag, v), [['a/1-0', m]]);
for (const [vag, v] of [['/', null], ['/a/1-0', null], ['/a/1-0/text', 'x'], ['/', { a: { '1-0': { ...m, namn: '§T' } } }], ['/', { a: { '1-0': { trasig: 1 } } }]]) assert.deepEqual(meddelanden(vag, v), []);
assert.equal(notistext({ Hörnsten: 0 }), null); assert.deepEqual(notistext({ Passbit: 1 }), { titel: 'Nytt meddelande', text: 'Någon har skrivit till dig i Passbit' }); assert.equal(notistext({ Hörnsten: 1, Passbit: 2 }).text, 'Hörnsten: 1 st, Passbit: 2 st');
const nu = 1e12; assert.ok(farSkicka([], nu)); assert.ok(!farSkicka([nu - PAUS + 1], nu)); assert.ok(farSkicka([nu - PAUS], nu)); assert.ok(!farSkicka(Array(PER_DYGN).fill(nu - 2 * PAUS), nu)); assert.ok(farSkicka(Array(PER_DYGN).fill(nu - 9e7), nu)); console.log('Notiserna är rätt');
