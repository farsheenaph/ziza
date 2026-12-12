export function personalize(template, recipient) {
  return String(template ?? "")
    .replaceAll("{Name}", recipient.name)
    .replaceAll("{Email}", recipient.email);
}

export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

export function textToHtml(text) {
  return escapeHtml(text).replace(/\r?\n/g, "<br>");
}
