// A child's calculator for checking a result (CABA first grade: "uso de la
// calculadora para verificar resultados"). Whole numbers, + and −, left to right.
// Markup: DayLesson.astro, inside [data-day-calculator]. It never answers the
// challenge itself: the child types the calculation they want to check.

export function evaluate(expression: string): number | null {
  const tokens = expression.replace(/\s+/g, '').match(/\d+|[+−-]/g);
  if (!tokens || !/^\d+$/.test(tokens[0])) return null;
  let total = Number(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) {
    const sign = tokens[i];
    const next = tokens[i + 1];
    if (next === undefined || !/^\d+$/.test(next)) return null;
    total = sign === '+' ? total + Number(next) : total - Number(next);
  }
  return total;
}

export function initDayCalculators(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-day-calculator]').forEach((calculator) => {
    const screen = calculator.querySelector<HTMLOutputElement>('[data-calc-screen]')!;
    let expression = '';
    let shown = false;
    const show = (text: string) => {
      screen.value = text || '0';
    };
    calculator.querySelectorAll<HTMLButtonElement>('[data-calc-key]').forEach((key) => {
      key.addEventListener('click', () => {
        const value = key.dataset.calcKey!;
        if (value === 'C') {
          expression = '';
          shown = false;
        } else if (value === '=') {
          const result = evaluate(expression);
          show(result === null ? expression : `${expression} = ${result}`);
          expression = result === null ? expression : String(result);
          shown = true;
          return;
        } else {
          // After "=", a digit starts a new calculation; a sign goes on from the result.
          if (shown && /\d/.test(value)) expression = '';
          shown = false;
          if (expression.length < 12) expression += /\d/.test(value) ? value : ` ${value} `;
        }
        show(expression);
      });
    });
  });
}
