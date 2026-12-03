import orquestrator from "tests/orquestrator"

beforeAll(async () => await orquestrator.waitForAllServices())

async function fetchStatus() {
  const res = await fetch("http://localhost:3000/api/v1/status", {
    method: "POST",
  })
  const body = await res.json()
  return { status: res.status, body }
}

describe("POST /api/v1/status", () => {
  describe("Anonymous user", () => {
    test("Retrieving current system status", async () => {
      const res = await fetchStatus()
      expect(res.status).toBe(405)

      expect(res.body).toEqual({
        name: "MethodNotAllowedError",
        message: "Método não permitido para esse endpoint.",
        action:
          "Verifique se o método HTTP enviado é válido para esse endpoint.",
        status_code: 405,
      })
    })
  })
})
