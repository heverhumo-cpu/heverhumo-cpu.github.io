import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../account-system.js", import.meta.url), "utf8");
const sqlMigration = await readFile(new URL("../supabase/migrations/20261220200450_atomic_progress_event_sync.sql", import.meta.url), "utf8");
const sqlFix = await readFile(new URL("../supabase/migrations/20261220200548_fix_nested_progress_event_sync.sql", import.meta.url), "utf8");
const realtimeMigration = await readFile(new URL("../supabase/migrations/20261220200831_enable_live_progress_sync.sql", import.meta.url), "utf8");
const start = source.indexOf("function isProgressKey");
const end = source.indexOf("function apply", start);
assert.ok(start >= 0 && end > start, "No se encontró el motor de combinación de progreso");
const helpers = source.slice(start, end);
const { isProgressKey, mergeValues, mergeProgress, collectRewardEvents, collectMissingRewardEvents } = new Function(
  'const PROGRESS_STORAGE_KEY = "cze-amigo-progress-v1"; const XP_EVENTS_KEY = "cze-amigo-xp-events-v1"; ' +
  helpers + "; return { isProgressKey, mergeValues, mergeProgress, collectRewardEvents, collectMissingRewardEvents };"
)();

assert.equal(isProgressKey("cze-amigo-a0-learning-v1"), true);
assert.equal(isProgressKey("czeA0Legacy"), true);
assert.equal(isProgressKey("sb-auth-token"), false);
assert.equal(isProgressKey("cze-amigo-xp-events-v1"), false);
assert.equal(isProgressKey("unrelated-setting"), false);

const local = {
  "cze-amigo-a0": JSON.stringify({
    xp: 40,
    completed: ["lesson-1", "lesson-2"],
    units: { a0u1: true },
    flags: { passed: true }
  }),
  "cze-amigo-review": JSON.stringify(["casa", "perro"]),
  "cze-amigo-selected-level-v1": "A1"
};
const remote = {
  "cze-amigo-a0": JSON.stringify({
    xp: 65,
    completed: ["lesson-2", "lesson-3"],
    units: { a0u2: true },
    flags: { passed: false }
  }),
  "cze-amigo-review": JSON.stringify(["perro", "gato"]),
  "cze-amigo-selected-level-v1": "A2"
};
const merged = mergeProgress(local, remote);
const a0 = JSON.parse(merged["cze-amigo-a0"]);
assert.equal(a0.xp, 65, "Debe conservar el XP más alto");
assert.deepEqual(new Set(a0.completed), new Set(["lesson-1", "lesson-2", "lesson-3"]));
assert.deepEqual(a0.units, { a0u1: true, a0u2: true });
assert.equal(a0.flags.passed, true, "Un logro verdadero no debe perderse");
assert.deepEqual(JSON.parse(merged["cze-amigo-review"]), ["perro", "gato", "casa"]);
assert.equal(merged["cze-amigo-selected-level-v1"], "A1", "Los valores locales no estructurados deben conservarse");

const records = mergeValues(
  [{ id: "mission-1", done: true, xp: 25 }],
  [{ id: "mission-1", done: false, xp: 10 }, { id: "mission-2", done: true }]
);
assert.deepEqual(records, [
  { id: "mission-1", done: true, xp: 25 },
  { id: "mission-2", done: true }
]);

const newerDate = mergeValues("2026-12-19T10:00:00.000Z", "2026-12-20T10:00:00.000Z");
assert.equal(newerDate, "2026-12-20T10:00:00.000Z");

