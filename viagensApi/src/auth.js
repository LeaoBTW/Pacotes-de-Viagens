import dotenv from "dotenv";
import jsonwebtoken from "jsonwebtoken";
import db from "../models/index.js";

dotenv.config();

export const PRIVATE_KEY = process.env.PRIVATE_KEY;

export const login = async (req, res) => {
  const { login, password } = req.body;

  if (!login || !password) {
    return res
      .status(400)
      .json({
        message: "E-mail e senha precisam ser preenchidos obrigatoriamente!",
      });
  }

  try {
    const user = await db.user.findOne({ where: { email: login} });

    if (!user) {
      return res.status(401).json({ message: "E-mail ou senha inválidos !" });
    }

    const passwordValid = user.validPassword(password);

    if (!passwordValid) {
      return res.status(401).json({ message: "E-mail ou senha inválidos !" });
    }

    const accessToken = jsonwebtoken.sign(
      { id: user.id, email: user.email, perfil: user.perfil },
      PRIVATE_KEY,
      { expiresIn: "1h" }
    );

    const refreshToken = jsonwebtoken.sign({ id: user.id }, PRIVATE_KEY, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        nome: user.nome,
        perfil: user.perfil,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Erro no processamento de login:", error);
    return res.status(500).json({ message: "Erro interno do servidor." });
  }
};

export const refreshToken = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res
      .status(400)
      .json({ message: "Token de atualização é obrigatório!" });
  }

  try {
    const payload = jsonwebtoken.verify(refreshToken, PRIVATE_KEY);
    const user = await db.user.findByPk(payload.id);

    if (!user) {
      return res.status(401).json({ message: "Usuário não encontrado!" });
    }
    const newAccessToken = jsonwebtoken.sign(
      { id: user.id, email: user.email, perfil: user.perfil },
      PRIVATE_KEY,
      { expiresIn: "1h" }
    );

    return res.status(200).json({ accessToken: newAccessToken });
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "Token inválido ou expirado!" });
  }
};

export const tokenValidated = (req, res, next) => {
  const [, token] = req.headers.authorization?.split(" ") || [" ", " "];

  if (!token)
    return res.status(401).send("Acesso negado. Nenhum token fornecido.");

  try {
    const payload = jsonwebtoken.verify(token, PRIVATE_KEY);
    if (!payload) {
      return res.status(401).send("Token inválido.");
    }
    req.user = { id: payload.id, email: payload.email, perfil: payload.perfil };
    next();
  } catch (error) {
    console.log(error);
    return res.status(401).send("Token inválido.");
  }
};
