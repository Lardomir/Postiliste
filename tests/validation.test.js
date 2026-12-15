const { validateShoppingList, validateProduct } = require("../validation.js");

describe("Shopping-list validation", () => {
  // Constructive tests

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

  test("removes surrounding whitespace", () => {
    expect(
      validateShoppingList({
        title: "  Wocheneinkauf  ",
        description: "  Lebensmittel  ",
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

  test("accepts a missing optional description", () => {
    expect(validateShoppingList({ title: "Einkauf" })).toEqual({
      title: "Einkauf",
      description: "",
    });
  });

  test("accepts a null optional description", () => {
    expect(
      validateShoppingList({
        title: "Einkauf",
        description: null,
      })
    ).toEqual({
      title: "Einkauf",
      description: "",
    });
  });

  // Destructive tests

  test("rejects an empty title", () => {
    expect(() => validateShoppingList({ title: "" })).toThrow("Titel ist erforderlich.");
  });

  test("rejects a title containing only whitespace", () => {
    expect(() => validateShoppingList({ title: "   " })).toThrow("Titel ist erforderlich.");
  });

  test("rejects a missing title", () => {
    expect(() => validateShoppingList({})).toThrow("Titel ist erforderlich.");
  });

  test("rejects a null title", () => {
    expect(() => validateShoppingList({ title: null })).toThrow("Titel ist erforderlich.");
  });

  test("rejects a numeric title", () => {
    expect(() => validateShoppingList({ title: 123 })).toThrow("Titel muss ein Text sein.");
  });

  test("rejects a numeric description", () => {
    expect(() =>
      validateShoppingList({
        title: "Einkauf",
        description: 123,
      })
    ).toThrow("Beschreibung muss ein Text sein.");
  });

  // Boundary-value tests

  test("accepts a title with one character", () => {
    expect(validateShoppingList({ title: "A" }).title).toBe("A");
  });

  test("accepts a title with 99 characters", () => {
    const title = "a".repeat(99);

    expect(validateShoppingList({ title }).title).toBe(title);
  });

  test("accepts a title with exactly 100 characters", () => {
    const title = "a".repeat(100);

    expect(validateShoppingList({ title }).title).toBe(title);
  });

  test("rejects a title with 101 characters", () => {
    expect(() => validateShoppingList({ title: "a".repeat(101) })).toThrow(
      "Titel darf maximal 100 Zeichen enthalten."
    );
  });

  test("accepts a description with 499 characters", () => {
    const description = "a".repeat(499);

    expect(validateShoppingList({ title: "Einkauf", description }).description).toBe(description);
  });

  test("accepts a description with exactly 500 characters", () => {
    const description = "a".repeat(500);

    expect(validateShoppingList({ title: "Einkauf", description }).description).toBe(description);
  });

  test("rejects a description with 501 characters", () => {
    expect(() =>
      validateShoppingList({
        title: "Einkauf",
        description: "a".repeat(501),
      })
    ).toThrow("Beschreibung darf maximal 500 Zeichen enthalten.");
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
