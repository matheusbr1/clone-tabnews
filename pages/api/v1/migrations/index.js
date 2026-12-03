import { createRouter } from "next-connect"
import migrationRunner from "node-pg-migrate"
import { resolve } from "node:path"
import database from "infra/database.js"
import controller from "infra/controller.js"

const router = createRouter()

router.get(getHandler)
router.post(postHandler)

export default router.handler(controller.errorHandlers)

function defaultMigrationOptionsFactory(dbClient) {
  return {
    dbClient,
    dryRun: true, // Dry run: Método GET apenas simula a execução das migrações, sem aplicá-las de fato.
    dir: resolve("infra", "migrations"),
    direction: "up",
    verbose: true,
    migrationsTable: "pgmigrations",
  }
}

async function getHandler(req, res) {
  let dbClient

  try {
    dbClient = await database.getNewClient()
    const pendingMigrations = await migrationRunner(
      defaultMigrationOptionsFactory(dbClient),
    )

    return res.status(200).json(pendingMigrations)
  } finally {
    await dbClient.end()
  }
}

async function postHandler(req, res) {
  let dbClient

  try {
    dbClient = await database.getNewClient()

    const migratedMigrations = await migrationRunner({
      ...defaultMigrationOptionsFactory(dbClient),
      dryRun: false,
    })

    if (migratedMigrations.length > 0) {
      return res.status(201).json(migratedMigrations)
    }

    return res.status(200).json(migratedMigrations)
  } finally {
    await dbClient.end()
  }
}
