import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Website Redesign" }),
  ).toBeVisible();
});
test("create, edit checklist, comment, reload, delete", async ({ page }) => {
  await page.getByText("Tugas baru", { exact: true }).click();
  await page.getByLabel("Judul").fill("Uji FlowSpace");
  await page.getByPlaceholder("Tambah checklist").fill("Uji pertama");
  await page.getByPlaceholder("Tambah checklist").press("Enter");
  await page.getByText("Simpan tugas").click();
  await expect(page.getByText("Tugas berhasil ditambahkan")).toBeVisible();
  await page.getByText("Uji FlowSpace", { exact: true }).click();
  await page.getByPlaceholder("Tulis komentar").fill("Siap");
  await page.getByText("Kirim", { exact: true }).click();
  await expect(page.getByText("Siap", { exact: false })).toBeVisible();
  await page.getByLabel("Uji pertama").check();
  await page
    .getByRole("combobox", { name: "Status" })
    .selectOption({ label: "Review" });
  await page.getByText("Simpan tugas").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Tugas berhasil diperbarui")).toBeVisible();
  await page.reload();
  await page.getByText("Uji FlowSpace", { exact: true }).click();
  await expect(page.getByLabel("Uji pertama")).toBeChecked();
  await page.getByText("Hapus", { exact: true }).click();
  await expect(page.locator("dialog.confirm-modal")).toBeVisible();
  await page.getByRole("button", { name: "Batal", exact: true }).click();
  await expect(page.locator("dialog.confirm-modal")).toHaveCount(0);
  await page.getByText("Hapus", { exact: true }).click();
  await page.getByRole("button", { name: "Ya, hapus" }).click();
  await expect(page.getByText("Tugas berhasil dihapus")).toBeVisible();
  await expect(page.getByText("Uji FlowSpace", { exact: true })).toHaveCount(0);
});
test("drag between columns, sync second tab", async ({ page, context }) => {
  const second = await context.newPage();
  await second.goto("/");
  await expect(second.locator(".card")).toHaveCount(11);
  const title = "Riset kompetitor & inspirasi";
  await page
    .getByText(title)
    .dragTo(page.getByText("Wireframe halaman pricing"), { steps: 20 });
  for (const tab of [page, second])
    await expect(tab.locator(".lane").nth(2)).toContainText(title);
});
test("trello drag preview tilts overlay and shifts placeholder before drop", async ({
  page,
}) => {
  const source = page.getByLabel("Riset kompetitor & inspirasi");
  const target = page.getByLabel("Wireframe halaman pricing");
  const sBox = await source.boundingBox();
  const tBox = await target.boundingBox();
  if (!sBox || !tBox) throw Error("Card bounds unavailable");

  await page.mouse.move(sBox.x + sBox.width / 2, sBox.y + sBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(tBox.x + tBox.width / 2, tBox.y + tBox.height / 2, {
    steps: 15,
  });

  await expect(page.locator(".card.dragging")).toBeVisible();
  await expect(page.locator(".lane").nth(2).locator(".card.ghost")).toBeVisible();

  await page.mouse.up();
  await expect(page.locator(".card.dragging")).toHaveCount(0);
  await expect(page.locator(".lane").nth(2)).toContainText(
    "Riset kompetitor & inspirasi",
  );
  await expect(page.locator(".card")).toHaveCount(11);
});
test("chat to task, list, calendar and dashboard", async ({ page }) => {
  await page.locator(".tabs").getByText("Chat").click();
  await page.getByPlaceholder("Tulis pesan proyek…").fill("Periksa navigasi");
  await page.getByText("Kirim", { exact: true }).click();
  await page.getByText("Buat tugas", { exact: true }).last().click();
  await page.getByText("Simpan tugas").click();
  await page.locator(".tabs").getByText("Daftar").click();
  await expect(page.getByText("Periksa navigasi")).toBeVisible();
  await page.locator(".tabs").getByText("Kalender").click();
  await expect(page.locator(".calendar>div")).toHaveCount(42);
  await page.locator(".tabs").getByText("Dashboard").click();
  await expect(page.locator(".stats h2").first()).toHaveText("12");
});
test("mobile menu, theme, project and filter", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Tema").click();
  await expect(page.locator(".shell")).toHaveClass(/dark/);
  await page.getByPlaceholder("Cari tugas…").fill("kompetitor");
  await expect(page.locator(".card")).toHaveCount(1);
  await page.getByLabel("Navigasi", { exact: true }).click();
  await page.getByTitle("Proyek baru").click();
  await page.getByPlaceholder("Nama").fill("QA");
  await page.getByText("Simpan", { exact: true }).click();
  await expect(page.locator("h1")).toHaveText("QA");
  await expect(page.locator(".card")).toHaveCount(0);
});
test("column controls, attachment and inbox read state", async ({ page }) => {
  await page.locator(".lanehead").first().getByTitle("Geser kanan").click();
  await expect(page.locator(".lanehead").first()).toContainText("In Progress");
  await page.getByText("Eksplorasi visual homepage").click();
  await expect(page.locator("dialog.trello-modal")).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.7"),
    });
  await expect(page.getByText("sample.pdf")).toBeVisible();
  const tinyPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "mockup.png",
      mimeType: "image/png",
      buffer: tinyPng,
    });
  await expect(page.getByText("mockup.png")).toBeVisible();
  await page.getByRole("button", { name: "Pratinjau mockup.png" }).click();
  await expect(page.locator("dialog.preview-modal")).toBeVisible();
  await expect(page.locator("dialog.preview-modal img")).toBeVisible();
  await page.getByRole("button", { name: "Tutup pratinjau" }).click();
  await expect(page.locator("dialog.preview-modal")).toHaveCount(0);
  await page.locator("input[type=file]").setInputFiles({
    name: "bad.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("invalid"),
  });
  await expect(page.locator(".modal-alert-dock [role=alert]")).toContainText(
    "Gunakan PNG, JPEG atau PDF hingga 2 MB",
  );
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.getByLabel("Notifikasi").click();
  await page.getByText("Tandai semua dibaca").click();
  await expect(page.locator(".badge")).toHaveCount(0);
});
test("select penanggung jawab and support via dropdown in trello modal", async ({
  page,
}) => {
  await page.getByText("Tugas baru", { exact: true }).click();
  await expect(page.locator("dialog.trello-modal")).toBeVisible();
  await page.getByLabel("Judul").fill("Koordinasi rilis");
  await page
    .getByRole("combobox", { name: "Penanggung jawab" })
    .selectOption({ label: "Nadia Putri" });
  await page
    .getByRole("combobox", { name: "Support" })
    .selectOption({ label: "Raka Aditya" });
  await expect(
    page.getByRole("button", { name: "Hapus penanggung jawab Nadia Putri" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Hapus support Raka Aditya" }),
  ).toBeVisible();
  await page.getByText("Simpan tugas").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.reload();
  await page.getByText("Koordinasi rilis", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Hapus penanggung jawab Nadia Putri" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Hapus support Raka Aditya" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hapus support Raka Aditya" }).click();
  await page.getByText("Simpan tugas").click();
  await page.getByText("Koordinasi rilis", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Hapus support Raka Aditya" }),
  ).toHaveCount(0);
});
test("add and delete empty column, block non-empty column delete, and enforce wide scrollable lanes", async ({
  page,
}) => {
  const firstLane = page.locator(".lane").first();
  const box = await firstLane.boundingBox();
  if (!box) throw Error("Lane bounds unavailable");
  expect(box.width).toBeGreaterThanOrEqual(290);

  await page.getByTitle("Kolom baru").click();
  await page.getByPlaceholder("Nama").fill("QA Temp");
  await page.getByText("Simpan", { exact: true }).click();
  await expect(page.getByText("Kolom berhasil ditambahkan")).toBeVisible();
  await expect(page.locator(".lanehead").last()).toContainText("QA Temp");

  // Kolom berisi tugas tidak bisa langsung dihapus
  await page.getByRole("button", { name: "Hapus kolom To Do" }).click();
  await expect(page.locator("dialog.confirm-modal")).toContainText(
    "Pindahkan atau hapus tugas di kolom ini terlebih dahulu",
  );
  await page.getByRole("button", { name: "Mengerti" }).click();

  // Kolom kosong dapat dihapus dengan konfirmasi
  await page.getByRole("button", { name: "Hapus kolom QA Temp" }).click();
  await expect(page.locator("dialog.confirm-modal")).toBeVisible();
  await page.getByRole("button", { name: "Ya, hapus" }).click();
  await expect(page.getByText("Kolom berhasil dihapus")).toBeVisible();
  await expect(page.locator(".lanehead").filter({ hasText: "QA Temp" })).toHaveCount(0);
});
test("clicking user or member name opens profile detail modal", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Buka profil Achmad Khoiri" }).click();
  const dialog = page.getByRole("dialog", { name: "Detail profil" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Achmad Khoiri");
  await expect(dialog).toContainText("Owner workspace");
  await expect(dialog).toContainText("Website Redesign");
  await dialog.getByRole("button", { name: "Tutup", exact: true }).first().click();
  await expect(dialog).toHaveCount(0);

  await page.getByRole("button", { name: "Anggota" }).first().click();
  await page.getByRole("button", { name: "Detail profil Nadia Putri" }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Nadia Putri");
  await dialog.getByRole("button", { name: "Tutup", exact: true }).first().click();
  await expect(dialog).toHaveCount(0);
});
test("jira board quick avatar filter, issue keys, summary widgets, and attachments tab", async ({
  page,
}) => {
  await expect(page.locator(".card .issue-key").first()).toContainText("WR-");

  // Quick avatar filter di toolbar Board
  const totalBefore = await page.locator(".card").count();
  await page.getByRole("button", { name: "Filter Nadia Putri" }).click();
  const filteredCount = await page.locator(".card").count();
  expect(filteredCount).toBeLessThan(totalBefore);
  await page.getByRole("button", { name: "Filter Nadia Putri" }).click();
  await expect(page.locator(".card")).toHaveCount(totalBefore);

  // Tampilan Jira Summary pada tab Dashboard
  await page.locator(".tabs").getByText("Dashboard").click();
  await expect(page.getByText("Ringkasan status")).toBeVisible();
  const donut = page.locator(".donut-svg");
  await expect(donut).toBeVisible();
  const donutBox = await donut.boundingBox();
  if (!donutBox) throw Error("Donut bounds unavailable");
  expect(donutBox.width).toBeGreaterThanOrEqual(150);
  expect(donutBox.height).toBeGreaterThanOrEqual(150);
  await expect(page.getByText("Aktivitas terbaru")).toBeVisible();
  await expect(page.getByText("Distribusi prioritas")).toBeVisible();
  await expect(page.getByText("Jenis pekerjaan")).toBeVisible();
  await expect(page.getByText("Beban kerja tim")).toBeVisible();
  await expect(page.getByText("Proyek terkait")).toBeVisible();

  // Tab Lampiran proyek bergaya Jira
  await page.locator(".tabs").getByText("Lampiran").click();
  await expect(page.getByRole("heading", { name: "Lampiran proyek" })).toBeVisible();
});
