# 📐 MathForge Hub — Cálculo y Matemáticas de Ingeniería

Plataforma web interactiva de **graficación y cálculo simbólico/numérico** diseñada como un hub unificado para ingeniería, lista para desplegarse en **Vercel**.

## 🧩 Módulos Incluidos (8 Primeros)

1. **Graficador 2D Cartesiano y Paramétrico:** Múltiples funciones $f(x)$, curvas paramétricas $(x(t), y(t))$, zoom/pan interactivo y exportación a PNG.
2. **Coordenadas Polares y Conversor Espacial:** Trazado de curvas polares $r(\theta)$ y conversión entre sistemas Cartesianos, Polares, Cilíndricos y Esféricos.
3. **Derivadas Simbólicas y Límites:** Derivación analítica de orden superior, límites laterales y recta tangente graficada.
4. **Integrales Definidas, Arco y Revolución:** Integración numérica compuesta (Simpson), longitud de arco, volumen de revolución y sombreado de área.
5. **Superficies 3D y Vector Gradiente:** Renderizador 3D interactivo para $z = f(x, y)$ con rotación orbital, derivadas parciales y vector gradiente $\nabla f$.
6. **Álgebra Lineal y Matrices:** Determinante, inversa, transpuesta, traza, resolución de sistemas $A\mathbf{x}=\mathbf{b}$ y visualización de transformación 2D.
7. **Métodos Numéricos (Raíces):** Bisección, Newton-Raphson y Secante con tabla de iteraciones, error relativo y curva de convergencia.
8. **EDO y Campo de Direcciones (RK4):** Campo de pendientes para $y' = f(x, y)$ y solución numérica mediante Runge-Kutta de 4to orden.

## 🚀 Despliegue en Vercel

1. Sube este repositorio a GitHub.
2. En [Vercel](https://vercel.com), haz clic en **Add New Project** e importa el repositorio.
3. Vercel detectará automáticamente **Vite** (`npm run build` -> `dist`) y aplicará las reglas de `vercel.json`.
4. Haz clic en **Deploy**.

## 💻 Desarrollo Local

```bash
npm install
npm run dev
```
