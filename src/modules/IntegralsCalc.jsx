import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as math from 'mathjs';

function simpsonIntegrate(fn, a, b, n = 400) {
  const h = (b - a) / n;
  let sum = fn(a) + fn(b);
  for (let i = 1; i < n; i++) {
    const x = a + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * fn(x);
  }
  return (h / 3) * sum;
}

export default function IntegralsCalc() {
  const [expr, setExpr] = useState('sin(x) + 1.5');
  const [a, setA] = useState(0);
  const [b, setB] = useState(4.7124);
  const [subIntervals, setSubIntervals] = useState(200);
  const canvasRef = useRef(null);

  const results = useMemo(() => {
    try {
      const node = math.parse(expr);
      const derivNode = math.derivative(node, 'x');
      const f = (x) => node.compile().evaluate({ x });
      const df = (x) => derivNode.compile().evaluate({ x });

      const low = Number(a);
      const high = Number(b);
      const n = Math.max(10, Math.floor(Number(subIntervals) / 2) * 2);

      const definiteArea = simpsonIntegrate(f, low, high, n);
      const absArea = simpsonIntegrate((x) => Math.abs(f(x)), low, high, n);
      const arcLength = simpsonIntegrate((x) => Math.sqrt(1 + Math.pow(df(x), 2)), low, high, n);
      const revolutionVol = Math.PI * simpsonIntegrate((x) => Math.pow(f(x), 2), low, high, n);

      return {
        error: '',
        definiteArea,
        absArea,
        arcLength,
        revolutionVol,
        f
      };
    } catch (err) {
      return { error: err.message };
    }
  }, [expr, a, b, subIntervals]);

  useEffect(() => {
    if (results.error || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    const low = Number(a);
    const high = Number(b);
    const span = Math.max(Math.abs(high - low), 2);
    const xMin = Math.min(low, high) - span * 0.35;
    const xMax = Math.max(low, high) + span * 0.35;
    const yMin = -4;
    const yMax = 5;

    const toPxX = (x) => ((x - xMin) / (xMax - xMin)) * W;
    const toPxY = (y) => H - ((y - yMin) / (yMax - yMin)) * H;

    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, W, H);

    // Shaded area under curve [a, b]
    ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.beginPath();
    ctx.moveTo(toPxX(low), toPxY(0));
    const steps = 250;
    for (let i = 0; i <= steps; i++) {
      const x = low + (i / steps) * (high - low);
      const y = results.f(x);
      if (isFinite(y)) ctx.lineTo(toPxX(x), toPxY(y));
    }
    ctx.lineTo(toPxX(high), toPxY(0));
    ctx.closePath();
    ctx.fill();

    // Axes
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, toPxY(0));
    ctx.lineTo(W, toPxY(0));
    ctx.moveTo(toPxX(0), 0);
    ctx.lineTo(toPxX(0), H);
    ctx.stroke();

    // Function curve
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 500; i++) {
      const x = xMin + (i / 500) * (xMax - xMin);
      const y = results.f(x);
      if (isFinite(y)) {
        if (i === 0) ctx.moveTo(toPxX(x), toPxY(y));
        else ctx.lineTo(toPxX(x), toPxY(y));
      }
    }
    ctx.stroke();
  }, [results, a, b]);

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-title">Cálculo Integral (Simpson Compuesto)</div>

        <div className="field">
          <label>Integrando f(x)</label>
          <input className="input" value={expr} onChange={(e) => setExpr(e.target.value)} />
        </div>

        <div className="row-3">
          <div className="field">
            <label>Límite a</label>
            <input className="input" type="number" step="0.1" value={a} onChange={(e) => setA(e.target.value)} />
          </div>
          <div className="field">
            <label>Límite b</label>
            <input className="input" type="number" step="0.1" value={b} onChange={(e) => setB(e.target.value)} />
          </div>
          <div className="field">
            <label>Subintervalos</label>
            <input className="input" type="number" step="10" min="10" value={subIntervals} onChange={(e) => setSubIntervals(e.target.value)} />
          </div>
        </div>

        {results.error ? (
          <div className="error-banner">{results.error}</div>
        ) : (
          <>
            <div className="result-box">
              <div className="result-label">Integral Definida ∫ f(x) dx</div>
              <div className="result-value">{results.definiteArea.toFixed(6)}</div>
            </div>
            <div className="result-box">
              <div className="result-label">Área Geométrica Total ∫ |f(x)| dx</div>
              <div className="result-value">{results.absArea.toFixed(6)} u²</div>
            </div>
            <div className="result-box">
              <div className="result-label">Longitud de Arco L = ∫ √(1 + [f'(x)]²) dx</div>
              <div className="result-value" style={{ color: 'var(--amber)' }}>{results.arcLength.toFixed(6)} u</div>
            </div>
            <div className="result-box">
              <div className="result-label">Volumen Sólido Revolución (Eje X) π ∫ [f(x)]² dx</div>
              <div className="result-value" style={{ color: 'var(--violet)' }}>{results.revolutionVol.toFixed(6)} u³</div>
            </div>
          </>
        )}
      </div>

      <div className="canvas-wrap">
        <canvas ref={canvasRef} />
        <div className="canvas-hud">
          <span>Área sombreada en [{a}, {b}]</span>
          <span>Método: Regla de Simpson 1/3</span>
        </div>
      </div>
    </div>
  );
}
