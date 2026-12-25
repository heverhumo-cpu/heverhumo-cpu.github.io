import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../poland-world.js", import.meta.url), "utf8");
const startMarker = "const conversations=";
const start = source.indexOf(startMarker);
const end = source.indexOf("\n  const getTalkTurns=", start);
assert.ok(start >= 0 && end > start, "Debe existir el catálogo de conversaciones.");
const literal = source.slice(start + startMarker.length, end).trim().replace(/;$/, "");
const conversations = new Function("return (" + literal + ");")();
const roles = Object.keys(conversations);
assert.equal(roles.length, 11, "Deben mantenerse los once personajes disponibles.");

for (const [role, conversation] of Object.entries(conversations)) {
  for (const level of ["A1", "B1", "B2"]) {
    const turns = conversation.turns.filter(turn => (turn.level || "A1") === level);
    const expected = level === "A1" ? ({pharmacy:5,housing:4,bus:4,restaurant:4}[role] || 3) : (role === "work" || role === "office" ? 3 : 0);
    assert.equal(turns.length, expected, role + " · " + level);
    if ((level === "B1" || level === "B2") && expected) {
      const positions = turns.map(turn => turn.opts.findIndex(option => option[2] === 1));
      assert.equal(new Set(positions).size, 3, role + " · " + level + " · respuestas distribuidas");
    }
    for (const [index, turn] of turns.entries()) {
      assert.ok(turn.pl && turn.es && turn.reply && turn.next, role + " · " + level + " · turno " + index);
      assert.equal(turn.opts.length, 3, role + " · " + level + " · opciones");
      assert.equal(turn.opts.filter(option => option[2] === 1).length, 1, role + " · " + level + " · una respuesta correcta");
      assert.ok(turn.opts.every(option => option[0] && option[1]), role + " · " + level + " · opciones completas");
    }
  }
}
console.log("OK: 11 personajes, 38 turnos A1 y 12 turnos B1/B2 con tres opciones y una respuesta correcta.");
