import bcryptjs from "bcryptjs"

function getNumberOfRounds() {
  return process.env.NODE_ENV === "production" ? 14 : 1
}

function addPepperToPassword(password) {
  const pepper = process.env.PASSWORD_PEPPER || ""
  return password + pepper
}

async function hash(password) {
  const rounds = getNumberOfRounds()
  password = addPepperToPassword(password)
  const hashedPassword = await bcryptjs.hash(password, rounds)
  return hashedPassword
}

async function compare(providedPassword, storedHashedPassword) {
  providedPassword = addPepperToPassword(providedPassword)
  const isMatch = await bcryptjs.compare(providedPassword, storedHashedPassword)
  return isMatch
}

const password = {
  hash,
  compare,
}

export default password
