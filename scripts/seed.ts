import { provision } from "./provision";
provision().catch((e) => {
  console.error(e instanceof Error ? e.message : "Seed gagal");
  process.exitCode = 1;
});
