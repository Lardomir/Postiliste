const { validateTitle } = require("../validation.js");

describe("validateTitle", () => {
  test.each([
    ["weekly shop", "weekly shop"],
    ["  Milch für morgen  ", "Milch für morgen"],
    ["a", "a"],
    ["x".repeat(100), "x".repeat(100)],
    [`  ${"x".repeat(100)}  `, "x".repeat(100)],
  ])("accepts and normalises %p", (input, expected) => {
    expect(validateTitle(input)).toBe(expected);
  });

  test.each(
    [
      undefined,
      null,
      7,
      true,
      {},
      ["an array is not a title"],
      "",
      " \t\n ",
      "x".repeat(101),
    ].map((input) => [input]),
  )("rejects %p", (input) => {
    expect(() => validateTitle(input)).toThrow();
  });
});
