import React, { useState } from 'react';
import {
  LayoutGrid,
  LineChart,
  Compass,
  TrendingUp,
  Sigma,
  Box,
  Grid,
  Target,
  Activity,
  ArrowLeft
} from 'lucide-react';
import MathText from './components/MathText.jsx';
import Graph2D from './modules/Graph2D.jsx';
import PolarGraph from './modules/PolarGraph.jsx';
import DerivativesCalc from './modules/DerivativesCalc.jsx';
import IntegralsCalc from './modules/IntegralsCalc.jsx';
import Surface3D from './modules/Surface3D.jsx';
import LinearAlgebra from './modules/LinearAlgebra.jsx';
import NumericalRoots from './modules/NumericalRoots.jsx';
import OdeSolver from './modules/OdeSolver.jsx';

const MODULES = [
  {
    id: 'graph-2d',
    num: '01',
    title: 'Graficador 2D Cartesiano y Paramétrico',
    category: 'Geometría Analítica',
    desc: 'Traza múltiples funciones explícitas y = f(x) o curvas paramétricas (x(t), y(t)) con zoom/pan y exportación PNG.',
    formula: 'y = f(x), \\quad \\gamma(t) = (x(t), y(t))',
    icon: LineChart,
    component: Graph2D
  },
  {
    id: 'polar-coords',
    num: '02',
    title: 'Coordenadas Polares y Conversor 3D',
    category: 'Sistemas de Coordenadas',
    desc: 'Graficador polar r(θ) sobre rejilla concéntrica y conversión instantánea entre Cartesianas, Cilíndricas y Esféricas.',
    formula: 'r = f(\\theta), \\quad \\rho = \\sqrt{x^2+y^2+z^2}',
    icon: Compass,
    component: PolarGraph
  },
  {
    id: 'derivatives',
    num: '03',
    title: 'Derivadas Simbólicas y Límites',
    category: 'Cálculo Diferencial',
    desc: "Calcula f'(x) y f''(x) simbólicamente, evalúa límites laterales y grafica la recta tangente en cualquier punto.",
    formula: "f'(a) = \\lim_{h \\to 0} \\frac{f(a+h)-f(a)}{h}",
    icon: TrendingUp,
    component: DerivativesCalc
  },
  {
    id: 'integrals',
    num: '04',
    title: 'Integrales Definidas, Arco y Revolución',
    category: 'Cálculo Integral',
    desc: 'Integra numéricamente con Simpson compuesto, sombreado de área, longitud de arco y volumen de sólido de revolución.',
    formula: 'V = \\pi \\int_a^b [f(x)]^2\\,dx',
    icon: Sigma,
    component: IntegralsCalc
  },
  {
    id: 'surface-3d',
    num: '05',
    title: 'Superficies 3D y Vector Gradiente',
    category: 'Cálculo Vectorial',
    desc: 'Visualiza mallas 3D z = f(x, y) rotables con el cursor y calcula derivadas parciales junto al vector gradiente.',
    formula: '\\nabla f = \\left\\langle \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y} \\right\\rangle',
    icon: Box,
    component: Surface3D
  },
  {
    id: 'linear-algebra',
    num: '06',
    title: 'Álgebra Lineal y Sistemas A·x = b',
    category: 'Álgebra Lineal',
    desc: 'Calcula determinante, traza, matriz inversa, transpuesta y resuelve sistemas de ecuaciones lineales n×n.',
    formula: 'A\\mathbf{x} = \\mathbf{b} \\implies \\mathbf{x} = A^{-1}\\mathbf{b}',
    icon: Grid,
    component: LinearAlgebra
  },
  {
    id: 'numerical-roots',
    num: '07',
    title: 'Métodos Numéricos: Raíces',
    category: 'Análisis Numérico',
    desc: 'Encuentra raíces de f(x) = 0 mediante Newton-Raphson, Bisección y Secante con tabla de error relativo.',
    formula: "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}",
    icon: Target,
    component: NumericalRoots
  },
  {
    id: 'ode-solver',
    num: '08',
    title: 'EDO y Campo de Direcciones (RK4)',
    category: 'Ecuaciones Diferenciales',
    desc: "Genera campos de pendientes para y' = f(x, y) y traza la trayectoria solución mediante Runge-Kutta de 4to orden.",
    formula: '\\frac{dy}{dx} = f(x, y), \\quad y(x_0) = y_0',
    icon: Activity,
    component: OdeSolver
  }
];

export default function App() {
  const [activeId, setActiveId] = useState('hub');
  const [query, setQuery] = useState('');

  const activeModule = MODULES.find((m) => m.id === activeId);
  const filteredModules = MODULES.filter(
    (m) =>
      m.title.toLowerCase().includes(query.toLowerCase()) ||
      m.category.toLowerCase().includes(query.toLowerCase()) ||
      m.desc.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand" onClick={() => setActiveId('hub')}>
          <div className="brand-title">
            <span>📐 MathForge Hub</span>
            <span className="brand-badge">v1.0</span>
          </div>
          <div className="brand-sub">Cálculo y Matemáticas de Ingeniería</div>
        </div>

        <div className="nav-section">
          <button
            className={`nav-item ${activeId === 'hub' ? 'active' : ''}`}
            onClick={() => setActiveId('hub')}
          >
            <LayoutGrid size={16} />
            <span>Panel General (8 Módulos)</span>
          </button>

          <div className="nav-label">Herramientas Activas</div>
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                className={`nav-item ${activeId === m.id ? 'active' : ''}`}
                onClick={() => setActiveId(m.id)}
              >
                <span className="nav-num">{m.num}</span>
                <Icon size={15} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {m.title}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <main className="main-content">
        {!activeModule ? (
          <>
            <div className="topbar">
              <div>
                <h1 className="page-title">Hub de Cálculo y Matemáticas de Ingeniería</h1>
                <p className="page-desc">
                  Selecciona cualquiera de los 8 módulos interactivos de graficación y cálculo simbólico/numérico.
                </p>
              </div>
              <input
                className="search-bar"
                placeholder="Buscar módulo (ej. integral, 3D, matriz, RK4)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="hub-grid">
              {filteredModules.map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.id} className="hub-card" onClick={() => setActiveId(m.id)}>
                    <div>
                      <div className="card-header">
                        <div className="card-icon">
                          <Icon size={20} />
                        </div>
                        <span className="card-tag">
                          #{m.num} · {m.category}
                        </span>
                      </div>
                      <h2 className="card-title">{m.title}</h2>
                      <p className="card-body">{m.desc}</p>
                    </div>
                    <div className="card-formula">
                      <MathText tex={m.formula} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="topbar">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                  <button className="btn btn-sm" onClick={() => setActiveId('hub')}>
                    <ArrowLeft size={14} /> Volver al Hub
                  </button>
                  <span className="card-tag">
                    Módulo {activeModule.num} · {activeModule.category}
                  </span>
                </div>
                <h1 className="page-title">{activeModule.title}</h1>
                <p className="page-desc">{activeModule.desc}</p>
              </div>
            </div>

            <activeModule.component />
          </>
        )}
      </main>
    </div>
  );
}