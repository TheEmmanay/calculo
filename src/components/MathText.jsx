import React, { useMemo } from 'react';
import katex from 'katex';

export default function MathText({ tex, block = false }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        displayMode: block
      });
    } catch {
      return tex;
    }
  }, [tex, block]);

  return (
    <span
      className="katex-wrap"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
