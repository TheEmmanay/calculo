const OPERATORS = {
	"+": { precedence: 1, associativity: "left", args: 2 },
	"-": { precedence: 1, associativity: "left", args: 2 },
	"*": { precedence: 2, associativity: "left", args: 2 },
	"/": { precedence: 2, associativity: "left", args: 2 },
	"^": { precedence: 3, associativity: "right", args: 2 },
	"u-": { precedence: 4, associativity: "right", args: 1 },
	"u+": { precedence: 4, associativity: "right", args: 1 }
};

const FUNCTIONS = {
	sin: Math.sin,
	cos: Math.cos,
	tan: Math.tan,
	ln: Math.log,
	log: (v) => Math.log10(v),
	sqrt: Math.sqrt,
	abs: Math.abs,
	exp: Math.exp
};

const CONSTANTS = {
	e: Math.E,
	pi: Math.PI
};

const COMPILED_CACHE = new Map();

function isDigit(char) {
	return char >= "0" && char <= "9";
}

function isLetter(char) {
	return (char >= "a" && char <= "z") || (char >= "A" && char <= "Z");
}

function tokenize(expression) {
	const input = expression.replace(/\s+/g, "").toLowerCase();
	if (!input) {
		throw new Error("La funcion no puede estar vacia");
	}

	const tokens = [];
	let i = 0;

	while (i < input.length) {
		const char = input[i];

		if (isDigit(char) || char === ".") {
			let start = i;
			i += 1;
			while (i < input.length && (isDigit(input[i]) || input[i] === ".")) {
				i += 1;
			}
			const num = Number(input.slice(start, i));
			if (Number.isNaN(num)) {
				throw new Error("Numero invalido en la expresion");
			}
			tokens.push({ type: "number", value: num });
			continue;
		}

		if (isLetter(char)) {
			let start = i;
			i += 1;
			while (i < input.length && isLetter(input[i])) {
				i += 1;
			}
			const name = input.slice(start, i);
			if (name === "x") {
				tokens.push({ type: "variable" });
			} else if (Object.hasOwn(CONSTANTS, name)) {
				tokens.push({ type: "number", value: CONSTANTS[name] });
			} else if (Object.hasOwn(FUNCTIONS, name)) {
				tokens.push({ type: "function", value: name });
			} else {
				throw new Error(`Token no reconocido: ${name}`);
			}
			continue;
		}

		if (OPERATORS[char]) {
			tokens.push({ type: "operator", value: char });
			i += 1;
			continue;
		}

		if (char === "(" || char === ")") {
			tokens.push({ type: "paren", value: char });
			i += 1;
			continue;
		}

		throw new Error(`Caracter invalido: ${char}`);
	}

	return tokens;
}

function isValueToken(token) {
	return (
		token.type === "number" ||
		token.type === "variable" ||
		(token.type === "paren" && token.value === ")")
	);
}

function startsValueToken(token) {
	return (
		token.type === "number" ||
		token.type === "variable" ||
		token.type === "function" ||
		(token.type === "paren" && token.value === "(")
	);
}

function addImplicitMultiplication(tokens) {
	if (tokens.length <= 1) {
		return tokens;
	}

	const expanded = [];

	for (let i = 0; i < tokens.length; i += 1) {
		const current = tokens[i];
		const next = tokens[i + 1];
		expanded.push(current);

		if (!next) {
			continue;
		}

		if (isValueToken(current) && startsValueToken(next)) {
			expanded.push({ type: "operator", value: "*" });
		}
	}

	return expanded;
}

