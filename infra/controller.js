import { InternalServerError } from "infra/errors.js"
import { MethodNotAllowedError } from "infra/errors.js"
import { ValidationError } from "infra/errors.js"

function onNoMatchHandler(req, res) {
  const publicErrorObject = new MethodNotAllowedError()
  res.status(405).json(publicErrorObject.toJSON())
}

function onErrorHandler(err, req, res) {
  if (err instanceof ValidationError) {
    return res.status(err.status_code).json(err)
  }

  const publicErrorObject = new InternalServerError({
    statusCode: err.statusCode,
    cause: err,
  })

  console.error(publicErrorObject)

  res.status(publicErrorObject.status_code).json(publicErrorObject.toJSON())
}

const controller = {
  errorHandlers: {
    onNoMatch: onNoMatchHandler,
    onError: onErrorHandler,
  },
}

export default controller
