import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as math from 'mathjs';

export default function OdeSolver() {
  const [expr, setExpr] = useState('x - y');
  const [x0, setX0] = useState(0);
  const [y0, setY0] = useState(1);
  const [xTarget, setXTarget] = useState(4);
  const [stepH, setStepH] = useState(0.1);
  const canvasRef = useRef(null);

  const odeData = useMemo(() => {
    try {
      const compiled = math.compile(expr);
      const f = (x, y) => compiled.evaluate({ x, y });

      const startX = Number(x0);
      const startY = Number(y0);
      const endX = Number(xTarget);
      const hRaw = Math.max(0.01, Math.abs(Number(stepH)));
      const dir = endX >= startX ? 1 : -1;
      const h = dir * hRaw;
      const steps = Math.min(500, Math.ceil(Math.abs(endX - startX) / hRaw));

      const trajectory = [{ x: startX, y: startY }];
      let cx = startX;
      let cy = startY;

      for (let i = 0; i < steps; i++) {
        const k1 = f(cx, cy);
        const k2 = f(cx + h / 2, cy + (h * k1) / 2);
        const k3 = f(cx + h / 2, cy + (h * k2) / 2);
        const k4 = f(cx + h, cy + h * k3);
        cy = cy + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
        cx = cx + h;
        if (!isFinite(cy) || Math.abs(cy) > 1e5) break;
        trajectory.push({ x: cx, y: cy });
      }

      return {
        error: '',
        f,
        trajectory,
        finalPoint: trajectory[trajectory.length - 1]
      };
    } catch (err) {
      return { error: err.message, trajectory: [] };
    }
  }, [expr, x0, y0, xTarget, stepH]);

  useEffect(() => {
    if (odeData.error || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    const xMin = -5;
    const xMax = 6;
    const yMin = -5;
    const yMax = 6;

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

    // Slope field (isoclines)
    const cols = 22;
    const rows = 18;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i <= cols; i++) {
      for (let j = 0; j <= rows; j++) {
        const gx = xMin + (i / cols) * (xMax - xMin);
        const gy = yMin + (j / rows) * (yMax - yMin);
        const slope = odeData.f(gx, gy);
        if (typeof slope === 'number' && isFinite(slope)) {
          const angle = Math.atan(slope);
          const len = 9;
          const px = toPxX(gx);
          const py = toPxY(gy);
          ctx.beginPath();
          ctx.moveTo(px - len * Math.cos(angle), py + len * Math.sin(angle));
          ctx.lineTo(px + len * Math.cos(angle), py - len * Math.sin(angle));
          ctx.stroke();
        }
      }
    }

    // RK4 trajectory
    if (odeData.trajectory.length > 1) {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      odeData.trajectory.forEach((pt, idx) => {
        const px = toPxX(pt.x);
        const py = toPxY(pt.y);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Initial condition point
      const p0 = odeData.trajectory[0];
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(toPxX(p0.x), toPxY(p0.y), 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [odeData]);

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-title">EDO de Primer Orden y Campo de Pendientes</div>

        <div className="field">
          <label>dy/dx = f(x, y)</label>
          <input className="input" value={expr} onChange={(e) => setExpr(e.target.value)} />
        </div>

        <div className="row-2">
          <div className="field">
            <label>Condición inicial x₀</label>
            <input className="input" type="number" step="0.1" value={x0} onChange={(e) => setX0(e.target.value)} />
          </div>
          <div className="field">
            <label>Condición inicial y(x₀)</label>
            <input className="input" type="number" step="0.1" value={y0} onChange={(e) => setY0(e.target.value)} />
          </div>
        </div>

        <div className="row-2">
          <div className="field">
            <label>Evaluar hasta x =</label>
            <input className="input" type="number" step="0.2" value={xTarget} onChange={(e) => setXTarget(e.target.value)} />
          </div>
          <div className="field">
            <label>Paso h (RK4)</label>
            <input className="input" type="number" step="0.05" min="0.01" value={stepH} onChange={(e) => setStepH(e.target.value)} />
          </div>
        </div>

        {odeData.error ? (
          <div className="error-banner">{odeData.error}</div>
        ) : (
          odeData.finalPoint && (
            <div className="result-box">
              <div className="result-label">Solución Numérica RK4 en x = {odeData.finalPoint.x.toFixed(3)}</div>
              <div className="result-value">y({odeData.finalPoint.x.toFixed(3)}) ≈ {odeData.finalPoint.y.toFixed(6)}</div>
            </div>
          )
        )}
      </div>

      <div className="canvas-wrap">
        <canvas ref={canvasRef} />
        <div className="canvas-hud">
          <span>Segmentos grises: Campo de direcciones dy/dx</span>
          <span style={{ color: '#10b981' }}>━ Curva solución RK4</span>
        </div>
      </div>
    </div>
  );
}
