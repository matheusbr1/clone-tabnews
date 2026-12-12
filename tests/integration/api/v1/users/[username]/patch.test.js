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

describe("PATCH /api/v1/users/[username]", () => {
  describe("Anonymous user", () => {
    test("With nonexistent 'username'", async () => {
      const response2 = await fetch(
        "http://localhost:3000/api/v1/users/UsuarioInexistente",
        {
          method: "PATCH",
        },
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

    test("with duplicated 'username'", async () => {
      const payload1 = {
        username: "matheusbaron1",
        email: "matheusbaron1@gmail.com",
        password: "password123",
      }

      const response1 = await fetchUsers(payload1)
      expect(response1.status).toBe(201)

      const payload2 = {
        username: "matheusbaron2",
        email: "matheusbaron2@gmail.com",
        password: "password123",
      }

      const response2 = await fetchUsers(payload2)
      expect(response2.status).toBe(201)

      const res = await fetch(
        "http://localhost:3000/api/v1/users/matheusbaron2",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: "matheusbaron1",
          }),
        },
      )

      expect(res.status).toBe(400)

      const body = await res.json()

      expect(body).toEqual({
        name: "ValidationError",
        message: "O username informado já está sendo utilizado.",
        action: "Utilize outro username para realizar esta operação.",
        status_code: 400,
      })
    })

    test("with unique 'username'", async () => {
      const payload = {
        username: "matheusbaron1",
        email: "matheusbaron1@gmail.com",
        password: "password123",
      }

      const response1 = await fetchUsers(payload)
      expect(response1.status).toBe(201)

      const response2 = await fetch(
        "http://localhost:3000/api/v1/users/matheusbaron1",
        {
          method: "PATCH",
          body: JSON.stringify({
            username: "novoUsername",
          }),
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      expect(response2.status).toBe(200)
      const body = await response2.json()

      expect(body).toEqual({
        id: body.id,
        ...payload,
        password: body.password,
        username: "novoUsername",
        created_at: body.created_at,
        updated_at: body.updated_at,
      })

      expect(UUIDVersion(body.id)).toBe(4)
      expect(Date.parse(body.created_at)).not.toBeNaN()
      expect(Date.parse(body.updated_at)).not.toBeNaN()

      expect(body.updated_at > response1.body.created_at).toBe(true)
    })

    test("with duplicated 'email'", async () => {
      const payload1 = {
        username: "matheusbaron1",
        email: "matheusbaron1@gmail.com",
        password: "password123",
      }

      const response1 = await fetchUsers(payload1)
      expect(response1.status).toBe(201)

      const payload2 = {
        username: "matheusbaron2",
        email: "matheusbaron2@gmail.com",
        password: "password123",
      }

      const response2 = await fetchUsers(payload2)
      expect(response2.status).toBe(201)

      const res = await fetch(
        "http://localhost:3000/api/v1/users/matheusbaron2",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: "matheusbaron1@gmail.com",
          }),
        },
      )

      expect(res.status).toBe(400)

      const body = await res.json()

      expect(body).toEqual({
        name: "ValidationError",
        message: "O email informado já está sendo utilizado.",
        action: "Utilize outro email para realizar esta operação.",
        status_code: 400,
      })
    })

    test("with unique 'email'", async () => {
      const payload = {
        username: "matheusbaron1",
        email: "matheusbaron1@gmail.com",
        password: "password123",
      }

      const response1 = await fetchUsers(payload)
      expect(response1.status).toBe(201)

      const response2 = await fetch(
        "http://localhost:3000/api/v1/users/matheusbaron1",
        {
          method: "PATCH",
          body: JSON.stringify({
            email: "matheusbaron2@gmail.com",
          }),
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      expect(response2.status).toBe(200)
      const body = await response2.json()

      expect(body).toEqual({
        id: body.id,
        ...payload,
        password: body.password,
        email: "matheusbaron2@gmail.com",
        created_at: body.created_at,
        updated_at: body.updated_at,
      })

      expect(UUIDVersion(body.id)).toBe(4)
      expect(Date.parse(body.created_at)).not.toBeNaN()
      expect(Date.parse(body.updated_at)).not.toBeNaN()

      expect(body.updated_at > response1.body.created_at).toBe(true)
    })

    test("with new 'password'", async () => {
      const payload = {
        username: "matheusbaron1",
        email: "matheusbaron1@gmail.com",
        password: "password1",
      }

      const response1 = await fetchUsers(payload)
      expect(response1.status).toBe(201)

      const response2 = await fetch(
        "http://localhost:3000/api/v1/users/matheusbaron1",
        {
          method: "PATCH",
          body: JSON.stringify({
            password: "password2",
          }),
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      expect(response2.status).toBe(200)
      const body = await response2.json()

      expect(body).toEqual({
        id: body.id,
        ...payload,
        password: body.password,
        created_at: body.created_at,
        updated_at: body.updated_at,
      })

      expect(UUIDVersion(body.id)).toBe(4)
      expect(Date.parse(body.created_at)).not.toBeNaN()
      expect(Date.parse(body.updated_at)).not.toBeNaN()

      expect(body.updated_at > response1.body.created_at).toBe(true)

      const userInDatabase = await user.findOneByUsername(payload.username)
      const correctPasswordMatch = await password.compare(
        "password2",
        userInDatabase.password,
      )
      const incorrectPasswordMatch = await password.compare(
        "password1",
        userInDatabase.password,
      )

      expect(correctPasswordMatch).toBe(true)
      expect(incorrectPasswordMatch).toBe(false)
    })
  })
})
