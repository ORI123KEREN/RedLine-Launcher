import type { CalculatorResult } from '../model/types';

/**
 * Pure Recursive Descent Arithmetic Parser.
 * Supports +, -, *, /, unary +/-, parentheses, and decimals.
 * Strictly NO eval() or Function(). Returns null safely for invalid input.
 */

type Token =
  | { type: 'NUMBER'; value: number }
  | { type: 'OP'; value: '+' | '-' | '*' | '/' }
  | { type: 'LPAREN' }
  | { type: 'RPAREN' };

function tokenize(input: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  const str = input.trim();
  if (!str) return null;

  // Must contain at least one arithmetic operator so plain phone numbers / digits
  // like "1234" don't falsely trigger the calculator card.
  let hasOperator = false;

  while (i < str.length) {
    const ch = str[i];

    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }

    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (i < str.length && ((str[i] >= '0' && str[i] <= '9') || str[i] === '.')) {
        if (str[i] === '.') dotCount++;
        if (dotCount > 1) return null;
        numStr += str[i];
        i++;
      }
      if (numStr === '.') return null;
      const value = Number(numStr);
      if (!Number.isFinite(value)) return null;
      tokens.push({ type: 'NUMBER', value });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '×' || ch === '÷') {
      const normalized = ch === '×' ? '*' : ch === '÷' ? '/' : ch;
      tokens.push({ type: 'OP', value: normalized });
      hasOperator = true;
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'LPAREN' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'RPAREN' });
      i++;
      continue;
    }

    // Any unexpected character (letters, semicolons, quotes, etc.) immediately rejects
    return null;
  }

  if (!hasOperator || tokens.length === 0) return null;
  return tokens;
}

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token | undefined {
    return this.tokens[this.pos++];
  }

  parse(): number | null {
    const value = this.parseExpression();
    if (value === null || !Number.isFinite(value)) return null;
    if (this.pos !== this.tokens.length) return null;
    return value;
  }

  // expression := term (('+' | '-') term)*
  private parseExpression(): number | null {
    let left = this.parseTerm();
    if (left === null) return null;

    while (true) {
      const tok = this.peek();
      if (tok?.type === 'OP' && (tok.value === '+' || tok.value === '-')) {
        this.consume();
        const right = this.parseTerm();
        if (right === null) return null;
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  // term := unary (('*' | '/') unary)*
  private parseTerm(): number | null {
    let left = this.parseUnary();
    if (left === null) return null;

    while (true) {
      const tok = this.peek();
      if (tok?.type === 'OP' && (tok.value === '*' || tok.value === '/')) {
        this.consume();
        const right = this.parseUnary();
        if (right === null) return null;
        if (tok.value === '/') {
          if (right === 0) return null;
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  // unary := ('+' | '-') unary | primary
  private parseUnary(): number | null {
    const tok = this.peek();
    if (tok?.type === 'OP' && (tok.value === '+' || tok.value === '-')) {
      this.consume();
      const inner = this.parseUnary();
      if (inner === null) return null;
      return tok.value === '-' ? -inner : inner;
    }
    return this.parsePrimary();
  }

  // primary := NUMBER | '(' expression ')'
  private parsePrimary(): number | null {
    const tok = this.peek();
    if (!tok) return null;

    if (tok.type === 'NUMBER') {
      this.consume();
      return tok.value;
    }

    if (tok.type === 'LPAREN') {
      this.consume();
      const expr = this.parseExpression();
      if (expr === null) return null;
      const closing = this.consume();
      if (closing?.type !== 'RPAREN') return null;
      return expr;
    }

    return null;
  }
}

export function formatCalcNumber(value: number): string {
  // Avoid floating point noise like 0.30000000000000004
  const rounded = Number(value.toPrecision(12));
  if (Object.is(rounded, -0)) return '0';
  if (Number.isInteger(rounded)) {
    return rounded.toLocaleString('en-US');
  }
  return rounded.toString();
}

export function evaluateExpression(input: string): CalculatorResult | null {
  const tokens = tokenize(input);
  if (!tokens) return null;

  const parser = new Parser(tokens);
  const value = parser.parse();
  if (value === null || !Number.isFinite(value)) return null;

  return {
    expression: input.trim(),
    value,
    formatted: formatCalcNumber(value),
  };
}
