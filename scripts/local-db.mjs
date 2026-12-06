// Lokale Postgres zonder installatie (PGlite). Start met `npm run db:local`
// en laat dit venster open staan tijdens het ontwikkelen.
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const port = Number(process.env.PGLITE_PORT ?? 5433);
const db = await PGlite.create(process.env.PGLITE_DIR ?? ".pglite");
const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1" });
await server.start();
console.log(`Lokale database draait op 127.0.0.1:${port} (data in .pglite)`);

const stop = async () => {
  await server.stop();
  await db.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
