export function el(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    element.setAttribute(name, value === true ? "" : value);
  }
  element.append(...children.flat(Infinity).filter((child) => child != null && child !== false));
  return element;
}

export function button(label, onClick, className = "btn nma-action") {
  const control = el("button", { type: "button", class: className }, label);
  control.addEventListener("click", onClick);
  return control;
}

export function field(label, input) {
  const name = el("span", { class: "nma-field-label" }, label);
  return el("label", { class: "nma-account-field" }, name, input);
}

export function section(title, ...children) {
  return el("section", { class: "nma-account-section" }, el("h2", {}, title), children);
}

export function status() {
  return el("p", { class: "nma-account-status", role: "status" });
}

export function setStatus(node, message, isError = false) {
  node.textContent = message;
  node.dataset.error = String(isError);
}
