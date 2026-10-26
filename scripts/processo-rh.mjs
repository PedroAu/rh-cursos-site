import { PROCESS_STAGES } from "../src/features/admin/processo/processo-rh.ts";

const args = process.argv.slice(2);
const stageArg = args.find((arg) => arg.startsWith("--etapa="));
const unknown = args.filter((arg) => arg !== "--json" && !arg.startsWith("--etapa="));
const stages = stageArg ? PROCESS_STAGES.filter((stage) => stage.id === stageArg.slice(8)) : PROCESS_STAGES;

if (unknown.length || stages.length === 0) {
  console.error("Uso: node scripts/processo-rh.mjs [--json] [--etapa=<identificador>]");
  console.error("Etapas: " + PROCESS_STAGES.map((stage) => stage.id).join(", "));
  process.exitCode = 1;
} else if (args.includes("--json")) {
  console.log(JSON.stringify({ referenceDate: "2026-10-07", kind: "guia-do-processo", stages }, null, 2));
} else {
  for (const stage of stages) {
    console.log(`${PROCESS_STAGES.indexOf(stage) + 1}. ${stage.title} (${stage.id})`);
    console.log(`Responsáveis: ${stage.owners}`);
    for (const activity of stage.activities) console.log(`  - ${activity}`);
    console.log(`Entrega: ${stage.result}`);
    console.log(`Antes de avançar: ${stage.checkpoint}\n`);
  }
}
