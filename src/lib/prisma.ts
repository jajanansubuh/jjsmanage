// Prisma client singleton with adapter
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const prismaClientSingleton = () => {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
    },
    max: 10,                         // Allow enough concurrent queries without exhausting Neon pooler
    idleTimeoutMillis: 30000,        // Close idle connections after 30s
    connectionTimeoutMillis: 15000,  // Give Neon cold-start enough time to connect
  });

  // Prevent unhandled pool error events (e.g. Neon dropping idle TCP sockets) from crashing Node.js
  pool.on("error", (err) => {
    console.error("Unexpected PostgreSQL pool error:", err);
  });

  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = prisma;
}