function toRpn(tokens) {
	const output = [];
	const stack = [];

	for (let i = 0; i < tokens.length; i += 1) {
		const token = tokens[i];

		if (token.type === "number" || token.type === "variable") {
			output.push(token);
			continue;
		}

		if (token.type === "function") {
			stack.push(token);
			continue;
		}

		if (token.type === "operator") {
			const prev = tokens[i - 1];
			const unary =
				(token.value === "+" || token.value === "-") &&
				(!prev ||
					prev.type === "operator" ||
					(prev.type === "paren" && prev.value === "("));

			const opValue = unary ? `u${token.value}` : token.value;
			const currentOp = OPERATORS[opValue];
			if (!currentOp) {
				throw new Error(`Operador no soportado: ${token.value}`);
			}

			while (stack.length > 0) {
				const top = stack[stack.length - 1];
				if (top.type !== "operator") {
					break;
				}

				const topOp = OPERATORS[top.value];
				const shouldPop =
					(currentOp.associativity === "left" && currentOp.precedence <= topOp.precedence) ||
					(currentOp.associativity === "right" && currentOp.precedence < topOp.precedence);

				if (!shouldPop) {
					break;
				}

				output.push(stack.pop());
			}

			stack.push({ type: "operator", value: opValue });
			continue;
		}

		if (token.type === "paren" && token.value === "(") {
			stack.push(token);
			continue;
		}

		if (token.type === "paren" && token.value === ")") {
			let matchedParen = false;
			while (stack.length > 0) {
				const top = stack.pop();
				if (top.type === "paren" && top.value === "(") {
					matchedParen = true;
					break;
				}
				output.push(top);
			}

			if (!matchedParen) {
				throw new Error("Parentesis desbalanceados");
			}

			if (stack.length > 0 && stack[stack.length - 1].type === "function") {
				output.push(stack.pop());
			}
		}
	}

	while (stack.length > 0) {
		const top = stack.pop();
		if (top.type === "paren") {
			throw new Error("Parentesis desbalanceados");
		}
		output.push(top);
	}

	return output;
}

function evaluateRpn(rpn, xValue) {
	const stack = [];

	for (const token of rpn) {
		if (token.type === "number") {
			stack.push(token.value);
			continue;
		}

		if (token.type === "variable") {
			stack.push(xValue);
			continue;
		}

		if (token.type === "function") {
			const arg = stack.pop();
			if (arg === undefined) {
				throw new Error("Falta argumento en una funcion");
			}
			stack.push(FUNCTIONS[token.value](arg));
			continue;
		}

		if (token.type === "operator") {
			const op = OPERATORS[token.value];
			if (op.args === 1) {
				const v = stack.pop();
				if (v === undefined) {
					throw new Error("Falta operando");
				}
				stack.push(token.value === "u-" ? -v : v);
				continue;
			}

			const b = stack.pop();
			const a = stack.pop();
			if (a === undefined || b === undefined) {
				throw new Error("Faltan operandos en la expresion");
			}

			switch (token.value) {
				case "+":
					stack.push(a + b);
					break;
				case "-":
					stack.push(a - b);
					break;
				case "*":
					stack.push(a * b);
					break;
				case "/":
					stack.push(a / b);
					break;
				case "^":
					stack.push(a ** b);
					break;
				default:
					throw new Error(`Operador no soportado: ${token.value}`);
			}
		}
	}

	if (stack.length !== 1) {
		throw new Error("Expresion invalida");
	}

	return stack[0];
}

function compileExpression(expression) {
	const tokens = tokenize(expression);
	const expandedTokens = addImplicitMultiplication(tokens);
	const rpn = toRpn(expandedTokens);

	return function evaluateAt(x) {
		const result = evaluateRpn(rpn, x);
		if (!Number.isFinite(result)) {
			return NaN;
		}
		return result;
	};
}

function evaluateExpressionAt(expression, x) {
	if (!Number.isFinite(x)) {
		throw new Error("El valor de x debe ser un numero valido");
	}

	let evaluateAt = COMPILED_CACHE.get(expression);
	if (!evaluateAt) {
		evaluateAt = compileExpression(expression);
		COMPILED_CACHE.set(expression, evaluateAt);
	}

	const y = evaluateAt(x);

	if (!Number.isFinite(y)) {
		throw new Error("La expresion no produjo un valor y valido");
	}

	return y;
}

function sampleFunction(fn, xMin, xMax, steps = 300) {
	const count = Math.max(2, Number(steps));
	const points = [];
	const dx = (xMax - xMin) / (count - 1);

	for (let i = 0; i < count; i += 1) {
		const x = xMin + i * dx;
		const y = fn(x);
		if (Number.isFinite(y)) {
			points.push({ x, y });
		}
	}

	return points;
}

function sampleExpression(expression, xMin, xMax, steps = 300) {
	const count = Math.max(2, Number(steps));
	const points = [];
	const dx = (xMax - xMin) / (count - 1);

	for (let i = 0; i < count; i += 1) {
		const x = xMin + i * dx;
		const y = evaluateExpressionAt(expression, x);
		if (Number.isFinite(y)) {
			points.push({ x, y });
		}
	}

	return points;
}

