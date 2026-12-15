import orquestrator from "tests/orquestrator"
import { version as UUIDVersion } from "uuid"
import user from "models/user.js"
import password from "models/password.js"

beforeEach(async () => {
  await orquestrator.waitForAllServices() // Aguarda os serviços evitando race-condition
  await orquestrator.clearDatabase() // Limpa o banco de dados (apaga todas as tabelas e dados)
  await orquestrator.runPendingMigrations() // Executa as migrations para criar as tabelas necessárias
})

async function patchUser(username, payload) {
  const res = await fetch(`http://localhost:3000/api/v1/users/${username}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    headers: {
      "Content-Type": "application/json",
    },
  })
  const body = await res.json()
  return { body, status: res.status }
}

describe("PATCH /api/v1/users/[username]", () => {
  describe("Anonymous user", () => {
    test("With nonexistent 'username'", async () => {
      const { status, body } = await patchUser("UsuarioInexistente")

      expect(status).toBe(404)

      expect(body).toEqual({
        name: "NotFoundError",
        message: "O username informado não foi encontrado no sistema.",
        action: "Verifique se o username está digitado corretamente.",
        status_code: 404,
      })
    })

    test("with duplicated 'username'", async () => {
      await orquestrator.createUser({ username: "matheusbaron1" })
      await orquestrator.createUser({ username: "matheusbaron2" })

      const { status, body } = await patchUser("matheusbaron2", {
        username: "matheusbaron1",
      })

      expect(status).toBe(400)

      expect(body).toEqual({
        name: "ValidationError",
        message: "O username informado já está sendo utilizado.",
        action: "Utilize outro username para realizar esta operação.",
        status_code: 400,
      })
    })

    test("with unique 'username'", async () => {
      await orquestrator.createUser({ username: "matheusbaron1" })

      const { status, body } = await patchUser("matheusbaron1", {
        username: "novoUsername",
      })

      expect(status).toBe(200)

      expect(body).toEqual({
        id: body.id,
        email: body.email,
        password: body.password,
        username: "novoUsername",
        created_at: body.created_at,
        updated_at: body.updated_at,
      })

      expect(UUIDVersion(body.id)).toBe(4)
      expect(Date.parse(body.created_at)).not.toBeNaN()
      expect(Date.parse(body.updated_at)).not.toBeNaN()

      expect(body.updated_at > body.created_at).toBe(true)
    })

    test("with duplicated 'email'", async () => {
      await orquestrator.createUser({ email: "matheusbaron1@gmail.com" })
      const user = await orquestrator.createUser({
        email: "matheusbaron2@gmail.com",
      })

      const { status, body } = await patchUser(user.username, {
        email: "matheusbaron1@gmail.com",
      })

      expect(status).toBe(400)

      expect(body).toEqual({
        name: "ValidationError",
        message: "O email informado já está sendo utilizado.",
        action: "Utilize outro email para realizar esta operação.",
        status_code: 400,
      })
    })

    test("with unique 'email'", async () => {
      const user = await orquestrator.createUser({
        email: "matheusbaron1@gmail.com",
      })

      const { status, body } = await patchUser(user.username, {
        email: "matheusbaron2@gmail.com",
      })

      expect(status).toBe(200)

      expect(body).toEqual({
        id: body.id,
        username: body.username,
        password: body.password,
        email: "matheusbaron2@gmail.com",
        created_at: body.created_at,
        updated_at: body.updated_at,
      })

      expect(UUIDVersion(body.id)).toBe(4)
      expect(Date.parse(body.created_at)).not.toBeNaN()
      expect(Date.parse(body.updated_at)).not.toBeNaN()

      expect(body.updated_at > body.created_at).toBe(true)
    })

    test("with new 'password'", async () => {
      const createdUser = await orquestrator.createUser({
        password: "password1",
      })

      const { status, body } = await patchUser(createdUser.username, {
        password: "password2",
      })

      expect(status).toBe(200)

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

      expect(body.updated_at > body.created_at).toBe(true)

      const userInDatabase = await user.findOneByUsername(createdUser.username)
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
