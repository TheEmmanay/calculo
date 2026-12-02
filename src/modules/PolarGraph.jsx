import React, { useState, useRef, useEffect } from 'react';
import * as math from 'mathjs';

const PRESETS = [
  { name: 'Rosa de 4 pétalos', expr: '4 * cos(2 * theta)', maxT: 6.2832 },
  { name: 'Cardioide', expr: '2.5 * (1 + cos(theta))', maxT: 6.2832 },
  { name: 'Espiral de Arquímedes', expr: '0.4 * theta', maxT: 12.5664 },
  { name: 'Caracol de Pascal', expr: '2 + 3 * sin(theta)', maxT: 6.2832 }
];

export default function PolarGraph() {
  const [expr, setExpr] = useState('4 * cos(2 * theta)');
  const [thetaMax, setThetaMax] = useState(6.2832);
  const [rScale, setRScale] = useState(5);
  const [error, setError] = useState('');

  // Coordinate converter state
  const [cx, setCx] = useState(3);
  const [cy, setCy] = useState(4);
  const [cz, setCz] = useState(5);

  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;
    const ox = W / 2;
    const oy = H / 2;
    const maxPx = Math.min(W, H) * 0.43;

    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, W, H);

    // Polar rings
    const rings = 5;
    ctx.font = '11px monospace';
    ctx.fillStyle = '#64748b';
    for (let i = 1; i <= rings; i++) {
      const rad = (i / rings) * maxPx;
      ctx.strokeStyle = '#152036';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ox, oy, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillText(((i / rings) * rScale).toFixed(1), ox + rad + 4, oy - 3);
    }

    // Angle rays every 30 deg
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      ctx.strokeStyle = deg % 90 === 0 ? '#334155' : '#111a2b';
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + maxPx * Math.cos(rad), oy - maxPx * Math.sin(rad));
      ctx.stroke();
    }

    try {
      setError('');
      const compiled = math.compile(expr);
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const samples = 1200;
      let started = false;
      for (let i = 0; i <= samples; i++) {
        const theta = (i / samples) * Number(thetaMax);
        const r = compiled.evaluate({ theta });
        if (typeof r === 'number' && isFinite(r)) {
          const x = r * Math.cos(theta);
          const y = r * Math.sin(theta);
          const px = ox + (x / rScale) * maxPx;
          const py = oy - (y / rScale) * maxPx;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
      }
      ctx.stroke();
    } catch (err) {
      setError(err.message);
    }
  }, [expr, thetaMax, rScale]);

  const r2d = Math.hypot(cx, cy);
  const thetaDeg = (Math.atan2(cy, cx) * 180) / Math.PI;
  const rho3d = Math.hypot(cx, cy, cz);
  const phiDeg = rho3d === 0 ? 0 : (Math.acos(cz / rho3d) * 180) / Math.PI;

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-title">Curva Polar r(θ)</div>

        <div className="pill-group">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              className="pill"
              onClick={() => {
                setExpr(p.expr);
                setThetaMax(p.maxT);
              }}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="field">
          <label>r(theta) =</label>
          <input className="input" value={expr} onChange={(e) => setExpr(e.target.value)} />
        </div>

        <div className="row-2">
          <div className="field">
            <label>θ máximo (rad)</label>
            <input className="input" type="number" step="0.1" value={thetaMax} onChange={(e) => setThetaMax(e.target.value)} />
          </div>
          <div className="field">
            <label>Radio máximo</label>
            <input className="input" type="number" min="1" value={rScale} onChange={(e) => setRScale(Number(e.target.value) || 5)} />
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <hr style={{ borderColor: 'var(--border)', margin: '1rem 0' }} />

        <div className="panel-title">Conversor de Coordenadas (3D)</div>
        <div className="row-3">
          <div className="field">
            <label>x</label>
            <input className="input" type="number" value={cx} onChange={(e) => setCx(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>y</label>
            <input className="input" type="number" value={cy} onChange={(e) => setCy(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>z</label>
            <input className="input" type="number" value={cz} onChange={(e) => setCz(Number(e.target.value))} />
          </div>
        </div>

        <div className="result-box">
          <div className="result-label">Polares / Cilíndricas (r, θ, z)</div>
          <div className="result-value">
            r = {r2d.toFixed(4)} | θ = {thetaDeg.toFixed(2)}° ({((thetaDeg * Math.PI) / 180).toFixed(4)} rad) | z = {cz}
          </div>
        </div>

        <div className="result-box">
          <div className="result-label">Esféricas (ρ, θ, φ)</div>
          <div className="result-value">
            ρ = {rho3d.toFixed(4)} | θ = {thetaDeg.toFixed(2)}° | φ = {phiDeg.toFixed(2)}°
          </div>
        </div>
      </div>

      <div className="canvas-wrap">
        <canvas ref={canvasRef} />
        <div className="canvas-hud">
          <span>Rejilla Polar Concéntrica (pasos de 30°)</span>
          <span>r(θ) = {expr}</span>
        </div>
      </div>
    </div>
  );
}
