// Create (or update) a staff account for /admin. Staff sign in with a username.
// Usage: npm run staff:add -- <username> "<Full name>" [admin|superadmin]
// Example: npm run staff:add -- jane-admin "Jane" admin
// Day to day, the superadmin invites admins from /admin/account instead. Only one superadmin can exist.
//
// Supabase Auth needs an email address, so the username maps to an internal sign-in address
// (<username>@STAFF_LOGIN_DOMAIN) that is never emailed. Keep this in step with src/lib/admin/staffLogin.ts.
// New accounts get a one-time temporary password, printed once; change it in /admin/account after signing in.
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,39}$/;
const [rawUsername, fullName, role = "admin"] = process.argv.slice(2);
const username = (rawUsername ?? "").trim().toLowerCase();
if (!USERNAME_PATTERN.test(username) || !fullName || !["superadmin", "admin"].includes(role)) {
  throw new Error('Usage: npm run staff:add -- <username> "<Full name>" [admin|superadmin]  (username: 3-40 of a-z, 0-9, . _ -)');
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY are required.");

const email = `${username}@${process.env.STAFF_LOGIN_DOMAIN || "staff.validamed.co.ke"}`;
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function findUser(address) {
  for (let page = 1; page < 50; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const match = data.users.find((user) => user.email?.toLowerCase() === address.toLowerCase());
    if (match || data.users.length < 200) return match ?? null;
  }
  return null;
}

let user = await findUser(email);
let password = null;
if (!user) {
  password = randomBytes(12).toString("base64url");
  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: fullName, username } });
  if (error) throw error;
  user = data.user;
}

const { error } = await supabase.from("staff").upsert({ user_id: user.id, username, full_name: fullName, role }, { onConflict: "user_id" });
if (error) throw error;

console.log(`Staff access ready. Username: ${username} (${role})`);
if (password) console.log(`Temporary password (shown once): ${password}`);
else console.log("This username already had an account; its password is unchanged.");
