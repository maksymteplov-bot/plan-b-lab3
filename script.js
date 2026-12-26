"use strict";

function tokenize(expression) {
    const tokens = [];
    let i = 0;

    while (i < expression.length) {
        const ch = expression[i];

        if (ch === " ") {
            i += 1;
            continue;
        }

        if ((ch >= "0" && ch <= "9") || ch === ".") {
            let numStr = "";
            let dotCount = 0;

            while (
                i < expression.length &&
                ((expression[i] >= "0" && expression[i] <= "9") || expression[i] === ".")
            ) {
                if (expression[i] === ".") {
                    dotCount += 1;
                    if (dotCount > 1) {
                        throw new Error("Некоректний запис числа (зайва десяткова крапка).");
                    }
                }
                numStr += expression[i];
                i += 1;
            }

            if (numStr === ".") {
                throw new Error("Очікувалося число біля десяткової крапки.");
            }

            tokens.push({ type: "NUMBER", value: Number(numStr) });
            continue;
        }

        if (
            ch === "+" ||
            ch === "-" ||
            ch === "*" ||
            ch === "/" ||
            ch === "(" ||
            ch === ")" ||
            ch === "\u221A"
        ) {
            tokens.push({ type: "SYMBOL", value: ch });
            i += 1;
            continue;
        }

        throw new Error("Недопустимий символ у виразі: " + ch);
    }

    return tokens;
}

function evaluateExpression(expression) {
    const tokens = tokenize(expression);
    if (tokens.length === 0) {
        throw new Error("Введіть вираз для обчислення.");
    }

    let pos = 0;

    function peek() {
        return pos < tokens.length ? tokens[pos] : null;
    }

    function consume() {
        const token = tokens[pos];
        pos += 1;
        return token;
    }

    function parseExpression() {
        let left = parseTerm();

        while (peek() && peek().type === "SYMBOL" && (peek().value === "+" || peek().value === "-")) {
            const op = consume().value;
            const right = parseTerm();
            left = op === "+" ? left + right : left - right;
        }

        return left;
    }

    function parseTerm() {
        let left = parseUnary();

        while (peek() && peek().type === "SYMBOL" && (peek().value === "*" || peek().value === "/")) {
            const op = consume().value;
            const right = parseUnary();

            if (op === "/") {
                if (right === 0) {
                    throw new Error("Ділення на нуль неможливе.");
                }
                left = left / right;
            } else {
                left = left * right;
            }
        }

        return left;
    }

    function parseUnary() {
        const token = peek();
        if (token && token.type === "SYMBOL") {
            if (token.value === "+") {
                consume();
                return parseUnary();
            }
            if (token.value === "-") {
                consume();
                return -parseUnary();
            }
            if (token.value === "\u221A") {
                consume();
                const operand = parseUnary();
                if (operand < 0) {
                    throw new Error("Квадратний корінь із від'ємного числа не визначений.");
                }
                return Math.sqrt(operand);
            }
        }
        return parsePrimary();
    }

    function parsePrimary() {
        const token = peek();
        if (!token) {
            throw new Error("Незавершений вираз.");
        }

        if (token.type === "NUMBER") {
            consume();
            return token.value;
        }

        if (token.type === "SYMBOL" && token.value === "(") {
            consume();
            const value = parseExpression();
            const closing = peek();
            if (!closing || closing.type !== "SYMBOL" || closing.value !== ")") {
                throw new Error("Відсутня закриваюча дужка.");
            }
            consume();
            return value;
        }

        throw new Error("Неочікуваний елемент у виразі: " + token.value);
    }

    const result = parseExpression();

    if (pos < tokens.length) {
        throw new Error("Зайві символи у кінці виразу.");
    }

    if (!Number.isFinite(result)) {
        throw new Error("Результат виходить за межі допустимих чисел.");
    }

    return result;
}

function formatResult(value) {
    const rounded = Math.round(value * 1e10) / 1e10;
    return String(rounded);
}

document.addEventListener("DOMContentLoaded", function () {
    const expressionField = document.getElementById("expression-field");
    const resultField = document.getElementById("result-field");
    const errorBox = document.getElementById("calc-error");
    const keypad = document.getElementById("keypad");

    let currentExpression = "";

    function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = false;
    }

    function hideError() {
        errorBox.textContent = "";
        errorBox.hidden = true;
    }

    function updateDisplay() {
        expressionField.value = currentExpression;
    }

    function appendValue(value) {
        hideError();
        currentExpression += value;
        updateDisplay();
    }

    function clearAll() {
        hideError();
        currentExpression = "";
        expressionField.value = "";
        resultField.value = "";
    }

    function backspace() {
        hideError();
        currentExpression = currentExpression.slice(0, -1);
        updateDisplay();
    }

    function calculate() {
        hideError();
        if (currentExpression.trim() === "") {
            showError("Спочатку введіть вираз за допомогою кнопок калькулятора.");
            resultField.value = "";
            return;
        }

        try {
            const rawResult = evaluateExpression(currentExpression);
            resultField.value = formatResult(rawResult);
        } catch (err) {
            resultField.value = "Помилка";
            showError(err.message);
        }
    }

    keypad.addEventListener("click", function (event) {
        const button = event.target.closest("button");
        if (!button) {
            return;
        }

        const action = button.dataset.action;
        const value = button.dataset.value;

        if (action === "clear") {
            clearAll();
        } else if (action === "backspace") {
            backspace();
        } else if (action === "equals") {
            calculate();
        } else if (value !== undefined) {
            appendValue(value);
        }
    });

    document.addEventListener("keydown", function (event) {
        const key = event.key;

        if (
            (key >= "0" && key <= "9") ||
            key === "." ||
            key === "+" ||
            key === "-" ||
            key === "*" ||
            key === "/" ||
            key === "(" ||
            key === ")"
        ) {
            event.preventDefault();
            appendValue(key);
        } else if (key === "Enter" || key === "=") {
            event.preventDefault();
            calculate();
        } else if (key === "Backspace") {
            event.preventDefault();
            backspace();
        } else if (key === "Escape") {
            event.preventDefault();
            clearAll();
        }
    });
});
