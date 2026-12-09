const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 500;

function validateText(value, field, maxLength, required = true) {
  if (value === undefined || value === null) {
    if (!required) {
      return "";
    }

    throw new Error(`${field} ist erforderlich.`);
  }

  if (typeof value !== "string") {
    throw new Error(`${field} muss ein Text sein.`);
  }

  const cleaned = value.trim();

  if (required && cleaned.length === 0) {
    throw new Error(`${field} ist erforderlich.`);
  }

  if (cleaned.length > maxLength) {
    throw new Error(`${field} darf maximal ${maxLength} Zeichen enthalten.`);
  }

  return cleaned;
}

function validateShoppingList(input) {
  return {
    title: validateText(input.title, "Titel", MAX_NAME_LENGTH),
    description: validateText(input.description, "Beschreibung", MAX_DESCRIPTION_LENGTH, false),
  };
}

function validateProduct(input) {
  return {
    name: validateText(input.name, "Produktname", MAX_NAME_LENGTH),
    description: validateText(input.description, "Beschreibung", MAX_DESCRIPTION_LENGTH, false),
  };
}

module.exports = {
  validateText,
  validateShoppingList,
  validateProduct,
};