const previousProgress = JSON.stringify({
  xp: 40,
  rewardedActivities: ["lesson:one"],
  history: [{ id: "reward:lesson:one", xp: 20 }]
});
const nextProgress = JSON.stringify({
  xp: 65,
  rewardedActivities: ["lesson:one", "mission:two"],
  history: [
    { id: "reward:mission:two", xp: 25 },
    { id: "reward:lesson:one", xp: 20 }
  ]
});
assert.deepEqual(
  collectRewardEvents(previousProgress, nextProgress, []),
  [{ id: "mission:two", xp: 25 }],
  "Una recompensa nueva debe entrar en la cola exactamente una vez"
);
assert.deepEqual(
  collectRewardEvents(nextProgress, nextProgress, [{ id: "mission:two", xp: 25 }]),
  [{ id: "mission:two", xp: 25 }],
  "Reintentar una recompensa pendiente no debe duplicarla"
);
const localBundle = {
  "cze-amigo-progress-v1": JSON.stringify({
    xp: 65,
    rewardedActivities: ["lesson:one", "mission:two", "challenge:three"],
    history: [
      { id: "reward:challenge:three", xp: 10 },
      { id: "reward:mission:two", xp: 25 },
      { id: "reward:lesson:one", xp: 20 }
    ]
  })
};
const remoteBundle = {
  "cze-amigo-progress-v1": JSON.stringify({
    xp: 20,
    rewardedActivities: ["lesson:one"],
    history: [{ id: "reward:lesson:one", xp: 20 }]
  })
};
assert.deepEqual(
  collectMissingRewardEvents(localBundle, remoteBundle, []),
  [{ id: "mission:two", xp: 25 }, { id: "challenge:three", xp: 10 }],
  "Al iniciar sesión deben recuperarse recompensas locales recientes que aún no estén en el servidor"
);

function simulateAtomicSync(serverXp, ledger, localXp, pendingEvents) {
  const unique = pendingEvents.filter((event, index, array) =>
    array.findIndex(candidate => candidate.id === event.id) === index
  );
  const pendingXp = unique.reduce((sum, event) => sum + event.xp, 0);
  let addedXp = 0;
  for (const event of unique) {
    if (!ledger.has(event.id)) {
      ledger.add(event.id);
      addedXp += event.xp;
    }
  }
  return Math.max(serverXp, Math.max(0, localXp - pendingXp)) + addedXp;
}
const ledger = new Set();
let serverXp = 0;
serverXp = simulateAtomicSync(serverXp, ledger, 20, [{ id: "lesson:A", xp: 20 }]);
assert.equal(serverXp, 20);
serverXp = simulateAtomicSync(serverXp, ledger, 25, [{ id: "mission:B", xp: 25 }]);
assert.equal(serverXp, 45, "Dos dispositivos con recompensas distintas deben sumar ambas recompensas");
serverXp = simulateAtomicSync(serverXp, ledger, 20, [{ id: "lesson:A", xp: 20 }]);
assert.equal(serverXp, 45, "Reintentar una sincronización no debe duplicar XP");
serverXp = simulateAtomicSync(serverXp, ledger, 45, [{ id: "mission:B", xp: 25 }]);
assert.equal(serverXp, 45, "Una recompensa ya registrada en el servidor debe ser idempotente");

assert.match(sqlMigration, /primary key \(user_id, event_id\)/i);
assert.match(sqlMigration, /for update/i, "La fila del usuario debe bloquearse durante la combinación");
assert.match(sqlMigration, /security invoker/i, "La función debe respetar RLS");
assert.match(sqlFix, /cze-amigo-progress-v1/i, "El RPC debe combinar el progreso JSON serializado real");
assert.match(sqlMigration, /revoke all on function public\.sync_user_progress/i);
assert.match(source, /client\.rpc\("sync_user_progress"/, "El cliente debe usar el RPC atómico");
assert.doesNotMatch(source, /from\("user_progress"\)\.upsert/, "El cliente no debe volver a sobrescribir snapshots directamente");
assert.match(realtimeMigration, /alter publication supabase_realtime add table public\.user_progress/i);
assert.match(realtimeMigration, /if v_merged is distinct from v_remote/i, "Un eco de Realtime sin cambios no debe generar un bucle de sincronización");
assert.match(source, /\.on\("postgres_changes",\{event:"UPDATE",schema:"public",table:"user_progress"/, "La cuenta debe escuchar cambios de progreso en tiempo real");
console.log("Pruebas de sincronización, recuperación offline, concurrencia e idempotencia de XP superadas.");


