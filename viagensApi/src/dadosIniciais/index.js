import db from "../../models/index.js";

async function dadosIniciais(){
    console.log("Criando usuários de teste!");
    
    await db.user.create({
        nome: "Iago Silva",
        email: "iago@gmail.com",
        password: '123',
        perfil: "AGENTE",
        saldoDinheiro: 5000.00,
        saldoMilhas: 100000.00,
    });
}

export default dadosIniciais;