import app from "./app.js";

const port = Number(process.env.PORT || 4000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT phải là số nguyên từ 1 đến 65535.");
}

app.listen(port, () => {
  console.log(`Shop Hihi API đang chạy tại http://localhost:${port}`);
});
