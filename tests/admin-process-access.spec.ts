import { expect, test } from "@playwright/test";

test("processo da RH permanece protegido para visitante sem sessão", async ({ page }) => {
  await page.goto("/admin/processo?etapa=confirmar-turma");
  await expect(page).toHaveURL(/\/login\?/);
  await expect(page.getByRole("heading", { name: "Processo da RH" })).toHaveCount(0);
});
