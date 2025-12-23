// src/services/user.service.js
const fs = require("fs/promises");
const { env } = require("../config/env");

async function readUsers() {
  const raw = await fs.readFile(env.usersFile, "utf-8");
  return JSON.parse(raw);
}


async function findUserByLogin(login) {
  const value = String(login || "").trim().toLowerCase();
  if (!value) return null;

  const users = await readUsers();
  return users.find(u => u.username === value || u.email === value) || null;
}

module.exports = {
  readUsers,
  findUserByLogin
};
