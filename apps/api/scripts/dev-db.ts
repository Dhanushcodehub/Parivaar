/**
 * Local PostgreSQL for development. No Docker and no database install needed.
 * The data folder is apps/api/.pgdata and it is kept between runs.
 *
 *   npm run db:dev -w @parivaar/api
 */
import EmbeddedPostgres from "embedded-postgres";

const port = Number(process.env.PG_DEV_PORT ?? 5432);

const postgres = new EmbeddedPostgres({
  databaseDir: "./.pgdata",
  user: "parivaar",
  password: "parivaar",
  port,
  persistent: true,
  autoRehydrateSymlinks: true,
  // UTF-8 and the C locale, the same as production containers.
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: (message: string | unknown) => console.log(`[postgres] ${String(message).trim()}`),
  onError: (error: unknown) => console.error(`[postgres] ${String(error).trim()}`),
});

async function main(): Promise<void> {
  try {
    await postgres.initialise();
  } catch (error) {
    // The data folder already exists on later runs.
    console.log(`[postgres] initialise skipped: ${(error as Error).message}`);
  }

  await postgres.start();

  try {
    await postgres.createDatabase("parivaar");
    console.log("[postgres] database parivaar created");
  } catch {
    console.log("[postgres] database parivaar already exists");
  }

  console.log(`[postgres] ready at postgresql://parivaar:parivaar@127.0.0.1:${port}/parivaar`);

  const stop = async (): Promise<void> => {
    await postgres.stop();
    process.exit(0);
  };

  process.on("SIGINT", () => void stop());
  process.on("SIGTERM", () => void stop());
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
