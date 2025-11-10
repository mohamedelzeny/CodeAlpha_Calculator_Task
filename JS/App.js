const screen = document.getElementById('screen');
const preview = document.getElementById('preview');
const keys = document.querySelectorAll('button.key');
let expression = '';

function render() {
  screen.textContent = expression || '0';
  updatePreview();
}

function updatePreview() {
  if (!expression.trim()) { preview.textContent = ''; return; }
  const safeExpr = expression.replace(/×/g, '*').replace(/÷/g, '/');
  if (!/^[0-9+\-*/().\s%]+$/.test(safeExpr)) { preview.textContent = ''; return; }
  try {
    const exprForEval = safeExpr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
    if (/[+\-*/.]$/.test(exprForEval)) { preview.textContent = ''; return; }
    const result = Function('"use strict";return(' + exprForEval + ')')();
    if (result === undefined || Number.isNaN(result)) return;
    preview.textContent = '= ' + result;
  } catch { preview.textContent = ''; }
}

function append(val) {
  const last = expression.slice(-1);
  if (/[+\-*/.]/.test(last) && /[+\-*/.]/.test(val)) {
    if (val === '.') {
      const token = expression.split(/[+\-*/\s]/).pop();
      if (token.includes('.')) return;
      expression += val; render(); return;
    }
    if (last === '.') return;
    expression = expression.slice(0, -1) + val;
    render(); return;
  }
  if (val === '0') {
    const token = expression.split(/[+\-*/\s]/).pop();
    if (token === '0') return;
  }
  expression += val;
  render();
}

function clearAll() {
  expression = '';
  render();
}

function backspace() {
  expression = expression.slice(0, -1);
  render();
}

function percent() {
  const match = expression.match(/(\d+(\.\d+)?)$/);
  if (!match) return;
  const num = parseFloat(match[1]);
  expression = expression.slice(0, -match[1].length) + (num / 100);
  render();
}

function evaluateExpression() {
  if (!expression) return;
  let safe = expression.replace(/×/g, '*').replace(/÷/g, '/');
  safe = safe.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
  if (!/^[0-9+\-*/().\s]+$/.test(safe)) return;
  try {
    if (/[+\-*/.]$/.test(safe)) return;
    const result = Function('"use strict";return(' + safe + ')')();
    expression = String(result);
    preview.textContent = '';
    render();
  } catch {
    screen.textContent = 'Error';
    preview.textContent = '';
    expression = '';
  }
}

keys.forEach(k => {
  k.addEventListener('click', () => {
    const val = k.getAttribute('data-value');
    const action = k.getAttribute('data-action');
    if (action === 'clear') return clearAll();
    if (action === 'delete') return backspace();
    if (action === 'percent') return percent();
    if (action === 'equals') return evaluateExpression();
    if (val) append(val);
  });
});

window.addEventListener('keydown', e => {
  if ((e.key >= '0' && e.key <= '9') || ['+','-','*','/','.','(',')'].includes(e.key)) {
    e.preventDefault(); append(e.key); return;
  }
  if (e.key === 'Enter') { e.preventDefault(); evaluateExpression(); return; }
  if (e.key === 'Backspace') { e.preventDefault(); backspace(); return; }
  if (e.key === 'Escape') { e.preventDefault(); clearAll(); return; }
  if (e.key === '%') { e.preventDefault(); percent(); return; }
});

render();
