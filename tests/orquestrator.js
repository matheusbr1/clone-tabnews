import retry from "async-retry"
import { faker } from "@faker-js/faker"
import database from "infra/database"
import migrator from "models/migrator"
import user from "models/user"

async function waitForAllServices() {
  await waitForWebServer()

  async function waitForWebServer() {
    return retry(fetchStatusPage, {
      retries: 100,
      maxTimeout: 1000,
    })

    async function fetchStatusPage() {
      const res = await fetch("http://localhost:3000/api/v1/status")

      if (res.status !== 200) {
        throw Error()
      }
    }
  }
}

async function clearDatabase() {
  await database.query("drop schema public cascade; create schema public;") // Limpa o banco de dados
}

async function runPendingMigrations() {
  await migrator.runPendingMigrations()
}

async function createUser(userObject) {
  const data = {
    username:
      userObject.username || faker.internet.username().replace(/[_.-]/g, ""),
    email: userObject.email || faker.internet.email(),
    password: userObject.password || "validPassword",
  }
  await user.create(data)
  return data
}

const orquestrator = {
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  createUser,
}
export default orquestrator
