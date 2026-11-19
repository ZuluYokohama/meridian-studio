import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { insertOwnedCertificate } from "./project-certificates";

test("certificates require an existing project owned by the signed-in user", async () => {
  const pg = new PGlite();
  try {
    await pg.exec(await readFile(new URL("../../migrations/0002_projects.sql", import.meta.url), "utf8"));
    await pg.query("insert into projects (id, user_id, name, domain) values ($1, $2, $3, $4)",
      ["project", "owner", "Project", "zeta"]);
    const sql = { query: async <T>(text: string, params: unknown[] = []) => (await pg.query<T>(text, params)).rows };
    const input = { projectId: "project", title: "Certificate", verdict: "held-out", payload: { n: 32 } };
    await assert.rejects(insertOwnedCertificate(sql, "other", "foreign", input), /Project not found/);
    await assert.rejects(insertOwnedCertificate(sql, "owner", "missing", { ...input, projectId: "missing" }), /Project not found/);
    assert.equal((await pg.query("select * from certificates")).rows.length, 0);
    await insertOwnedCertificate(sql, "owner", "owned", input);
    const result = await pg.query<{ id: string; user_id: string; project_id: string; payload: unknown }>(
      "select id, user_id, project_id, payload from certificates");
    assert.deepEqual(result.rows, [{ id: "owned", user_id: "owner", project_id: "project", payload: { n: 32 } }]);
  } finally { await pg.close(); }
});
