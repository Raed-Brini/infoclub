// Just enough of the browser to run the answer keys: E("id", {value: "3"}) creates an element.
const els = {}, names = {};
const E = (id, p = {}) => { els[id] = Object.assign({ value: '', innerHTML: '', checked: false, disabled: false, style: {}, selectedIndex: 0, options: [] }, p); if (p.name) (names[p.name] ??= []).push(els[id]); return els[id]; };
const document = { getElementById: id => { if (!els[id]) throw new Error('No element #' + id); return els[id]; }, getElementsByName: n => names[n] || [] };
const alert = m => console.log('ALERT ' + m);
