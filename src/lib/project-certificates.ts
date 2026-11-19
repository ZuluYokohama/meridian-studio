import type { Sql } from "./db";

type Certificate = {
  projectId: string;
  title: string;
  verdict: string;
  payload: Record<string, unknown>;
};

export async function insertOwnedCertificate(
  sql: Pick<Sql, "query">,
  userId: string,
  id: string,
  data: Certificate,
): Promise<void> {
  // Check ownership in the insert itself, preventing a check/write race.
  const rows = await sql.query<{ id: string }>(
    `insert into certificates (id, user_id, project_id, title, verdict, payload)
     select $1, $2, p.id, $4, $5, $6::jsonb from projects p
     where p.id = $3 and p.user_id = $2 returning id`,
    [id, userId, data.projectId, data.title, data.verdict, JSON.stringify(data.payload)],
  );
  if (rows.length !== 1) throw new Error("Project not found");
}
