import { hashPassword } from "../identity/credentials";
import { DatabaseService } from "./database.service";
import { audit } from "../admin/admin-common";

async function bootstrap() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase(),
    password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (
    !email ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    !password ||
    password.length < 6 ||
    password.length > 128
  )
    throw new Error(
      "Set ADMIN_BOOTSTRAP_EMAIL and a temporary ADMIN_BOOTSTRAP_PASSWORD in the server environment.",
    );
  const db = new DatabaseService();
  try {
    await db.transaction(async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(10482,10)");
      const { rows: admins } = await client.query(
        "SELECT u.id,u.email FROM mam_han.users u JOIN mam_han.user_roles r ON r.user_id=u.id WHERE r.role_key='SystemAdmin' AND u.disabled_at IS NULL",
      );
      if (admins.some((admin) => admin.email === email)) {
        console.log("The requested administrator is already configured.");
        return;
      }
      if (admins.length)
        throw new Error(
          "An administrator exists. Assign additional roles through the protected console.",
        );
      let {
        rows: [user],
      } = await client.query<{ id: string }>(
        "SELECT id FROM mam_han.users WHERE email=$1",
        [email],
      );
      if (!user) {
        const result = await client.query<{ id: string }>(
          "INSERT INTO mam_han.users(email,display_name,password_hash,password_change_required,bootstrap_expires_at) VALUES($1,'Quản trị viên',$2,true,now()+interval '24 hours') RETURNING id",
          [email, await hashPassword(password)],
        );
        user = result.rows[0];
        await client.query(
          "INSERT INTO mam_han.preferences(user_id) VALUES($1)",
          [user.id],
        );
        await client.query(
          "INSERT INTO mam_han.user_roles(user_id,role_key) VALUES($1,'Learner')",
          [user.id],
        );
      }
      await client.query(
        "INSERT INTO mam_han.user_roles(user_id,role_key) VALUES($1,'SystemAdmin') ON CONFLICT DO NOTHING",
        [user.id],
      );
      await audit(
        client,
        null,
        "system.admin_bootstrapped",
        "user",
        user.id,
        "Khởi tạo quản trị viên đầu tiên bằng công cụ môi trường máy chủ.",
      );
      console.log(
        "Administrator configured. Change the temporary password and enable MFA before accessing /admin.",
      );
    });
  } finally {
    await db.onApplicationShutdown();
  }
}
void bootstrap().catch((error) => {
  console.error(
    error instanceof Error && error.message.startsWith("Set ADMIN_")
      ? error.message
      : "Administrator bootstrap failed. No credentials were logged.",
  );
  process.exitCode = 1;
});
