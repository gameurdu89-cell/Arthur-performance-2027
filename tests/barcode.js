async () => {
  // EAN-13 de référence 4006381333931, parité LGLLGG.
  const c = document.createElement("canvas");
  c.width = 460;
  c.height = 200;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 460, 200);
  const bits =
    "101" +
    "0001101" +
    "0100111" +
    "0101111" +
    "0111101" +
    "0001001" +
    "0110011" +
    "01010" +
    "1000010".repeat(3) +
    "1110100" +
    "1000010" +
    "1100110" +
    "101";
  ctx.fillStyle = "black";
  for (let i = 0; i < bits.length; i++)
    if (bits[i] === "1") ctx.fillRect(40 + i * 4, 5, 4, 190);
  const frame = new Image();
  frame.src = c.toDataURL();
  await frame.decode();
  return new ZXingBrowser.BrowserMultiFormatOneDReader()
    .decode(frame)
    .getText();
};
