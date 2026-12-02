import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as math from 'mathjs';
import { Download, RotateCcw, Plus, Trash2 } from 'lucide-react';

const COLORS = ['#38bdf8', '#10b981', '#f59e0b', '#f43f5e', '#a78bfa'];

export default function Graph2D() {
  const [mode, setMode] = useState('cartesian'); // 'cartesian' | 'parametric'
  const [funcs, setFuncs] = useState([
    { id: 1, expr: 'sin(x) * exp(-0.15 * x)', color: COLORS[0], visible: true },
    { id: 2, expr: 'cos(x)', color: COLORS[1], visible: true }
  ]);
  const [paramX, setParamX] = useState('16 * sin(t)^3');
  const [paramY, setParamY] = useState('13 * cos(t) - 5 * cos(2*t) - 2 * cos(3*t) - cos(4*t)');
  const [tMin, setTMin] = useState(0);
  const [tMax, setTMax] = useState(6.2832);

  const [viewport, setViewport] = useState({ xMin: -10, xMax: 10, yMin: -7, yMax: 7 });
  const [cursorCoords, setCursorCoords] = useState({ x: 0, y: 0 });
  const [error, setError] = useState('');

  const canvasRef = useRef(null);
  const dragRef = useRef({ dragging: false, startX: 0, startY: 0, orig: null });

  const addFunc = () => {
    if (funcs.length >= 5) return;
    setFuncs([
      ...funcs,
      { id: Date.now(), expr: '0.2 * x^2 - 2', color: COLORS[funcs.length % COLORS.length], visible: true }
    ]);
  };

  const updateFunc = (id, expr) => {
    setFuncs(funcs.map((f) => (f.id === id ? { ...f, expr } : f)));
  };

  const removeFunc = (id) => {
    setFuncs(funcs.filter((f) => f.id !== id));
  };

  const draw = useCallback(() => {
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

    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, W, H);

    const { xMin, xMax, yMin, yMax } = viewport;
    const toPxX = (x) => ((x - xMin) / (xMax - xMin)) * W;
    const toPxY = (y) => H - ((y - yMin) / (yMax - yMin)) * H;

    // Grid spacing
    const spanX = xMax - xMin;
    const rawStep = spanX / 10;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;

    ctx.lineWidth = 1;
    ctx.font = '11px monospace';
    ctx.fillStyle = '#64748b';

    const firstX = Math.ceil(xMin / step) * step;
    for (let x = firstX; x <= xMax; x += step) {
      const px = toPxX(x);
      ctx.strokeStyle = Math.abs(x) < step * 0.01 ? '#475569' : '#131c2e';
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, H);
      ctx.stroke();
      if (Math.abs(x) > step * 0.01) {
        ctx.fillText(Number(x.toFixed(3)), px + 3, Math.min(Math.max(toPxY(0) + 14, 14), H - 6));
      }
    }

    const firstY = Math.ceil(yMin / step) * step;
    for (let y = firstY; y <= yMax; y += step) {
      const py = toPxY(y);
      ctx.strokeStyle = Math.abs(y) < step * 0.01 ? '#475569' : '#131c2e';
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(W, py);
      ctx.stroke();
      if (Math.abs(y) > step * 0.01) {
        ctx.fillText(Number(y.toFixed(3)), Math.min(Math.max(toPxX(0) + 5, 6), W - 40), py - 4);
      }
    }

    setError('');

    if (mode === 'cartesian') {
      funcs.forEach((fn) => {
        if (!fn.visible || !fn.expr.trim()) return;
        try {
          const compiled = math.compile(fn.expr);
          ctx.strokeStyle = fn.color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          let penDown = false;
          const samples = Math.max(600, Math.floor(W * 1.5));
          for (let i = 0; i <= samples; i++) {
            const x = xMin + (i / samples) * (xMax - xMin);
            const y = compiled.evaluate({ x });
            if (typeof y !== 'number' || !isFinite(y) || Math.abs(y) > 1e5) {
              penDown = false;
              continue;
            }
            const px = toPxX(x);
            const py = toPxY(y);
            if (!penDown) {
              ctx.moveTo(px, py);
              penDown = true;
            } else {
              ctx.lineTo(px, py);
            }
          }
          ctx.stroke();
        } catch (err) {
          setError(`Error en "${fn.expr}": ${err.message}`);
        }
      });
    } else {
      try {
        const cx = math.compile(paramX);
        const cy = math.compile(paramY);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        const steps = 1000;
        let started = false;
        for (let i = 0; i <= steps; i++) {
          const t = Number(tMin) + (i / steps) * (Number(tMax) - Number(tMin));
          const x = cx.evaluate({ t });
          const y = cy.evaluate({ t });
          if (typeof x === 'number' && typeof y === 'number' && isFinite(x) && isFinite(y)) {
            const px = toPxX(x);
            const py = toPxY(y);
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
        setError(`Error paramétrico: ${err.message}`);
      }
    }
  }, [funcs, mode, paramX, paramY, tMin, tMax, viewport]);

  useEffect(() => {
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [draw]);

  const handleWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.12 : 0.89;
    const { xMin, xMax, yMin, yMax } = viewport;
    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const hw = ((xMax - xMin) / 2) * factor;
    const hh = ((yMax - yMin) / 2) * factor;
    setViewport({ xMin: cx - hw, xMax: cx + hw, yMin: cy - hh, yMax: cy + hh });
  };

  const handleMouseDown = (e) => {
    dragRef.current = { dragging: true, startX: e.clientX, startY: e.clientY, orig: { ...viewport } };
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const { xMin, xMax, yMin, yMax } = viewport;
    const x = xMin + ((e.clientX - rect.left) / rect.width) * (xMax - xMin);
    const y = yMax - ((e.clientY - rect.top) / rect.height) * (yMax - yMin);
    setCursorCoords({ x, y });

    if (!dragRef.current.dragging) return;
    const dxPx = e.clientX - dragRef.current.startX;
    const dyPx = e.clientY - dragRef.current.startY;
    const orig = dragRef.current.orig;
    const dx = (dxPx / rect.width) * (orig.xMax - orig.xMin);
    const dy = (dyPx / rect.height) * (orig.yMax - orig.yMin);
    setViewport({
      xMin: orig.xMin - dx,
      xMax: orig.xMax - dx,
      yMin: orig.yMin + dy,
      yMax: orig.yMax + dy
    });
  };

  const handleMouseUp = () => {
    dragRef.current.dragging = false;
  };

  const exportPNG = () => {
    const link = document.createElement('a');
    link.download = 'grafica-2d.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-title">
          <span>Configuración de Curvas</span>
          <button className="btn btn-sm" onClick={() => setViewport({ xMin: -10, xMax: 10, yMin: -7, yMax: 7 })}>
            <RotateCcw size={14} /> Centrar
          </button>
        </div>

        <div className="pill-group">
          <button className={`pill ${mode === 'cartesian' ? 'active' : ''}`} onClick={() => setMode('cartesian')}>
            Explícita y = f(x)
          </button>
          <button className={`pill ${mode === 'parametric' ? 'active' : ''}`} onClick={() => setMode('parametric')}>
            Paramétrica (x(t), y(t))
          </button>
        </div>

        {mode === 'cartesian' ? (
          <>
            {funcs.map((f, idx) => (
              <div className="field" key={f.id}>
                <label style={{ color: f.color }}>f{idx + 1}(x)</label>
                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  <input
                    className="input"
                    value={f.expr}
                    onChange={(e) => updateFunc(f.id, e.target.value)}
                    placeholder="Ej. sin(x) + x^2"
                  />
                  {funcs.length > 1 && (
                    <button className="btn btn-sm" onClick={() => removeFunc(f.id)} title="Eliminar">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {funcs.length < 5 && (
              <button className="btn btn-sm" onClick={addFunc} style={{ width: '100%', marginTop: '0.25rem' }}>
                <Plus size={14} /> Agregar Función
              </button>
            )}
          </>
        ) : (
          <>
            <div className="field">
              <label>x(t)</label>
              <input className="input" value={paramX} onChange={(e) => setParamX(e.target.value)} />
            </div>
            <div className="field">
              <label>y(t)</label>
              <input className="input" value={paramY} onChange={(e) => setParamY(e.target.value)} />
            </div>
            <div className="row-2">
              <div className="field">
                <label>t inicial</label>
                <input className="input" type="number" step="0.1" value={tMin} onChange={(e) => setTMin(e.target.value)} />
              </div>
              <div className="field">
                <label>t final</label>
                <input className="input" type="number" step="0.1" value={tMax} onChange={(e) => setTMax(e.target.value)} />
              </div>
            </div>
          </>
        )}

        <div className="row-2" style={{ marginTop: '0.85rem' }}>
          <div className="field">
            <label>X mín / máx</label>
            <div className="row-2">
              <input
                className="input"
                type="number"
                value={Number(viewport.xMin.toFixed(2))}
                onChange={(e) => setViewport({ ...viewport, xMin: Number(e.target.value) })}
              />
              <input
                className="input"
                type="number"
                value={Number(viewport.xMax.toFixed(2))}
                onChange={(e) => setViewport({ ...viewport, xMax: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="field">
            <label>Y mín / máx</label>
            <div className="row-2">
              <input
                className="input"
                type="number"
                value={Number(viewport.yMin.toFixed(2))}
                onChange={(e) => setViewport({ ...viewport, yMin: Number(e.target.value) })}
              />
              <input
                className="input"
                type="number"
                value={Number(viewport.yMax.toFixed(2))}
                onChange={(e) => setViewport({ ...viewport, yMax: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>

        <button className="btn btn-primary" onClick={exportPNG} style={{ width: '100%', marginTop: '0.5rem' }}>
          <Download size={15} /> Exportar Gráfica PNG
        </button>

        {error && <div className="error-banner">{error}</div>}
      </div>

      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ cursor: 'grab' }}
        />
        <div className="canvas-hud">
          <span>Arrastra para mover · Rueda para zoom</span>
          <span>
            Cursor: ({cursorCoords.x.toFixed(3)}, {cursorCoords.y.toFixed(3)})
          </span>
        </div>
      </div>
    </div>
  );
}
