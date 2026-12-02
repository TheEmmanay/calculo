import React, { useState, useMemo } from 'react';
import * as math from 'mathjs';

const DEFAULT_3X3 = [
  [3, 2, -1],
  [2, -2, 4],
  [-1, 0.5, -1]
];
const DEFAULT_B3 = [1, -2, 0];

export default function LinearAlgebra() {
  const [size, setSize] = useState(3);
  const [matrixA, setMatrixA] = useState(DEFAULT_3X3);
  const [vectorB, setVectorB] = useState(DEFAULT_B3);

  const changeSize = (newSize) => {
    setSize(newSize);
    const newA = Array.from({ length: newSize }, (_, r) =>
      Array.from({ length: newSize }, (_, c) => (r === c ? 2 : r + c === newSize - 1 ? 1 : 0))
    );
    const newB = Array.from({ length: newSize }, (_, i) => i + 1);
    setMatrixA(newA);
    setVectorB(newB);
  };

  const updateCell = (r, c, val) => {
    const copy = matrixA.map((row) => [...row]);
    copy[r][c] = Number(val);
    setMatrixA(copy);
  };

  const updateB = (r, val) => {
    const copy = [...vectorB];
    copy[r] = Number(val);
    setVectorB(copy);
  };

  const results = useMemo(() => {
    try {
      const det = math.det(matrixA);
      const trace = math.trace(matrixA);
      const transpose = math.transpose(matrixA);
      let inv = null;
      let solution = null;

      if (Math.abs(det) > 1e-10) {
        inv = math.inv(matrixA);
        solution = math.lusolve(matrixA, vectorB).map((row) => row[0]);
      }

      return { error: '', det, trace, transpose, inv, solution };
    } catch (err) {
      return { error: err.message };
    }
  }, [matrixA, vectorB]);

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-title">Dimensión de Matriz Cuadrada</div>

        <div className="pill-group">
          {[2, 3, 4].map((n) => (
            <button key={n} className={`pill ${size === n ? 'active' : ''}`} onClick={() => changeSize(n)}>
              {n} × {n}
            </button>
          ))}
        </div>

        <div className="field">
          <label>Matriz A</label>
          <div style={{ display: 'grid', gap: '0.4rem' }}>
            {matrixA.map((row, r) => (
              <div key={r} style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, 1fr)`, gap: '0.4rem' }}>
                {row.map((val, c) => (
                  <input
                    key={c}
                    className="input"
                    type="number"
                    step="0.5"
                    value={val}
                    onChange={(e) => updateCell(r, c, e.target.value)}
                    style={{ textAlign: 'center', padding: '0.45rem 0.25rem' }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Vector Independiente b (para A·x = b)</label>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, 1fr)`, gap: '0.4rem' }}>
            {vectorB.map((val, r) => (
              <input
                key={r}
                className="input"
                type="number"
                step="0.5"
                value={val}
                onChange={(e) => updateB(r, e.target.value)}
                style={{ textAlign: 'center' }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">Propiedades y Descomposición</div>

        {results.error ? (
          <div className="error-banner">{results.error}</div>
        ) : (
          <>
            <div className="row-2">
              <div className="result-box" style={{ marginTop: 0 }}>
                <div className="result-label">Determinante det(A)</div>
                <div className="result-value">{results.det.toFixed(6)}</div>
              </div>
              <div className="result-box" style={{ marginTop: 0 }}>
                <div className="result-label">Traza tr(A)</div>
                <div className="result-value">{results.trace.toFixed(6)}</div>
              </div>
            </div>

            <div className="result-box">
              <div className="result-label">Solución del Sistema Lineal x = A⁻¹·b</div>
              {results.solution ? (
                <div className="result-value">
                  {results.solution.map((v, idx) => `x${idx + 1} = ${v.toFixed(5)}`).join('   |   ')}
                </div>
              ) : (
                <div style={{ color: 'var(--rose)', fontSize: '0.85rem' }}>
                  Matriz singular (det(A) = 0): no existe solución única.
                </div>
              )}
            </div>

            {results.inv && (
              <div className="result-box">
                <div className="result-label">Matriz Inversa A⁻¹</div>
                <div className="table-wrap" style={{ marginTop: '0.4rem' }}>
                  <table>
                    <tbody>
                      {results.inv.map((row, r) => (
                        <tr key={r}>
                          {row.map((cell, c) => (
                            <td key={c} style={{ textAlign: 'center' }}>
                              {cell.toFixed(4)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="result-box">
              <div className="result-label">Matriz Transpuesta Aᵀ</div>
              <div className="table-wrap" style={{ marginTop: '0.4rem' }}>
                <table>
                  <tbody>
                    {results.transpose.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <td key={c} style={{ textAlign: 'center' }}>
                            {Number(cell).toFixed(3)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
