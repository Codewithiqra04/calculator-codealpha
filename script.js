// Elements
const resEl  = document.getElementById('result');
const histEl = document.getElementById('history');
const themeBtn = document.getElementById('themeToggle');

// Calculator state
let a = null, b = null, op = null, justEvaluated = false;

// Helpers
const fmt = (n) => {
  if (typeof n !== 'number' || !isFinite(n)) return 'Error';
  const s = n.toString();
  if (s.length <= 14) return s;
  return Number(n.toPrecision(12)).toString();
};
const setDisplay = (txt) => { resEl.textContent = txt; };
const getDisplay = () => resEl.textContent;

// Input handlers
const inputDigit = (d) => {
  if (justEvaluated) { setDisplay('0'); justEvaluated = false; }
  let cur = getDisplay();
  if (cur === '0' || cur === 'Error') cur = '';
  if (cur.replace('-', '').length >= 16) return;
  setDisplay(cur + d);
};
const inputDot = () => {
  if (justEvaluated) { setDisplay('0'); justEvaluated = false; }
  let cur = getDisplay();
  if (!cur.includes('.')) setDisplay(cur + '.');
};

const symbol = (o) => ({'+':'+','-':'−','*':'×','/':'÷'}[o] || o);

// Core ops
const doOp = (nextOp) => {
  const cur = parseFloat(getDisplay());
  if (Number.isNaN(cur)) return;

  if (a === null) {
    a = cur; op = nextOp;
    histEl.textContent = `${fmt(a)} ${symbol(op)}`;
    setDisplay('0');
  } else if (!justEvaluated) {
    b = cur;
    a = compute(a, b, op);
    op = nextOp;
    histEl.textContent = `${fmt(a)} ${symbol(op)}`;
    setDisplay('0');
  } else {
    op = nextOp;
    histEl.textContent = `${fmt(a)} ${symbol(op)}`;
    justEvaluated = false;
  }
};

const equals = () => {
  if (op === null) return;
  const cur = parseFloat(getDisplay());
  if (Number.isNaN(cur)) return;

  b = cur;
  const res = compute(a, b, op);
  histEl.textContent = `${fmt(a)} ${symbol(op)} ${fmt(b)} =`;
  a = res; op = null;
  setDisplay(fmt(res));
  justEvaluated = true;
};

const compute = (x, y, operator) => {
  const f = (n) => Number(Number(n).toPrecision(12));
  switch(operator){
    case '+': return f(x + y);
    case '-': return f(x - y);
    case '*': return f(x * y);
    case '/': return y === 0 ? NaN : f(x / y);
    default:  return y;
  }
};

// Utilities
const clearAll = () => { a = b = op = null; setDisplay('0'); histEl.textContent = ''; justEvaluated = false; };
const delOne = () => {
  if (justEvaluated) { setDisplay('0'); justEvaluated = false; return; }
  let cur = getDisplay();
  if (cur.length <= 1 || (cur.length === 2 && cur.startsWith('-'))) { setDisplay('0'); return; }
  setDisplay(cur.slice(0, -1));
};
const invert = () => {
  let cur = getDisplay();
  if (cur === '0' || cur === 'Error') return;
  setDisplay(cur.startsWith('-') ? cur.slice(1) : '-' + cur);
};
const percent = () => {
  let cur = parseFloat(getDisplay());
  if (Number.isNaN(cur)) return;
  setDisplay(fmt(cur / 100));
};

// Click bindings
document.querySelectorAll('[data-num]').forEach(btn=>{
  btn.addEventListener('click',()=> inputDigit(btn.textContent.trim()));
});
document.querySelector('[data-dot]').addEventListener('click', inputDot);
document.querySelectorAll('.op').forEach(btn=>{
  btn.addEventListener('click', ()=> doOp(btn.getAttribute('data-op')));
});
document.querySelector('[data-action="equals"]').addEventListener('click', equals);
document.querySelector('[data-action="clear"]').addEventListener('click', clearAll);
document.querySelector('[data-action="del"]').addEventListener('click', delOne);
document.querySelector('[data-action="invert"]').addEventListener('click', invert);
document.querySelector('[data-action="percent"]').addEventListener('click', percent);
document.querySelector('[data-action="copy"]').addEventListener('click', async ()=>{
  try{
    await navigator.clipboard.writeText(getDisplay());
    const old = getDisplay(); setDisplay('Copied!');
    setTimeout(()=> setDisplay(old), 700);
  }catch(e){}
});

// Keyboard support
window.addEventListener('keydown', (e)=>{
  const k = e.key;
  if (/^[0-9]$/.test(k)) { inputDigit(k); return; }
  if (k === '.') { inputDot(); return; }
  if (k === '+' || k === '-' || k === '*' || k === '/') { doOp(k); return; }
  if (k === 'Enter' || k === '=') { e.preventDefault(); equals(); return; }
  if (k === 'Backspace') { delOne(); return; }
  if (k === 'Escape') { clearAll(); return; }
  if (k === '%') { percent(); return; }
});

// Theme toggle
const applyThemeLabel = () => {
  const dark = !document.body.classList.contains('light');
  themeBtn.textContent = dark ? 'Dark Mode' : 'Light Mode';
};
themeBtn.addEventListener('click', ()=>{
  document.body.classList.toggle('light');
  applyThemeLabel();
});
applyThemeLabel();
