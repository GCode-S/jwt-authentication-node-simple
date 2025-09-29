import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();
let users = []; // Simulação de banco

router.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (users.find((u) => u.username === username)) {
    return res.status(409).json({ error: "Usuário já existe" });
  }
  const newUser = { username, password, refreshToken: null };
  users.push(newUser);
  res.status(201).json({ message: "Usuário registrado" });
});

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) return res.status(401).json({ error: "Credenciais inválidas" });

  const accessToken = jwt.sign(
    { username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
  const refreshToken = jwt.sign(
    { username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
  user.refreshToken = refreshToken;

  res.json({ accessToken, refreshToken });
});

router.post("/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ error: "Token ausente" });

  const user = users.find((u) => u.refreshToken === refreshToken);
  if (!user) return res.status(403).json({ error: "Refresh token inválido" });

  jwt.verify(refreshToken, process.env.JWT_SECRET, (err, decoded) => {
    if (err)
      return res
        .status(403)
        .json({ error: "Token expirado. Faça login novamente." });

    const newAccessToken = jwt.sign(
      { username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );
    res.json({ accessToken: newAccessToken });
  });
});

router.get("/viewUsers", (req, res) => {
  res.json({ users });
});

export default router;
