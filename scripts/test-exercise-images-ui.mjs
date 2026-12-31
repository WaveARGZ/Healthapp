// Optional browser test. Run against npm run dev:test with Playwright available to Node.
// The browser context is temporary. All fixtures are generated in memory.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium, webkit } = createRequire(import.meta.url)("playwright");
const base = "http://127.0.0.1:3001";
const name = "ローイングプレス";

async function check(engine, width) {
  const browser = await engine.launch(engine === webkit && process.env.WEBKIT_EXECUTABLE
    ? { executablePath: process.env.WEBKIT_EXECUTABLE } : {});
  const page = await browser.newPage({
    viewport: { width, height: 812 }, hasTouch: true, isMobile: true, locale: "ja-JP",
    serviceWorkers: "block",
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const dialog = page.getByRole("dialog");
  const photo = "img[data-exercise-photo]";
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) => {
    const request = route.request();
    if (new URL(request.url()).origin !== base) return route.abort();
    if (request.postData()?.includes("data:image/") || request.headers()["content-type"]?.includes("multipart/form-data")) {
      errors.push("unexpected image request");
      return route.abort();
    }
    return route.continue();
  });
  async function upload(host, color) {
    const data = await page.evaluate((fill) => {
      const canvas = document.createElement("canvas");
      canvas.width = 1800;
      canvas.height = 900;
      const context = canvas.getContext("2d");
      context.fillStyle = fill;
      context.fillRect(0, 0, canvas.width, canvas.height);
      return canvas.toDataURL().split(",")[1];
    }, color);
    await host.locator('input[type="file"]').setInputFiles({
      name: "sample.png", mimeType: "image/png", buffer: Buffer.from(data, "base64"),
    });
    await host.getByAltText("選んだ種目の画像").waitFor();
  }
  async function checkPhoto(host, channel) {
    const image = host.locator(photo).first();
    await image.waitFor();
    await page.waitForFunction(({ image, channel }) => {
      if (!image.complete || image.naturalWidth !== 960 || image.naturalHeight !== 480) return false;
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(1, 1, 1, 1).data[channel] >= 220;
    }, { image: await image.elementHandle(), channel });
  }
  try {
    await page.goto(base + "/workouts/?start=1", { timeout: 50000 });
    await button("種目を選ぶ").click();
    await button("胸").click();
    const form = page.getByRole("region", { name: "胸の種目を追加" });
    await form.getByLabel("追加する種目名").fill("ベンチプレス");
    await button("追加して記録").click();
    await form.getByText(/同じ名前/).waitFor();
    await form.getByLabel("追加する種目名").fill(name);
    await form.locator('input[type="file"]').setInputFiles({ name: "invalid.png", mimeType: "image/png", buffer: Buffer.from("invalid") });
    await form.getByText(/画像を読み込めません/).waitFor();
    await upload(form, "#ee0010");
    assert(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth));
    await button("追加して記録").click();
    const editor = dialog.locator("[data-workout-set-editor]");
    await checkPhoto(editor, 0);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("bodymake.workout-preferences.v1")));
    assert.deepEqual(saved.customExercises, [{ name, category: "胸" }]);
    await button(name + "の画像を編集").click();
    await editor.getByAltText("選んだ種目の画像").waitFor();
    await upload(editor, "#00ee10");
    await button("変更を保存").click();
    await editor.getByText("画像を保存しました。").waitFor();
    await checkPhoto(editor, 1);
    await editor.getByRole("button", { name: /^セット1のレップ数、/ }).click();
    await dialog.getByRole("group", { name: "セット入力の数字キー" }).getByText("8", { exact: true }).click();
    await button("入力を完了").click();
    await button("1セット目の完了").click();
    await button("筋トレを保存").click();
    const history = page.locator("#workout-selected-records");
    await checkPhoto(history, 1);
    await page.reload();
    await checkPhoto(history, 1);
    await button("種目を選ぶ").click();
    await button("胸").click();
    const group = page.getByRole("region", { name: "自分で追加した種目" });
    await checkPhoto(group, 1);
    assert.equal(await dialog.locator('[data-exercise-illustration="ベンチプレス"]').count(), 1);
    await button(name + "の画像を編集").click();
    await group.getByText("画像を外す").click();
    await group.getByText("変更を保存").click();
    await group.getByText("画像を外しました。").waitFor();
    await group.locator(photo).waitFor({ state: "detached" });
    await button(name + "の画像を編集").click();
    await upload(group, "#ee0010");
    await group.getByText("変更を保存").click();
    await checkPhoto(group, 0);
    page.once("dialog", (prompt) => prompt.accept());
    await button(name + "を自分の種目一覧から削除").click();
    await group.waitFor({ state: "detached" });
    await button("種目メニューを閉じる").click();
    await history.locator(photo).waitFor({ state: "detached" });
    await history.getByText(name, { exact: true }).waitFor();
    // Reuse the name after removing the exercise. Old photos must not come back.
    await button("種目を選ぶ").click();
    await button("胸").click();
    await form.getByLabel("追加する種目名").fill(name);
    await button("追加して記録").click();
    await editor.getByRole("button", { name: name + "の画像を編集" }).click();
    await editor.getByText("画像を選ぶ（任意）").waitFor();
    assert.equal(await editor.locator(photo).count(), 0);
    await button("← 種目選択へ戻る").click();
    await form.getByLabel("追加する種目名").fill("テストプレス");
    await upload(form, "#ee0010");
    await page.evaluate(() => {
      const original = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name !== "images") return original.apply(this, args);
        IDBObjectStore.prototype.put = original;
        throw new DOMException("test", "QuotaExceededError");
      };
    });
    await button("追加して記録").click();
    await editor.getByText(/画像を保存できませんでした/).waitFor();
    await editor.getByRole("button", { name: /^セット1のレップ数、/ }).click();
    await dialog.getByRole("group", { name: "セット入力の数字キー" }).getByText("7", { exact: true }).click();
    await button("テストプレスの画像を編集").click();
    await upload(editor, "#00ee10");
    await button("変更を保存").click();
    await checkPhoto(editor, 1);
    await editor.getByText(/画像を保存できませんでした/).waitFor({ state: "detached" });
    await button("セット1のレップ数、7").waitFor();
    assert(!await page.evaluate(() => Object.values(localStorage).some((value) => value.includes("data:image/") || value.includes("sample.png"))));
    assert.deepEqual(errors, []);
    console.log(engine.name(), width, "PASS");
  } finally { await browser.close(); }
}
await check(chromium, 375);
await check(webkit, 390);
