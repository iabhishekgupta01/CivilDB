import { connectDb } from "../config/db.js";
import { User } from "../models/User.js";
import { env } from "../config/env.js";
import { ROLES } from "../constants/enums.js";

const seed = async () => {
  await connectDb();

  const users = [
    { name: "Citizen Demo", email: "citizen@civiclink.app", role: ROLES.CITIZEN, password: "password123" },
    { name: "Staff Demo", email: "staff@civiclink.app", role: ROLES.STAFF, password: "password123" },
    { name: "Admin Demo", email: "admin@civiclink.app", role: ROLES.ADMIN, password: "password123" }
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (exists) continue;
    const passwordHash = await User.hashPassword(u.password);
    await User.create({
      name: u.name,
      email: u.email,
      role: u.role,
      passwordHash,
      isActive: true
    });
  }

  console.log("Seed completed.");
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed", err);
  process.exit(1);
});
