import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

const SUPER_MAP = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁺': '+',
};

const SUB_MAP = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

function convertUnicodeMath(str) {
  return str
    .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g, (m) => `^{${m.split('').map((c) => SUPER_MAP[c] || c).join('')}}`)
    .replace(/([₀₁₂₃₄₅₆₇₈₉]+)/g, (m) => `_{${m.split('').map((c) => SUB_MAP[c] || c).join('')}}`)
    .replace(/π/g, '\\pi ')
    .replace(/θ/g, '\\theta ')
    .replace(/λ/g, '\\lambda ')
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/μ/g, '\\mu ')
    .replace(/η/g, '\\eta ')
    .replace(/→/g, '\\to ')
    .replace(/≥/g, '\\ge ')
    .replace(/≤/g, '\\le ')
    .replace(/≠/g, '\\ne ')
    .replace(/±/g, '\\pm ')
    .replace(/·/g, '\\cdot ')
    .replace(/×/g, '\\times ')
    .replace(/√([A-Za-z0-9]+)/g, '\\sqrt{$1}');
}

function renderInlineLatex(tex, displayMode = false) {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return tex;
  }
}

/**
 * Renders inline & display KaTeX segments ($...$, $$...$$, \(...\), \[...\])
 * plus safe inline chemistry/algebra notation (e.g., H2O, x^2, Na+, O(log n)).
 */
function renderPlainWithAutoMath(segment, keyPrefix) {
  const autoPattern =
    /(\b(?:H2O|CO2|O2|N2|H2SO4|NH3|CH4|NaCl|CaCO3|HCl)\b|\b(?:Na|Mg|Al|Cl|Ca|Fe|Cu|Zn|K|H|O)\^(?:\d*[+-])|\b[A-Za-z0-9]+(?:[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[₀₁₂₃₄₅₆₇₈₉]+)|\b[A-Za-z]\^\{?[-+]?[A-Za-z0-9]+\}?|O\((?:[Nnh1]|log\s*[Nn]|N\s*log\s*[Nn]|N²|N\^2)\))/g;

  const pieces = [];
  let lastIdx = 0;
  let match;

  while ((match = autoPattern.exec(segment)) !== null) {
    if (match.index > lastIdx) {
      pieces.push(
        <React.Fragment key={`${keyPrefix}-t-${lastIdx}`}>
          {segment.slice(lastIdx, match.index)}
        </React.Fragment>
      );
    }

    const token = match[0];
    let tex = token;
    if (/^(H2O|CO2|O2|N2|H2SO4|NH3|CH4|NaCl|CaCO3|HCl)$/.test(token)) {
      tex = `\\text{${token.replace(/(\d+)/g, '}_{$1}\\text{').replace(/\\text\{\}$/, '')}}`;
      tex = token.replace(/([A-Za-z]+)(\d+)/g, '\\text{$1}_{$2}');
    } else if (/\^(?:\d*[+-])/.test(token)) {
      const [elem, charge] = token.split('^');
      tex = `\\text{${elem}}^{${charge}}`;
    } else {
      tex = convertUnicodeMath(token);
    }

    pieces.push(
      <span
        key={`${keyPrefix}-m-${match.index}`}
        className="ck-katex-inline"
        dangerouslySetInnerHTML={{ __html: renderInlineLatex(tex, false) }}
      />
    );
    lastIdx = match.index + token.length;
  }

  if (lastIdx < segment.length) {
    pieces.push(
      <React.Fragment key={`${keyPrefix}-t-${lastIdx}`}>
        {segment.slice(lastIdx)}
      </React.Fragment>
    );
  }

  return pieces;
}

export default function MathText({ text, className = '' }) {
  if (text === null || text === undefined) return null;
  const source = String(text);
  if (!source) return null;

  // Match $$...$$, \[...\], \(...\), or non-empty $...$ (avoid matching prices like "$10 and $20")
  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?!\d+(?:\s|$))[^\n$]+?\$)/g;

  const nodes = [];
  let lastIndex = 0;
  let match;
  let partIdx = 0;

  while ((match = tokenRegex.exec(source)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        ...renderPlainWithAutoMath(source.slice(lastIndex, match.index), `p${partIdx++}`)
      );
    }

    const raw = match[0];
    const isDisplay = raw.startsWith('$$') || raw.startsWith('\\[');
    const inner = raw.startsWith('$$') || raw.startsWith('\\[') || raw.startsWith('\\(')
      ? raw.slice(2, -2).trim()
      : raw.slice(1, -1).trim();

    const html = renderInlineLatex(convertUnicodeMath(inner), isDisplay);
    nodes.push(
      isDisplay ? (
        <span
          key={`k-${partIdx++}`}
          className="ck-katex-display"
          style={{ display: 'block', margin: '0.45rem 0' }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <span
          key={`k-${partIdx++}`}
          className="ck-katex-inline"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )
    );

    lastIndex = match.index + raw.length;
  }

  if (lastIndex < source.length) {
    nodes.push(...renderPlainWithAutoMath(source.slice(lastIndex), `p${partIdx++}`));
  }

  return <span className={className}>{nodes}</span>;
}
