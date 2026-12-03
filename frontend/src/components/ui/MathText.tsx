import katex from "katex";
import { Fragment, useMemo } from "react";

/**
 * Renders text containing inline LaTeX between `$...$` using KaTeX.
 * Plain text segments are rendered as normal React text (escaped).
 */
export function MathText({ text, className, bigFractions = false }: { text: string; className?: string; bigFractions?: boolean }) {
  const parts = useMemo(() => {
    const out: Array<{ math: boolean; value: string }> = [];
    const re = /\$([^$]+)\$/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push({ math: false, value: text.slice(last, m.index) });
      out.push({
        math: true,
        value: katex.renderToString(bigFractions ? m[1].replace(/\\frac/g, "\\dfrac") : m[1], { throwOnError: false, output: "htmlAndMathml", strict: "ignore" }),
      });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ math: false, value: text.slice(last) });
    return out;
  }, [text, bigFractions]);

  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.math ? <span key={i} dangerouslySetInnerHTML={{ __html: p.value }} /> : <Fragment key={i}>{p.value}</Fragment>,
      )}
    </span>
  );
}
