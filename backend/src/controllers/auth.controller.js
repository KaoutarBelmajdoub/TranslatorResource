const {
  authenticate,
  setSessionUser,
  getSessionUser,
  clearSession,
} = require("../services/auth.service");

async function login(req, res) {
  const { login, password } = req.body || {};

  if (!login || !password) {
    return res.status(400).json({
      success: false,
      message: "Login et mot de passe requis.",
    });
  }

  const result = await authenticate(login, password);
  if (!result.success) {
    return res.status(401).json({
      success: false,
      message: result.message,
    });
  }

  setSessionUser(req, result.user);

  return res.json({
    success: true,
    user: result.user,
  });
}

function me(req, res) {
  const sessionUser = getSessionUser(req);
  if (!sessionUser) {
    return res.status(401).json({
      success: false,
      message: "Non authentifié.",
    });
  }

  return res.json({
    success: true,
    user: sessionUser,
  });
}

function logout(req, res) {
  clearSession(req).finally(() => {
    res.json({ success: true });
  });
}

module.exports = {
  login,
  me,
  logout,
};
