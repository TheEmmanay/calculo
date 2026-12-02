import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as math from 'mathjs';
import MathText from '../components/MathText.jsx';

export default function Surface3D() {
  const [expr, setExpr] = useState('sin(sqrt(x^2 + y^2)) * 2');
  const [range, setRange] = useState(5);
  const [x0, setX0] = useState(1.2);
  const [y0, setY0] = useState(0.8);
  const [angles, setAngles] = useState({ yaw: 0.65, pitch: 0.55 });

  const canvasRef = useRef(null);
  const dragRef = useRef({ dragging: false, lx: 0, ly: 0 });

  const gradData = useMemo(() => {
    try {
      const node = math.parse(expr);
      const dxNode = math.derivative(node, 'x');
      const dyNode = math.derivative(node, 'y');

      const f = node.compile();
      const fx = dxNode.compile();
      const fy = dyNode.compile();

      const xv = Number(x0);
      const yv = Number(y0);
      const zVal = f.evaluate({ x: xv, y: yv });
      const gx = fx.evaluate({ x: xv, y: yv });
      const gy = fy.evaluate({ x: xv, y: yv });

      return {
        error: '',
        dxTex: dxNode.toTex(),
        dyTex: dyNode.toTex(),
        zVal,
        gx,
        gy,
        mag: Math.hypot(gx, gy),
        f
      };
    } catch (err) {
      return { error: err.message };
    }
  }, [expr, x0, y0]);

  useEffect(() => {
    if (gradData.error || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, W, H);

    const { yaw, pitch } = angles;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const scale = Math.min(W, H) / (range * 3.1);
    const project = (x, y, z) => {
      const x1 = x * cosY - y * sinY;
      const y1 = x * sinY + y * cosY;
      const y2 = y1 * cosP - z * sinP;
      return [W / 2 + x1 * scale, H / 2 + y2 * scale];
    };

    const gridN = 28;
    const step = (2 * range) / gridN;
    const pts = [];

    for (let i = 0; i <= gridN; i++) {
      const row = [];
      const x = -range + i * step;
      for (let j = 0; j <= gridN; j++) {
        const y = -range + j * step;
        let z = 0;
        try {
          z = gradData.f.evaluate({ x, y });
          if (!isFinite(z)) z = 0;
        } catch {
          z = 0;
        }
        row.push({ x, y, z, p: project(x, y, z) });
      }
      pts.push(row);
    }

    // Draw mesh lines with height coloring
    for (let i = 0; i < gridN; i++) {
      for (let j = 0; j < gridN; j++) {
        const p00 = pts[i][j];
        const p10 = pts[i + 1][j];
        const p01 = pts[i][j + 1];

        const normH = Math.max(0, Math.min(1, (p00.z + 2.5) / 5));
        const r = Math.round(56 + normH * 190);
        const g = Math.round(189 - normH * 90);
        const b = Math.round(248 - normH * 140);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.72)`;
        ctx.lineWidth = 1.1;

        ctx.beginPath();
        ctx.moveTo(p00.p[0], p00.p[1]);
        ctx.lineTo(p10.p[0], p10.p[1]);
        ctx.moveTo(p00.p[0], p00.p[1]);
        ctx.lineTo(p01.p[0], p01.p[1]);
        ctx.stroke();
      }
    }

    // Highlight point (x0, y0, z0)
    const pt3d = project(Number(x0), Number(y0), gradData.zVal);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(pt3d[0], pt3d[1], 5.5, 0, Math.PI * 2);
    ctx.fill();
  }, [gradData, range, angles, x0, y0]);

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-title">Superficie 3D z = f(x, y) y Gradiente</div>

        <div className="field">
          <label>Superficie z = f(x, y)</label>
          <input className="input" value={expr} onChange={(e) => setExpr(e.target.value)} />
        </div>

        <div className="row-3">
          <div className="field">
            <label>Rango ±</label>
            <input className="input" type="number" min="1" max="20" value={range} onChange={(e) => setRange(Number(e.target.value) || 5)} />
          </div>
          <div className="field">
            <label>Punto x₀</label>
            <input className="input" type="number" step="0.2" value={x0} onChange={(e) => setX0(e.target.value)} />
          </div>
          <div className="field">
            <label>Punto y₀</label>
            <input className="input" type="number" step="0.2" value={y0} onChange={(e) => setY0(e.target.value)} />
          </div>
        </div>

        {gradData.error ? (
          <div className="error-banner">{gradData.error}</div>
        ) : (
          <>
            <div className="result-box">
              <div className="result-label">Derivadas Parciales</div>
              <div className="result-value" style={{ fontSize: '0.86rem' }}>
                <MathText tex={`\\frac{\\partial f}{\\partial x} = ${gradData.dxTex}`} />
                <br />
                <MathText tex={`\\frac{\\partial f}{\\partial y} = ${gradData.dyTex}`} />
              </div>
            </div>

            <div className="result-box">
              <div className="result-label">Vector Gradiente ∇f({x0}, {y0})</div>
              <div className="result-value">
                ⟨{gradData.gx.toFixed(4)}, {gradData.gy.toFixed(4)}⟩
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                z({x0}, {y0}) = {gradData.zVal.toFixed(4)} · ||∇f|| = {gradData.mag.toFixed(4)}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          onMouseDown={(e) => {
            dragRef.current = { dragging: true, lx: e.clientX, ly: e.clientY };
          }}
          onMouseMove={(e) => {
            if (!dragRef.current.dragging) return;
            const dx = e.clientX - dragRef.current.lx;
            const dy = e.clientY - dragRef.current.ly;
            dragRef.current = { dragging: true, lx: e.clientX, ly: e.clientY };
            setAngles((prev) => ({
              yaw: prev.yaw + dx * 0.01,
              pitch: Math.max(-1.4, Math.min(1.4, prev.pitch + dy * 0.01))
            }));
          }}
          onMouseUp={() => {
            dragRef.current.dragging = false;
          }}
          onMouseLeave={() => {
            dragRef.current.dragging = false;
          }}
          style={{ cursor: 'grab' }}
        />
        <div className="canvas-hud">
          <span>Arrastra con el mouse para rotar la malla 3D</span>
          <span>Punto rojo: ({x0}, {y0}, z₀)</span>
        </div>
      </div>
    </div>
  );
}