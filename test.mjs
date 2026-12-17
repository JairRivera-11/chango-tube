import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const base = process.env.BASE_URL || "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(6000);
  assert.equal(
    (await p.request.get(base + "/api/videos?order=bad")).status(),
    400,
  );
  await p.route("https://www.youtube.com/**", (r) => r.abort());
  await p.goto(base);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await p.waitForSelector("article");
  await p.screenshot({ path: "/tmp/desktop.png" });
  await p.locator(".hero").getByText("Ver más tarde").click();
  await p.locator("aside").getByText("Ver más tarde").click();
  await p.waitForSelector("article");
  await p.locator("input").fill("Avicii");
  await p.locator("input").press("Enter");
  await p
    .getByText("Levels (Official Video)", { exact: true })
    .first()
    .waitFor();
  assert.equal(await p.locator("article").count(), 1);
  await p.locator(".info button:last-child").first().click();
  await p.locator("section").getByText("Favoritos").click();
  p.once("dialog", (d) => d.accept("Prueba"));
  await click("Nueva lista");
  await click("Listas");
  await click("Prueba");
  await p.waitForSelector("article");
  await p.reload();
  await p.waitForSelector("article");
  await click("Favoritos");
  await p.waitForSelector("article");
  await p.locator(".thumb").first().click();
  await p.getByText(/No se pudo cargar YouTube/).waitFor();
  await click("Historial");
  assert.equal(await p.locator("article").count(), 0);
  await click("Inicio");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForSelector("article");
  await p.screenshot({ path: "/tmp/mobile.png" });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await click("Menú");
  await click("Configuración");
  await p.getByText("Tema claro").click();
  await p.waitForSelector(".light");
  assert.deepEqual(errors, []);
  console.log(
    "OK validación, búsqueda local, biblioteca, bloqueo, móvil, tema",
  );
} finally {
  await browser.close();
}
