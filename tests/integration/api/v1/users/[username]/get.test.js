import orquestrator from "tests/orquestrator"
import { version as UUIDVersion } from "uuid"

beforeEach(async () => {
  await orquestrator.waitForAllServices() // Aguarda os serviços evitando race-condition
  await orquestrator.clearDatabase() // Limpa o banco de dados (apaga todas as tabelas e dados)
  await orquestrator.runPendingMigrations() // Executa as migrations para criar as tabelas necessárias
})

describe("GET /api/v1/users/[username]", () => {
  describe("Anonymous user", () => {
    test("With exact case match", async () => {
      await orquestrator.createUser({ username: "MesmoCase" })

      const res = await fetch("http://localhost:3000/api/v1/users/MesmoCase")
      expect(res.status).toBe(200)

      const body = await res.json()

      expect(body).toEqual({
        id: body.id,
        username: body.username,
        email: body.email,
        password: body.password,
        created_at: body.created_at,
        updated_at: body.updated_at,
      })

      expect(UUIDVersion(body.id)).toBe(4)
      expect(Date.parse(body.created_at)).not.toBeNaN()
      expect(Date.parse(body.updated_at)).not.toBeNaN()
    })

    test("With case mismatch", async () => {
      await orquestrator.createUser({ username: "CaseDiferente" })

      const res = await fetch(
        "http://localhost:3000/api/v1/users/casediferente",
      )
      expect(res.status).toBe(200)

      const body = await res.json()

      expect(body).toEqual({
        id: body.id,
        username: body.username,
        email: body.email,
        password: body.password,
        created_at: body.created_at,
        updated_at: body.updated_at,
      })

      expect(UUIDVersion(body.id)).toBe(4)
      expect(Date.parse(body.created_at)).not.toBeNaN()
      expect(Date.parse(body.updated_at)).not.toBeNaN()
    })

    test("With nonexistent username", async () => {
      const res = await fetch(
        "http://localhost:3000/api/v1/users/casediferente",
      )
      expect(res.status).toBe(404)

      const body = await res.json()

      expect(body).toEqual({
        name: "NotFoundError",
        message: "O username informado não foi encontrado no sistema.",
        action: "Verifique se o username está digitado corretamente.",
        status_code: 404,
      })
    })
  })
})
