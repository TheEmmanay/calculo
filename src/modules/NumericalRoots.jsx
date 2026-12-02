import React, { useState, useMemo } from 'react';
import * as math from 'mathjs';

export default function NumericalRoots() {
  const [method, setMethod] = useState('newton'); // 'bisection' | 'newton' | 'secant'
  const [expr, setExpr] = useState('x^3 - x - 2');
  const [x0, setX0] = useState(1.5);
  const [x1, setX1] = useState(2.0);
  const [tol, setTol] = useState(1e-6);
  const [maxIter, setMaxIter] = useState(25);

  const runData = useMemo(() => {
    try {
      const node = math.parse(expr);
      const f = (x) => node.compile().evaluate({ x });
      const rows = [];
      const tolerance = Number(tol);
      const limit = Math.min(100, Math.max(1, Number(maxIter)));

      if (method === 'newton') {
        const dfNode = math.derivative(node, 'x');
        const df = (x) => dfNode.compile().evaluate({ x });
        let curr = Number(x0);
        for (let i = 1; i <= limit; i++) {
          const fx = f(curr);
          const dfx = df(curr);
          if (Math.abs(dfx) < 1e-14) {
            return { error: 'Derivada cercana a cero; Newton-Raphson diverge.', rows };
          }
          const next = curr - fx / dfx;
          const errPct = next !== 0 ? Math.abs((next - curr) / next) * 100 : 0;
          rows.push({ iter: i, x: next, fx: f(next), errPct });
          if (Math.abs(next - curr) < tolerance || Math.abs(f(next)) < tolerance) break;
          curr = next;
        }
      } else if (method === 'bisection') {
        let a = Number(x0);
        let b = Number(x1);
        if (f(a) * f(b) >= 0) {
          return { error: 'f(a) y f(b) deben tener signos opuestos en el intervalo inicial.', rows: [] };
        }
        let prevMid = a;
        for (let i = 1; i <= limit; i++) {
          const mid = (a + b) / 2;
          const fMid = f(mid);
          const errPct = i === 1 ? 100 : Math.abs((mid - prevMid) / mid) * 100;
          rows.push({ iter: i, x: mid, fx: fMid, errPct });
          if (Math.abs(fMid) < tolerance || (b - a) / 2 < tolerance) break;
          if (f(a) * fMid < 0) b = mid;
          else a = mid;
          prevMid = mid;
        }
      } else {
        // Secant
        let p0 = Number(x0);
        let p1 = Number(x1);
        for (let i = 1; i <= limit; i++) {
          const f0 = f(p0);
          const f1 = f(p1);
          if (Math.abs(f1 - f0) < 1e-14) break;
          const p2 = p1 - (f1 * (p1 - p0)) / (f1 - f0);
          const errPct = p2 !== 0 ? Math.abs((p2 - p1) / p2) * 100 : 0;
          rows.push({ iter: i, x: p2, fx: f(p2), errPct });
          if (Math.abs(p2 - p1) < tolerance) break;
          p0 = p1;
          p1 = p2;
        }
      }

      return { error: '', rows, root: rows.length ? rows[rows.length - 1].x : null };
    } catch (err) {
      return { error: err.message, rows: [] };
    }
  }, [method, expr, x0, x1, tol, maxIter]);

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-title">Método Iterativo</div>

        <div className="pill-group">
          <button className={`pill ${method === 'newton' ? 'active' : ''}`} onClick={() => setMethod('newton')}>
            Newton-Raphson
          </button>
          <button className={`pill ${method === 'bisection' ? 'active' : ''}`} onClick={() => setMethod('bisection')}>
            Bisección
          </button>
          <button className={`pill ${method === 'secant' ? 'active' : ''}`} onClick={() => setMethod('secant')}>
            Secante
          </button>
        </div>

        <div className="field">
          <label>Ecuación f(x) = 0</label>
          <input className="input" value={expr} onChange={(e) => setExpr(e.target.value)} />
        </div>

        <div className="row-2">
          <div className="field">
            <label>{method === 'newton' ? 'Valor inicial x₀' : 'Extremo a / x₀'}</label>
            <input className="input" type="number" step="0.1" value={x0} onChange={(e) => setX0(e.target.value)} />
          </div>
          {method !== 'newton' && (
            <div className="field">
              <label>{method === 'bisection' ? 'Extremo b' : 'Segundo punto x₁'}</label>
              <input className="input" type="number" step="0.1" value={x1} onChange={(e) => setX1(e.target.value)} />
            </div>
          )}
        </div>

        <div className="row-2">
          <div className="field">
            <label>Tolerancia</label>
            <input className="input" type="number" step="0.00001" value={tol} onChange={(e) => setTol(e.target.value)} />
          </div>
          <div className="field">
            <label>Máx. Iteraciones</label>
            <input className="input" type="number" value={maxIter} onChange={(e) => setMaxIter(e.target.value)} />
          </div>
        </div>

        {runData.error ? (
          <div className="error-banner">{runData.error}</div>
        ) : (
          runData.root !== null && (
            <div className="result-box">
              <div className="result-label">Raíz Aproximada ({runData.rows.length} iteraciones)</div>
              <div className="result-value">x* ≈ {runData.root.toFixed(8)}</div>
            </div>
          )
        )}
      </div>

      <div className="panel">
        <div className="panel-title">Tabla de Convergencia</div>
        <div className="table-wrap" style={{ maxHeight: '420px', marginTop: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Iter (n)</th>
                <th>Aproximación xₙ</th>
                <th>f(xₙ)</th>
                <th>Error Relativo (%)</th>
              </tr>
            </thead>
            <tbody>
              {runData.rows.map((r) => (
                <tr key={r.iter}>
                  <td>{r.iter}</td>
                  <td>{r.x.toFixed(7)}</td>
                  <td>{r.fx.toExponential(3)}</td>
                  <td>{r.errPct.toFixed(5)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
