const { validateShoppingList, validateProduct } = require("../validation");

describe("Shopping-list validation", () => {
  test("accepts a valid shopping list", () => {
    expect(
      validateShoppingList({
        title: "Wocheneinkauf",
        description: "Lebensmittel",
      })
    ).toEqual({
      title: "Wocheneinkauf",
      description: "Lebensmittel",
    });
  });

  test("accepts an empty optional description", () => {
    expect(
      validateShoppingList({
        title: "Einkauf",
        description: "",
      })
    ).toEqual({
      title: "Einkauf",
      description: "",
    });
  });

  test("rejects an empty title", () => {
    expect(() => validateShoppingList({ title: "" })).toThrow("Titel ist erforderlich.");
  });

  test("rejects a title containing only whitespace", () => {
    expect(() => validateShoppingList({ title: "   " })).toThrow("Titel ist erforderlich.");
  });

  test("accepts a title with exactly 100 characters", () => {
    const title = "a".repeat(100);

    expect(validateShoppingList({ title }).title).toBe(title);
  });

  test("rejects a title with 101 characters", () => {
    expect(() => validateShoppingList({ title: "a".repeat(101) })).toThrow();
  });

  test("rejects a numeric title", () => {
    expect(() => validateShoppingList({ title: 123 })).toThrow();
  });
});

describe("Product validation", () => {
  test("accepts a valid product", () => {
    expect(validateProduct({ name: "Milch" })).toEqual({
      name: "Milch",
      description: "",
    });
  });

  test("rejects an empty product name", () => {
    expect(() => validateProduct({ name: "" })).toThrow("Produktname ist erforderlich.");
  });
});
