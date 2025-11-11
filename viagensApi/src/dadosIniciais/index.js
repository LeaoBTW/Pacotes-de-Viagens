import db from "../../models/index.js";
import bcrypt from "bcrypt";

async function dadosIniciais(){
    console.log("Criando usuários de teste!");

    const senha = bcrypt.hashSync('123', 10); 
    
    await db.user.create({
        nome: "Iago Silva",
        email: "admin",
        password: senha,
        perfil: "AGENTE",
        saldoDinheiro: 5000.00,
        saldoMilhas: 100000.00,
    });
}

export default dadosIniciais;