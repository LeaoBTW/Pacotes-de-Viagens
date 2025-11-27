import dotenv from "dotenv";
import jsonwebtoken from "jsonwebtoken";
import db from "../models/index.js";
import passport from "passport";
import { Strategy as GitHubStrategy } from "passport-github2";

dotenv.config();

export const PRIVATE_KEY = process.env.PRIVATE_KEY;

export const login = async (req, res) => {
  const { login, password } = req.body;

  if (!login || !password) {
    return res.status(400).json({
      message: "E-mail e senha precisam ser preenchidos obrigatoriamente!",
    });
  }

  try {
    const user = await db.user.findOne({ where: { email: login } });

    if (!user) {
      return res.status(401).json({ message: "E-mail ou senha inválidos (1)!" });
    }

    const passwordValid = user.validPassword(password);

    if (!passwordValid) {
      return res.status(401).json({ message: "E-mail ou senha inválidos (2)!" });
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


export const tokenValidated = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).send("Acesso negado. Token não fornecido ou malformado.");
  }

  const token = authHeader.substring(7);

  if (!token)
    return res.status(401).send("Acesso negado. Nenhum token fornecido.");

  try {
    const payload = jsonwebtoken.verify(token, PRIVATE_KEY);
    // req.user = { id: payload.id, email: payload.email, perfil: payload.perfil };
    req.headers.user = payload.user;
    next();
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "Token inválido." });
  }
};
export function isAdmin(req, res, next){
  const userHeader = req.headers.user;
  if(!userHeader){
    return res.status(401).json({ message: "Usuário não autenticado." });
  }
  try {
    const user = JSON.parse(userHeader);
    if(user.perfil !== "AGENTE"){
      return res.status(403).json({ message: "Acesso negado. Requer privilégios de administrador." });
    }
    next();
  } catch (error) {
    return res.status(400).json({ message: "Erro ao validar permissões." });
  }
}

