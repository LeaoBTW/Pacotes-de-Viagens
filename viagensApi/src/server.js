import express from "express";
import dotenv from "dotenv";
import db from "../models/index.js";
import { tokenValidated,  login, PRIVATE_KEY, isAdmin } from "./auth.js";
import cors from "cors";
import jsonwebtoken from "jsonwebtoken";
import bcrypt from "bcryptjs"
import axios from "axios";
import session from "express-session";
import qs from "query-string";


dotenv.config();

const port = process.env.PORT;
const app = express();
app.use(express.json());
app.use(cors());
app.use(session({
    secret: process.env.SESSION_SECRET || 'a-very-secret-key',
    resave: false,
    saveUninitialized: true,
}));


(async () => {
    try{

        await db.sequelize.sync({force: true});
        console.log("Banco de dados sincronizado");


        const adminExists = await db.user.findOne({ where: {email: "admin@gmail.com"}});
        const userExists = await db.user.findOne({ where: {email: "user@gmail.com"}});
        if(!adminExists){
            await db.user.create({
                nome: "Iago Silva",
                email: "admin@gmail.com",
                password: "123",
                perfil: "AGENTE"
            });
            console.log("Usuário admin criado!");
        }
        if(!userExists){
            await db.user.create({
                nome: "Gabriel Leão",
                email: "user@gmail.com",
                password: "123",
                perfil: "CLIENTE"
            });
            console.log("Usuário cliente criado!");
        }

        app.listen(port, () =>{
            console.log(`Aplicação rodando na port http://localhost:${port}`);
        });

    } catch(error){
        console.error("Erro ao sincronizar dados:", error)
    }
})();

async function exchangeCodeForAccessToken(code) {
    const GITHUB_ACCESS_TOKEN_URL = "https://github.com/login/oauth/access_token";

    const params = {
        code,
        grant_type: "authorization_code",
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
    };

    const {data} = await axios.post(GITHUB_ACCESS_TOKEN_URL, params,{
        headers:{
            "Content-Type": "application/json",
            Accept: "application/json",
        },
    });

    if(typeof data === "object" && data.access_token){
        return data.access_token;
    }
    
    throw new Error("Failed to exchange code for access token");
}

async function fetchUser(token){
    const response = await axios.get("https://api.github.com/user",{
        headers: {Authorization: `Bearer ${token}`},
    });
    return response.data;
}

async function persistUser(payload){
    const [user] = await db.user.findOrCreate({
        where: { githubId: payload.githubId},
        defaults:{
            githubId: payload.githubId,
            nome: payload.nome,
            email: payload.email,
        },
    });

    return user;
}

app.get("/", (_, res) => {
  res.status(200).json({ message: "Essa rota é pública" });
});

app.post("/auth/register", tokenValidated, isAdmin, async(req, res) => {
    try {
        const {nome, email, password, perfil} = req.body;

        if (!nome || !email || !password){
            return res.status(400).json({message: "Dados incompletos"});
        }

        const userExists = await db.user.findOne({where: { email }});

        if(userExists){
            return res.status(400).json({message: "E-mail já cadastrado."});
        }

        const user = await db.user.create({
            nome,
            email,
            password,
            perfil: perfil || "CLIENTE",
        })

        return res.status(201).json({
            id: user.id,
            nome: user.nome,
            perfil: user.perfil,
        });
    } catch (error) {
        return res.status(500).json({ message: "Erro ao registrar usuário.", error });
    }
})

// app.post("/auth/login", login);
app.post("/auth/login", login);
app.get("/auth/github", (req, res) => {
    const { redirect_uri } = req.query;
    req.session.redirect_uri = redirect_uri;

    const GITHUB_AUTH_URL = "https://github.com/login/oauth/authorize";
    const params = {
        response_type: "code",
        scope: "user",
        client_id: process.env.GITHUB_CLIENT_ID,
        redirect_uri:  process.env.REDIRECT_URI, 
    };
    console.log(params);
    
    res.redirect(`${GITHUB_AUTH_URL}?${qs.stringify(params)}`);
});