function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}

function formatAxisValue(value) {
	if (!Number.isFinite(value)) {
		return "";
	}

	const rounded = Math.round(value * 1000) / 1000;
	return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

function drawReferenceAxes(ctx, margin, w, h, toCanvasX, toCanvasY, xMin, xMax, yMin, yMax) {
	const xAxisY = clamp(toCanvasY(0), margin, margin + h);
	const yAxisX = clamp(toCanvasX(0), margin, margin + w);

	ctx.save();
	ctx.font = "12px Segoe UI, sans-serif";
	ctx.fillStyle = "rgba(233, 243, 255, 0.85)";
	ctx.textAlign = "center";
	ctx.textBaseline = "top";
	ctx.strokeStyle = "rgba(152, 169, 209, 0.35)";
	ctx.lineWidth = 1;
	ctx.strokeRect(margin, margin, w, h);

	ctx.strokeStyle = "rgba(122, 145, 199, 0.55)";
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(margin, xAxisY);
	ctx.lineTo(margin + w, xAxisY);
	ctx.stroke();

	ctx.beginPath();
	ctx.moveTo(yAxisX, margin);
	ctx.lineTo(yAxisX, margin + h);
	ctx.stroke();

	ctx.fillText("x", margin + w - 8, xAxisY + 4);
	ctx.fillText("y", yAxisX + 10, margin + 4);

	ctx.textBaseline = "alphabetic";
	ctx.textAlign = "center";
	ctx.fillText(formatAxisValue(xMin), margin, xAxisY + 16);
	ctx.fillText(formatAxisValue(xMax), margin + w, xAxisY + 16);

	ctx.textAlign = "right";
	ctx.fillText(formatAxisValue(yMax), yAxisX - 8, margin + 10);
	ctx.fillText(formatAxisValue(yMin), yAxisX - 8, margin + h);

	ctx.restore();

	return { xAxisY, yAxisX };
}

function drawFunctionOnCanvas(canvas, expression, xMin, xMax, steps = 300) {
	if (!(canvas instanceof HTMLCanvasElement)) {
		throw new Error("Canvas invalido");
	}

	const points = sampleExpression(expression, xMin, xMax, steps);
	if (points.length < 2) {
		throw new Error("No hay puntos validos para graficar");
	}

	const ys = points.map((p) => p.y);
	let yMin = Math.min(...ys);
	let yMax = Math.max(...ys);

	if (yMin === yMax) {
		yMin -= 1;
		yMax += 1;
	}

	const ctx = canvas.getContext("2d");
	if (!ctx) {
		throw new Error("No se pudo obtener contexto 2D");
	}

	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = "#0b1224";
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	const margin = 40;
	const w = canvas.width - margin * 2;
	const h = canvas.height - margin * 2;

	const toCanvasX = (x) => margin + ((x - xMin) / (xMax - xMin)) * w;
	const toCanvasY = (y) => margin + (1 - (y - yMin) / (yMax - yMin)) * h;

	const axes = drawReferenceAxes(ctx, margin, w, h, toCanvasX, toCanvasY, xMin, xMax, yMin, yMax);

	// Draw a translucent integral-like fill between the curve and the X reference axis.
	ctx.fillStyle = "rgba(71, 224, 193, 0.24)";
	ctx.beginPath();
	ctx.moveTo(toCanvasX(points[0].x), axes.xAxisY);
	for (const p of points) {
		ctx.lineTo(toCanvasX(p.x), toCanvasY(p.y));
	}
	ctx.lineTo(toCanvasX(points[points.length - 1].x), axes.xAxisY);
	ctx.closePath();
	ctx.fill();

	ctx.strokeStyle = "#47e0c1";
	ctx.lineWidth = 2;
	ctx.beginPath();

	points.forEach((p, index) => {
		const px = toCanvasX(p.x);
		const py = toCanvasY(p.y);
		if (index === 0) {
			ctx.moveTo(px, py);
		} else {
			ctx.lineTo(px, py);
		}
	});

	ctx.stroke();

	return {
		points,
		range: { xMin, xMax, yMin, yMax }
	};
}

const lib = {
	compileExpression,
	evaluateExpressionAt,
	drawFunctionOnCanvas,
	sampleFunction
};

export default lib;

