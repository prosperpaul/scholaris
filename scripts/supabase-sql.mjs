// Runs a SQL file (or inline SQL) against the Supabase project through the
// Management API, so migrations don't need copy-pasting into the SQL Editor.
//
//   node --env-file=.env.local scripts/supabase-sql.mjs supabase/migrations/0006_sessions_terms_events.sql
//   node --env-file=.env.local scripts/supabase-sql.mjs -e "select count(*) from students"
//
// Needs SUPABASE_ACCESS_TOKEN (supabase.com/dashboard/account/tokens) and
// NEXT_PUBLIC_SUPABASE_URL in .env.local.
import { readFileSync } from "node:fs";

const token = process.env.SUPABASE_ACCESS_TOKEN;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ref = url.match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];

if (!token) throw new Error("SUPABASE_ACCESS_TOKEN is missing from .env.local");
if (!ref) throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing or not a supabase.co URL");

const [flag, arg] = process.argv.slice(2);
const query = flag === "-e" ? arg : readFileSync(flag, "utf8");
if (!query) throw new Error("Usage: supabase-sql.mjs <file.sql> | -e \"<sql>\"");

const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query }),
});
const body = await res.text();
if (!res.ok) {
  console.error(`Failed (${res.status}): ${body}`);
  process.exit(1);
}
console.log(body);
