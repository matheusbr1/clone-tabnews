export class InternalServerError extends Error {
  constructor({ cause, statusCode }) {
    super("Um erro interno não esperado aconteceu.", {
      cause: cause,
    })
    this.name = "InternalServerError"
    this.action = "Entre em contato com o suporte"
    this.status_code = statusCode || 500
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    }
  }
}

export class ServiceError extends Error {
  constructor({ cause, message }) {
    super(message || "Serviço indisponível no momento.", {
      cause: cause,
    })
    this.name = "ServiceError"
    this.action = "Verifique se o serviço está disponível"
    this.status_code = 503
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    }
  }
}
export class ValidationError extends Error {
  constructor({ cause, message, action }) {
    super(message || "Um erro de validação ocorreu.", {
      cause: cause,
    })
    this.name = "ValidationError"
    this.action = action || "Ajuste os dados enviados e tente novamente."
    this.status_code = 400
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    }
  }
}

export class NotFoundError extends Error {
  constructor({ cause, message, action }) {
    super(message || "Não foi possível encontrar esse recurso no sistema.", {
      cause: cause,
    })
    this.name = "NotFoundError"
    this.action =
      action ||
      "Verifique se os parâmetros enviados na consulta estão corretos."
    this.status_code = 404
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    }
  }
}

export class MethodNotAllowedError extends Error {
  constructor() {
    super("Método não permitido para esse endpoint.")
    this.name = "MethodNotAllowedError"
    this.action =
      "Verifique se o método HTTP enviado é válido para esse endpoint."
    this.status_code = 405
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    }
  }
}
