import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [html, account, privacy, terms, deletion, audit, runbook, privacyPage, androidManifest] = await Promise.all([
  read("index.html"),
  read("account-system.js"),
  read("docs/legal/PRIVACY_POLICY_DRAFT_ES.md"),
  read("docs/legal/TERMS_DRAFT_ES.md"),
  read("supabase/functions/delete-account/index.ts"),
  read("docs/LAUNCH_READINESS_AUDIT.md"),
  read("docs/ACCOUNT_DELETION_RUNBOOK.md"),
  read("privacidad.html"),
  read("android/app/src/main/AndroidManifest.xml")
]);

// Advertising must remain unloaded unless the explicit ads module enables it.
assert.ok(!html.includes("pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"));
assert.ok(html.includes("ads-config.js"));
assert.ok(html.includes("ads.js"));

// Educational content must not be blocked by the retired blanket 16+ gate.
assert.ok(!html.includes('id="age-gate"'));
assert.ok(!html.includes("ca-age-16-v1"));
assert.ok(!html.includes("age-gate.js"));
assert.ok(account.includes("Los contenidos educativos básicos pueden consultarse sin cuenta."));
assert.ok(account.includes("debes tener al menos 16 años"));
assert.ok(account.includes('id="account-age-confirm"'), "El alta debe pedir confirmación expresa de edad.");
assert.ok(account.includes('$("#account-age-confirm").required=m==="signup"'), "La confirmación de edad debe ser obligatoria solo al crear cuenta.");
assert.ok(account.includes('if(!$("#account-age-confirm")?.checked)'), "El alta debe rechazarse si no se confirma la edad.");
assert.ok(account.includes("mailto:nexplo.contact@gmail.com"), "El correo del panel de cuenta debe coincidir con el contacto público legal.");
assert.doesNotMatch(account, /afuegomedio7@gmail\.com/);

// Account deletion must call the authenticated server function and fail closed.
assert.ok(account.includes('functions.invoke("delete-account"'));
assert.ok(account.includes("data?.success"));
assert.ok(deletion.includes("auth.getUser(token)"));
assert.ok(deletion.includes("auth.admin.deleteUser(userData.user.id)"));
assert.ok(deletion.includes("SUPABASE_SECRET_KEYS"));
assert.ok(deletion.includes("SUPABASE_PUBLISHABLE_KEYS"));
assert.ok(deletion.includes("SUPABASE_SERVICE_ROLE_KEY")); // backward compatibility only
assert.ok(deletion.includes("SUPABASE_ANON_KEY")); // backward compatibility only
assert.ok(deletion.includes("503"));
assert.doesNotMatch(account, /SUPABASE_SECRET_KEYS|SUPABASE_SERVICE_ROLE_KEY|service_role/i);
assert.ok(runbook.includes("versión 2"));
assert.ok(runbook.includes("Prueba E2E completada"), "El runbook debe reflejar la prueba E2E documentada");
assert.ok(runbook.includes("SUPABASE_SECRET_KEYS"));

// No removed AI backend should silently return to the client.
assert.doesNotMatch(html + account, /cze-amigo-ai|ai-config\.js|ai-conversation/i);

// The published privacy page must describe the Android microphone permission accurately.
assert.ok(androidManifest.includes('android.permission.RECORD_AUDIO'));
assert.ok(privacyPage.includes('RECORD_AUDIO'));
assert.ok(privacyPage.includes('SpeechRecognizer'));
assert.doesNotMatch(privacyPage, /no solicita el permiso directo de grabación/i);
assert.ok(privacyPage.includes("GitHub Releases"));
assert.ok(privacyPage.includes("instalar aplicaciones procedentes de esa fuente"));

// Prevent accidental publication of unfinished legal drafts.
assert.match(privacy, /NO PUBLICAR TODAVÍA/);
assert.match(terms, /NO PUBLICAR TODAVÍA/);
assert.ok(privacy.includes("[PENDIENTE:"));
assert.match(terms, /PENDIENTE DE REVISIÓN JURÍDICA/);
assert.match(audit, /No marcar el lanzamiento comercial como listo/);

console.log("OK: open educational access, authenticated account deletion, current server-side Supabase keys, removed AI backend and legal-draft publication guardrails.");
console.log("RELEASE BLOCKED: revisión jurídica, datos de contacto y pruebas negativas de eliminación siguen pendientes.");
