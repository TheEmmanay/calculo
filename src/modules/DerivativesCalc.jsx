import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as math from 'mathjs';
import MathText from '../components/MathText.jsx';

export default function DerivativesCalc() {
  const [expr, setExpr] = useState('x^3 - 3*x + 1');
  const [pointA, setPointA] = useState(1.5);
  const canvasRef = useRef(null);

  const analysis = useMemo(() => {
    try {
      const node = math.parse(expr);
      const d1 = math.derivative(node, 'x');
      const d2 = math.derivative(d1, 'x');
      const d3 = math.derivative(d2, 'x');

      const a = Number(pointA);
      const fCompiled = node.compile();
      const d1Compiled = d1.compile();
      const d2Compiled = d2.compile();

      const fa = fCompiled.evaluate({ x: a });
      const d1a = d1Compiled.evaluate({ x: a });
      const d2a = d2Compiled.evaluate({ x: a });

      // Lateral limits around x -> a
      const h = 1e-6;
      const limLeft = fCompiled.evaluate({ x: a - h });
      const limRight = fCompiled.evaluate({ x: a + h });

      return {
        error: '',
        d1Str: d1.toString(),
        d2Str: d2.toString(),
        d3Str: d3.toString(),
        d1Tex: d1.toTex(),
        d2Tex: d2.toTex(),
        fa,
        d1a,
        d2a,
        limLeft,
        limRight,
        tangentEq: `y = ${d1a.toFixed(4)}*(x - ${a}) + ${fa.toFixed(4)}`,
        fCompiled,
        d1Compiled
      };
    } catch (err) {
      return { error: err.message };
    }
  }, [expr, pointA]);

  useEffect(() => {
    if (analysis.error || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    const a = Number(pointA);
    const xMin = a - 5;
    const xMax = a + 5;
    const yMin = -8;
    const yMax = 8;

    const toPxX = (x) => ((x - xMin) / (xMax - xMin)) * W;
    const toPxY = (y) => H - ((y - yMin) / (yMax - yMin)) * H;

    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, W, H);

    // Axes
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, toPxY(0));
    ctx.lineTo(W, toPxY(0));
    ctx.moveTo(toPxX(0), 0);
    ctx.lineTo(toPxX(0), H);
    ctx.stroke();

    const plotFn = (fn, color, dash = []) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.setLineDash(dash);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 500; i++) {
        const x = xMin + (i / 500) * (xMax - xMin);
        const y = fn(x);
        if (typeof y === 'number' && isFinite(y) && Math.abs(y) < 1e4) {
          const px = toPxX(x);
          const py = toPxY(y);
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    // f(x), f'(x) and tangent line
    plotFn((x) => analysis.fCompiled.evaluate({ x }), '#38bdf8');
    plotFn((x) => analysis.d1Compiled.evaluate({ x }), '#10b981', [5, 5]);
    plotFn((x) => analysis.d1a * (x - a) + analysis.fa, '#f59e0b');

    // Point (a, f(a))
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(toPxX(a), toPxY(analysis.fa), 5, 0, Math.PI * 2);
    ctx.fill();
  }, [analysis, pointA]);

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-title">Derivación Simbólica y Límites</div>

        <div className="field">
          <label>Función f(x)</label>
          <input className="input" value={expr} onChange={(e) => setExpr(e.target.value)} />
        </div>

        <div className="field">
          <label>Punto de evaluación x = a</label>
          <input className="input" type="number" step="0.1" value={pointA} onChange={(e) => setPointA(e.target.value)} />
        </div>

        {analysis.error ? (
          <div className="error-banner">{analysis.error}</div>
        ) : (
          <>
            <div className="result-box">
              <div className="result-label">Primera Derivada f'(x)</div>
              <div className="result-value">
                <MathText tex={`f'(x) = ${analysis.d1Tex}`} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                f'({pointA}) = {analysis.d1a.toFixed(6)}
              </div>
            </div>

            <div className="result-box">
              <div className="result-label">Segunda Derivada f''(x)</div>
              <div className="result-value">
                <MathText tex={`f''(x) = ${analysis.d2Tex}`} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                f''({pointA}) = {analysis.d2a.toFixed(6)} ({analysis.d2a > 0 ? 'Cóncava hacia arriba' : analysis.d2a < 0 ? 'Cóncava hacia abajo' : 'Posible inflexión'})
              </div>
            </div>

            <div className="result-box">
              <div className="result-label">Límites Laterales en x → {pointA}</div>
              <div className="result-value" style={{ fontSize: '0.84rem' }}>
                lim(x→a⁻) = {analysis.limLeft.toFixed(6)} <br />
                lim(x→a⁺) = {analysis.limRight.toFixed(6)}
              </div>
            </div>

            <div className="result-box">
              <div className="result-label">Recta Tangente en ({pointA}, {analysis.fa.toFixed(3)})</div>
              <div className="result-value" style={{ color: 'var(--amber)', fontSize: '0.84rem' }}>
                {analysis.tangentEq}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="canvas-wrap">
        <canvas ref={canvasRef} />
        <div className="canvas-hud">
          <span style={{ color: '#38bdf8' }}>━ f(x)</span>
          <span style={{ color: '#10b981' }}>┄ f'(x)</span>
          <span style={{ color: '#f59e0b' }}>━ Recta Tangente</span>
        </div>
      </div>
    </div>
  );
}
