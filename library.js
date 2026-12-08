function encodeHTML(inputArr) {
  return inputArr.map((input) =>
    input
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;")
  );
}

module.exports = {
  encodeHTML,
};
