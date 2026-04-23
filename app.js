import lib from './lib.js';

const inputs = document.querySelectorAll('.fields input');
const button = document.querySelector('button');
const canvas = document.getElementById('grafica');
const result = document.getElementById('resultado');

if (inputs.length === 4 && button && canvas && result) {
	button.addEventListener('click', () => {
		const expression = inputs[0].value.trim();
		const xMin = Number(inputs[1].value);
		const xMax = Number(inputs[2].value);
		const steps = Number(inputs[3].value);

		if (!expression) {
			alert('Ingresa una funcion. Ejemplo: e*(x*2+1)');
			return;
		}

		if (!Number.isFinite(xMin) || !Number.isFinite(xMax) || xMin === xMax) {
			alert('Limites invalidos. Verifica limite inferior y superior.');
			return;
		}

		if (!Number.isFinite(steps) || steps < 2) {
			alert('El numero de particiones debe ser mayor o igual a 2.');
			return;
		}

		try {
			lib.drawFunctionOnCanvas(canvas, expression, xMin, xMax, steps);

			const aproximation = calcAproximationTrapecio(expression, xMin, xMax, steps);
			result.textContent = `Aproximación con el método del trapecio: ${aproximation}`;
		} catch (error) {
			result.textContent = '';
			alert(`No se pudo interpretar la funcion: ${error.message}`);
		}
	});
}


function calcAproximationTrapecio(expression, xMin, xMax, steps) {
    const h = (xMax - xMin) / steps;
    let sum = 0;
    for (let i = 0; i <= steps; i++) {
        const x = xMin + i * h;
        const fx = lib.evaluateExpressionAt(expression, x);
        if (i === 0 || i === steps) {
            sum += fx;
        } else {
            sum += 2 * fx;
        }
    }
    return (h / 2) * sum;
}