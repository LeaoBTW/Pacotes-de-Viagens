import express from "express";
import dotenv from "dotenv";
import db from "../models/index.js";
import { tokenValidated, refreshToken, login } from "./auth.js";
import cors from "cors";
import dadosIniciais from "./dadosIniciais/index.js";

dotenv.config();
const port = process.env.PORT || 8901;
const api = express();
api.use(express.json());
api.use(cors());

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

api.use(tokenValidated);

api.get("/private", (req, res) =>{
    const currentUser = req.headers;
    return res.status(200).json({
        message: "Rota Privada",
        data: currentUser
    });
});
