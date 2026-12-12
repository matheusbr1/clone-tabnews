import orquestrator from "tests/orquestrator"
import { version as UUIDVersion } from "uuid"
import user from "models/user.js"
import password from "models/password.js"

beforeEach(async () => {
  await orquestrator.waitForAllServices() // Aguarda os serviços evitando race-condition
  await orquestrator.clearDatabase() // Limpa o banco de dados (apaga todas as tabelas e dados)
  await orquestrator.runPendingMigrations() // Executa as migrations para criar as tabelas necessárias
})

async function fetchUsers(payload) {
  const res = await fetch("http://localhost:3000/api/v1/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
  const body = await res.json()
  return { status: res.status, body }
}

describe("POST /api/v1/users", () => {
  describe("Anonymous user", () => {
    test("With unique and valid data", async () => {
      const payload = {
        username: "matheusbaron",
        email: "matheusbaron10@gmail.com",
        password: "password123",
      }

      const response = await fetchUsers(payload)
      expect(response.status).toBe(201)

      expect(response.body).toEqual({
        id: response.body.id,
        ...payload,
        password: response.body.password,
        created_at: response.body.created_at,
        updated_at: response.body.updated_at,
      })

      expect(UUIDVersion(response.body.id)).toBe(4)
      expect(Date.parse(response.body.created_at)).not.toBeNaN()
      expect(Date.parse(response.body.updated_at)).not.toBeNaN()

      const userInDatabase = await user.findOneByUsername(payload.username)
      const correctPasswordMatch = await password.compare(
        payload.password,
        userInDatabase.password,
      )
      const incorrectPasswordMatch = await password.compare(
        "wrongpassword",
        userInDatabase.password,
      )

      expect(correctPasswordMatch).toBe(true)
      expect(incorrectPasswordMatch).toBe(false)
    })

    test("duplicated 'email'", async () => {
      const payload1 = {
        username: "matheusbaron1",
        email: "matheusbaron10@gmail.com",
        password: "password123",
      }

      const response1 = await fetchUsers(payload1)
      expect(response1.status).toBe(201)

      expect(response1.body).toEqual({
        id: response1.body.id,
        ...payload1,
        password: response1.body.password,
        created_at: response1.body.created_at,
        updated_at: response1.body.updated_at,
      })

      const payload2 = {
        username: "matheusbaron2",
        email: "matheusbaron10@gmail.com",
        password: "password123",
      }

      const response2 = await fetchUsers(payload2)
      expect(response2.status).toBe(400)

      expect(response2.body).toEqual({
        name: "ValidationError",
        message: "O email informado já está sendo utilizado.",
        action: "Utilize outro email para realizar esta operação.",
        status_code: 400,
      })
    })

    test("duplicated 'username'", async () => {
      const payload1 = {
        username: "matheusbaron1",
        email: "matheusbaron10@gmail.com",
        password: "password123",
      }

      const response1 = await fetchUsers(payload1)
      expect(response1.status).toBe(201)

      expect(response1.body).toEqual({
        id: response1.body.id,
        ...payload1,
        password: response1.body.password,
        created_at: response1.body.created_at,
        updated_at: response1.body.updated_at,
      })

      const payload2 = {
        username: "matheusbaron1",
        email: "matheusbaron@gmail.com",
        password: "password123",
      }

      const response2 = await fetchUsers(payload2)
      expect(response2.status).toBe(400)

      expect(response2.body).toEqual({
        name: "ValidationError",
        message: "O username informado já está sendo utilizado.",
        action: "Utilize outro username para realizar esta operação.",
        status_code: 400,
      })
    })
  })
})
