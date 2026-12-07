function bounded(value, field, max, required = true) {
  if (value === undefined && !required) return "";
  if (typeof value !== "string") throw new Error(field + " ist ungültig.");
  const result = value.trim();
  if ((required && !result) || result.length > max) {
    throw new Error(
      field +
        " darf höchstens " +
        max +
        " Zeichen enthalten" +
        (required ? " und nicht leer sein." : "."),
    );
  }
  return result;
}
function validateTitle(value) {
  return bounded(value, "Titel", 100);
}
function validateDate(value) {
  const date = bounded(value, "Datum", 10, false);
  if (!date) return null;
  const parsed = new Date(date);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(+parsed) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw Error("Das Datum ist ungültig.");
  }
  return date;
}
function validateId(value) {
  if (
    !/^\d+$/.test(String(value)) ||
    !Number.isSafeInteger(Number(value)) ||
    Number(value) < 1 ||
    Number(value) > 2147483647
  ) {
    throw Error("Die Auswahl ist ungültig.");
  }
  return Number(value);
}

module.exports = { bounded, validateTitle, validateDate, validateId };
