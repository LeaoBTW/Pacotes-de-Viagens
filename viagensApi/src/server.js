import express from "express";
import dotenv from "dotenv";
import db from "../models/index.js";
import { tokenValidated, refreshToken, login, PRIVATE_KEY } from "./auth.js";
import cors from "cors";
import dadosIniciais from "./dadosIniciais/index.js";
// import { sign } from 'jsonwebtoken';
import jsonwebtoken from "jsonwebtoken";
import { OAuth2Client } from 'google-auth-library';

dotenv.config();

const port = process.env.PORT;
const api = express();
api.use(express.json());
api.use(cors());

const oauth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  'postmessage' 
);

(async () => {
    try{
        await db.Sequelize.sync({force: true});
        console.log("Banco de dados sincronizado");

        await dadosIniciais();

        api.listen(port, () =>{
            console.log(`Aplicação rodando na port http://localhost:${port}`);
        });

    } catch(error){
        console.error("Erro ao sincronizar dados:", error)
    }
})();


api.get("/", (_, res) => {
  res.status(200).json({ message: "Essa rota é pública" });
});

api.post("/auth/login", login);
api.post("/auth/refresh", refreshToken);

api.post('/auth/google', async (req, res) => {
    const { id_token } = req.body;

    if (!id_token) {
        return res.status(400).json({ message: "O ID token não foi fornecido." });
    }

    try {
        const ticket = await oauth2Client.verifyIdToken({
            idToken: id_token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();

        if(!payload){
            return res.status(400).json({ message: "Não foi possível extrair os dados do token." });
        }
        
        const [user, created] = await db.user.findOrCreate({
            where: { googleId: payload.sub },
            defaults: {
                nome: payload.name,
                email: payload.email,
            },
        });

        const accessToken = jsonwebtoken.sign({ id: user.id }, PRIVATE_KEY, { expiresIn: '1h' });
        const refreshTokenValue = jsonwebtoken.sign({ id: user.id }, PRIVATE_KEY, { expiresIn: '7d' });
        res.json({ accessToken, refreshToken: refreshTokenValue });

    } catch (error) {
        console.error("Erro na autenticação com Google:", error);
        res.status(500).json({ message: "Erro interno no servidor durante a autenticação com Google." });
    }
});

api.use(tokenValidated);

api.get("/private", (req, res) =>{
    const currentUser = req.headers;
    return res.status(200).json({
        message: "Rota Privada",
        data: currentUser
    });
});