app.get("/auth/github/callback", async (req, res) =>{
    try {
        const { code } = req.query;
        if(!code){
            return res.status(401).json({mensagem: "Código ausente"});
        }
        const accessToken = await exchangeCodeForAccessToken(code);
        const githubData = await fetchUser(accessToken);

        const userPayload = {
            githubId: String(githubData.id),
            nome: githubData.name || githubData.login,
            email: githubData.email,
        };

        const user = await persistUser(userPayload);

        const tokenPayload = {
            id: user.id,
            nome: user.nome,
            email: user.email,
            perfil: user.perfil,
        };

        const jwtToken = jsonwebtoken.sign({user: tokenPayload}, PRIVATE_KEY,{
            expiresIn: "24h",
        });

        const redirect_uri = req.session.redirect_uri;
        if (redirect_uri) {
            res.redirect(`${redirect_uri}?token=${jwtToken}`);
        } else {
            res.status(200).json({token: jwtToken});
        }
    } catch (error) {
       console.log("erro", error.response?.data || error.message);
       res.status(500).json({mensagem: "Erro ao processar autenticação", erro: error.message}); 
    }
});
app.post('/auth/google', async (req, res) => {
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

        const tokenPayload = {
            id: user.id,
            nome: user.nome,
            email: user.email,
            perfil: user.perfil,
        };
        const accessToken = jsonwebtoken.sign({ user: tokenPayload }, PRIVATE_KEY, { expiresIn: '1h' });
        const refreshTokenValue = jsonwebtoken.sign({ id: user.id }, PRIVATE_KEY, { expiresIn: '7d' });
        res.json({ user: tokenPayload, accessToken, refreshToken: refreshTokenValue });

    } catch (error) {
        console.error("Erro na autenticação com Google:", error);
        res.status(500).json({ message: "Erro interno no servidor durante a autenticação com Google." });
    }
});

app.use(tokenValidated);

app.get("/private", (req, res) =>{
    const currentUser = req.user;
    return res.status(200).json({
        message: "Rota Privada",
        data: { userLogged: currentUser }
    });
});

app.get("/agent", tokenValidated, isAdmin, (req, res) => {
    return res.status(200).json({
        message: "Rota do Agente"
    });
});

app.get("/client", tokenValidated, (req, res) => {
    return res.status(200).json({
        message: "Rota do Cliente"
    });
});

app.get("/carteira", tokenValidated, async (req, res) => {
    const userId = req.user.id;
    try {
        const carteira = await db.carteira.findOne({ where: { userId } });
        if (!carteira) {
            return res.status(404).json({ message: "Carteira não encontrada" });
        }
        return res.status(200).json(carteira);
    } catch (error) {
        return res.status(500).json({ message: "Erro ao buscar carteira", error });
    }
});

app.get("/carteira/extrato", tokenValidated, async (req, res) => {
    const userId = req.user.id;
    try {
        const transactions = await db.transaction.findAll({
            where: { userId },
            order: [["createdAt", "DESC"]],
        });
        return res.status(200).json(transactions);
    } catch (error) {
        return res.status(500).json({ message: "Erro ao buscar extrato", error });
    }
});

app.post("/carteira/depositar", tokenValidated, async (req, res) => {
    const userId = req.user.id;
    const { amount } = req.body;

    if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Valor de depósito inválido" });
    }

    const t = await db.sequelize.transaction();

    try {
        await db.transaction.create(
            {
                userId,
                tipo: "DEPOSITO",
                valor: amount,
                descricao: `Depósito de R$ ${amount}`,
            },
            { transaction: t }
        );

        const carteira = await db.carteira.findOne({ where: { userId }, transaction: t });
        await carteira.increment("saldoDinheiro", { by: amount, transaction: t });

        await t.commit();

        return res.status(200).json({ message: "Depósito realizado com sucesso" });
    } catch (error) {
        await t.rollback();
        return res.status(500).json({ message: "Erro ao processar depósito", error });
    }
});

