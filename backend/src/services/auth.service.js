const bcrypt = require("bcrypt");
const { findUserByLogin } = require("./user.service");

function toSafeUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
  };
}

async function authenticate(login, password) {
  const user = await findUserByLogin(login);
  if (!user || user.isActive === false) {
    return { success: false, message: "Identifiants invalides." };
  }

  const isValid = await bcrypt.compare(password, user.passwordHash || "");
  if (!isValid) {
    return { success: false, message: "Identifiants invalides." };
  }

  return { success: true, user: toSafeUser(user) };
}

function setSessionUser(req, user) {
  req.session.user = user;
}

function getSessionUser(req) {
  return req.session?.user || null;
}

function clearSession(req) {
  return new Promise((resolve) => {
    req.session.destroy(() => resolve());
  });
}

module.exports = {
  authenticate,
  setSessionUser,
  getSessionUser,
  clearSession,
};
