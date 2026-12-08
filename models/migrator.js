import { resolve } from "node:path"
import migrationRunner from "node-pg-migrate"
import database from "infra/database.js"

function defaultMigrationOptionsFactory(dbClient) {
  return {
    dbClient,
    dryRun: true, // Dry run: Método GET apenas simula a execução das migrações, sem aplicá-las de fato.
    dir: resolve("infra", "migrations"),
    direction: "up",
    log: () => {}, // Desabilita o log de execução das migrações
    migrationsTable: "pgmigrations",
  }
}

async function listPendingMigrations() {
  let dbClient

  try {
    dbClient = await database.getNewClient()
    const pendingMigrations = await migrationRunner(
      defaultMigrationOptionsFactory(dbClient),
    )

    return pendingMigrations
  } finally {
    await dbClient.end()
  }
}

async function runPendingMigrations() {
  let dbClient

  try {
    dbClient = await database.getNewClient()

    const migratedMigrations = await migrationRunner({
      ...defaultMigrationOptionsFactory(dbClient),
      dryRun: false,
    })

    return migratedMigrations
  } finally {
    await dbClient?.end()
  }
}

const migrator = {
  listPendingMigrations,
  runPendingMigrations,
}

export default migrator
