const expressionEl = document.querySelector("#expression");
const resultEl = document.querySelector("#result");
const keys = document.querySelectorAll(".key");

const state = {
  expression: "",
  justCalculated: false,
};

const operators = ["+", "-", "*", "/"];
const displayOperators = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

function updateDisplay(message = "") {
  expressionEl.textContent = message || formatExpression(state.expression) || "พร้อมคำนวณ";
  resultEl.textContent = state.expression ? formatPreview(state.expression) : "0";
}

function formatExpression(value) {
  return value
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("+", " + ")
    .replaceAll("-", " − ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatPreview(value) {
  const lastChar = value.at(-1);
  if (operators.includes(lastChar) || lastChar === ".") {
    return value;
  }

  return value;
}

function appendValue(value) {
  const lastChar = state.expression.at(-1);

  if (state.justCalculated && !operators.includes(value)) {
    state.expression = "";
  }

  state.justCalculated = false;

  if (value === "." && currentNumber().includes(".")) {
    return;
  }

  if (operators.includes(value)) {
    if (!state.expression && value !== "-") {
      return;
    }

    if (operators.includes(lastChar)) {
      state.expression = state.expression.slice(0, -1) + value;
    } else {
      state.expression += value;
    }
  } else {
    state.expression += value;
  }

  updateDisplay();
}

function currentNumber() {
  return state.expression.split(/[+\-*/]/).pop() || "";
}

function clearAll() {
  state.expression = "";
  state.justCalculated = false;
  updateDisplay();
}

function deleteLast() {
  state.expression = state.expression.slice(0, -1);
  state.justCalculated = false;
  updateDisplay();
}

function applyPercent() {
  const match = state.expression.match(/(-?\d+\.?\d*)$/);
  if (!match) {
    return;
  }

  const number = Number(match[0]);
  const percentValue = String(number / 100);
  state.expression = state.expression.slice(0, match.index) + percentValue;
  updateDisplay();
}

function calculate() {
  if (!state.expression || operators.includes(state.expression.at(-1))) {
    return;
  }

  try {
    const answer = Function(`"use strict"; return (${state.expression})`)();

    if (!Number.isFinite(answer)) {
      throw new Error("Invalid calculation");
    }

    const rounded = Number.parseFloat(answer.toFixed(10)).toString();
    expressionEl.textContent = `${formatExpression(state.expression)} =`;
    resultEl.textContent = rounded;
    state.expression = rounded;
    state.justCalculated = true;
  } catch {
    expressionEl.textContent = "เกิดข้อผิดพลาด";
    resultEl.textContent = "Error";
    state.expression = "";
    state.justCalculated = true;
  }
}

function handleAction(action) {
  if (action === "clear") {
    clearAll();
  }

  if (action === "delete") {
    deleteLast();
  }

  if (action === "percent") {
    applyPercent();
  }

  if (action === "calculate") {
    calculate();
  }
}

function flashKey(selector) {
  const key = document.querySelector(selector);
  if (!key) {
    return;
  }

  key.classList.add("is-pressed");
  window.setTimeout(() => key.classList.remove("is-pressed"), 120);
}

keys.forEach((key) => {
  key.addEventListener("click", () => {
    const { value, action } = key.dataset;

    if (value) {
      appendValue(value);
    }

    if (action) {
      handleAction(action);
    }
  });
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^\d$/.test(key) || key === ".") {
    appendValue(key);
    flashKey(`[data-value="${key}"]`);
    return;
  }

  if (operators.includes(key)) {
    appendValue(key);
    flashKey(`[data-value="${CSS.escape(key)}"]`);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
    flashKey('[data-action="calculate"]');
    return;
  }

  if (key === "Backspace") {
    deleteLast();
    flashKey('[data-action="delete"]');
    return;
  }

  if (key === "Escape") {
    clearAll();
    flashKey('[data-action="clear"]');
    return;
  }

  if (key === "%") {
    applyPercent();
    flashKey('[data-action="percent"]');
  }
});

updateDisplay();
