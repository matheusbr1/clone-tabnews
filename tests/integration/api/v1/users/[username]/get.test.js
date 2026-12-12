import orquestrator from "tests/orquestrator"
import { version as UUIDVersion } from "uuid"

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

describe("GET /api/v1/users/[username]", () => {
  describe("Anonymous user", () => {
    test("With exact case match", async () => {
      const payload = {
        username: "MesmoCase",
        email: "mesmo.case@gmail.com",
        password: "password123",
      }

      const response = await fetchUsers(payload)
      expect(response.status).toBe(201)

      const response2 = await fetch(
        "http://localhost:3000/api/v1/users/MesmoCase",
      )
      expect(response2.status).toBe(200)

      const response2Body = await response2.json()

      expect(response2Body).toEqual({
        id: response2Body.id,
        ...payload,
        password: response2Body.password,
        created_at: response2Body.created_at,
        updated_at: response2Body.updated_at,
      })

      expect(UUIDVersion(response2Body.id)).toBe(4)
      expect(Date.parse(response2Body.created_at)).not.toBeNaN()
      expect(Date.parse(response2Body.updated_at)).not.toBeNaN()
    })

    test("With case mismatch", async () => {
      const payload = {
        username: "CaseDiferente",
        email: "case.diferente@gmail.com",
        password: "password123",
      }

      const response = await fetchUsers(payload)
      expect(response.status).toBe(201)

      const response2 = await fetch(
        "http://localhost:3000/api/v1/users/casediferente",
      )
      expect(response2.status).toBe(200)

      const response2Body = await response2.json()

      expect(response2Body).toEqual({
        id: response2Body.id,
        ...payload,
        password: response2Body.password,
        created_at: response2Body.created_at,
        updated_at: response2Body.updated_at,
      })

      expect(UUIDVersion(response2Body.id)).toBe(4)
      expect(Date.parse(response2Body.created_at)).not.toBeNaN()
      expect(Date.parse(response2Body.updated_at)).not.toBeNaN()
    })

    test("With nonexistent username", async () => {
      const response2 = await fetch(
        "http://localhost:3000/api/v1/users/casediferente",
      )
      expect(response2.status).toBe(404)

      const response2Body = await response2.json()

      expect(response2Body).toEqual({
        name: "NotFoundError",
        message: "O username informado não foi encontrado no sistema.",
        action: "Verifique se o username está digitado corretamente.",
        status_code: 404,
      })
    })
  })
})
