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
import * as amadeusService from "./services/amadeusService.js";
import * as mockApiService from "./services/mockApiService.js";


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

        await db.sequelize.sync();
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

        const packagesExist = await db.package.count();
        if (packagesExist === 0) {
            await db.package.bulkCreate([
                { destination: 'Rio de Janeiro', description: '4 dias no Rio de Janeiro', price: 1200, image: 'https://encrypted-tbn.gstatic.com/images?q=tbn:ANd9GcQ3F5oG-3Q_o_g_g&s' },
                { destination: 'Salvador', description: '5 dias em Salvador', price: 1500, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT40261N2y_A_2a_i_g&s' },
                { destination: 'Gramado', description: '3 dias em Gramado', price: 1100, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT40261N2y_A_2a_i_g&s' },
                { destination: 'Manaus', description: '6 dias em Manaus', price: 1800, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT40261N2y_A_2a_i_g&s' },
            ]);
            console.log("Pacotes de viagem criados!");
        }

        app.listen(port, () =>{
            console.log(`IP: ${process.env.IP}`);
            
            console.log(`Aplicação rodando na port http://localhost:${process.env.PORT}`);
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

        const jwtToken = jsonwebtoken.sign(tokenPayload, PRIVATE_KEY,{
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
        // const ticket = await oauth2Client.verifyIdToken({
        //     idToken: id_token,
        //     audience: process.env.GOOGLE_CLIENT_ID,
        // });

        // const payload = ticket.getPayload();
        
        // if(!payload){
        //     return res.status(400).json({ message: "Não foi possível extrair os dados do token." });
        // }
        
        // const [user, created] = await db.user.findOrCreate({
        //     where: { googleId: payload.sub },
        //     defaults: {
        //         nome: payload.name,
        //         email: payload.email,
        //     },
        // });

        // const tokenPayload = {
        //     id: user.id,
        //     nome: user.nome,
        //     email: user.email,
        //     perfil: user.perfil,
        // };
        // const accessToken = jsonwebtoken.sign({ user: tokenPayload }, PRIVATE_KEY, { expiresIn: '1h' });
        // const refreshTokenValue = jsonwebtoken.sign({ id: user.id }, PRIVATE_KEY, { expiresIn: '7d' });
        // res.json({ user: tokenPayload, accessToken, refreshToken: refreshTokenValue });
        res.status(501).json({ message: "Autenticação com Google não implementada." });


    } catch (error) {
        console.error("Erro na autenticação com Google:", error);
        res.status(500).json({ message: "Erro interno no servidor durante a autenticação com Google." });
    }
});

app.use(tokenValidated);

app.get("/packages", async (req, res) => {
    try {
        const packages = await db.package.findAll();
        res.status(200).json(packages);
    } catch (error) {
        res.status(500).json({ message: "Erro ao buscar pacotes.", error });
    }
});

app.get("/packages/:id", async (req, res) => {
    try {
        const packageItem = await db.package.findByPk(req.params.id);
        if (packageItem) {
            res.status(200).json(packageItem);
        } else {
            res.status(404).json({ message: "Pacote não encontrado." });
        }
    } catch (error) {
        res.status(500).json({ message: "Erro ao buscar pacote.", error });
    }
});

app.post("/packages", isAdmin, async (req, res) => {
    try {
        const newPackage = await db.package.create(req.body);
        res.status(201).json(newPackage);
    } catch (error) {
        res.status(500).json({ message: "Erro ao criar pacote.", error });
    }
});

app.put("/packages/:id", isAdmin, async (req, res) => {
    try {
        const [updated] = await db.package.update(req.body, { where: { id: req.params.id } });
        if (updated) {
            const updatedPackage = await db.package.findByPk(req.params.id);
            res.status(200).json(updatedPackage);
        } else {
            res.status(404).json({ message: "Pacote não encontrado." });
        }
    } catch (error) {
        res.status(500).json({ message: "Erro ao atualizar pacote.", error });
    }
});

app.delete("/packages/:id", isAdmin, async (req, res) => {
    try {
        const deleted = await db.package.destroy({ where: { id: req.params.id } });
        if (deleted) {
            res.status(204).send();
        } else {
            res.status(404).json({ message: "Pacote não encontrado." });
        }
    } catch (error) {
        res.status(500).json({ message: "Erro ao deletar pacote.", error });
    }
});

app.post("/packages/purchase", async (req, res) => {
    const userId = req.user.id;
    const { packageId, paymentMethod, milesToUse } = req.body;

    const t = await db.sequelize.transaction();

    try {
        const packageToBuy = await db.package.findByPk(packageId, { transaction: t });
        if (!packageToBuy) {
            await t.rollback();
            return res.status(404).json({ message: "Pacote não encontrado." });
        }

        const carteira = await db.carteira.findOne({ where: { userId }, transaction: t });
        let moneyToPay = packageToBuy.price;
        let milesToPay = 0;
        let milesEarned = 0;

        if (paymentMethod === 'miles') {
            milesToPay = packageToBuy.price * 10;
            if (carteira.saldoMilhas < milesToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Milhas insuficientes." });
            }
            moneyToPay = 0;
        } else if (paymentMethod === 'both') {
            milesToPay = milesToUse;
            if (carteira.saldoMilhas < milesToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Milhas insuficientes." });
            }
            moneyToPay = packageToBuy.price - (milesToPay / 10);
            if (carteira.saldoDinheiro < moneyToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Saldo em dinheiro insuficiente." });
            }
        } else { 
            if (carteira.saldoDinheiro < moneyToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Saldo em dinheiro insuficiente." });
            }
            milesEarned = moneyToPay; 
        }

        carteira.saldoDinheiro -= moneyToPay;
        carteira.saldoMilhas -= milesToPay;
        carteira.saldoMilhas += milesEarned;
        await carteira.save({ transaction: t });

        await db.transaction.create({
            userId,
            tipo: 'COMPRA',
            valor: packageToBuy.price,
            descricao: `Compra do pacote: ${packageToBuy.destination}`
        }, { transaction: t });

        await db.purchaseHistory.create({
            userId,
            packageId,
            destination: packageToBuy.destination,
            amountPaid: moneyToPay,
            milesUsed: milesToPay,
            milesEarned: milesEarned,
        }, { transaction: t });

        await t.commit();
        res.status(200).json({ message: "Compra realizada com sucesso!" });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: "Erro ao processar a compra.", error: error.message });
    }
});

app.get("/history", async (req, res) => {
    const userId = req.user.id;
    const { startDate, endDate, destination } = req.query;
    
    try {
        const where = { userId };
        
        if (startDate && endDate) {
            where.createdAt = {
                [db.Sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
            };
        } else if (startDate) {
            where.createdAt = {
                [db.Sequelize.Op.gte]: new Date(startDate)
            };
        } else if (endDate) {
            where.createdAt = {
                [db.Sequelize.Op.lte]: new Date(endDate)
            };
        }
        
        if (destination) {
            where.destination = {
                [db.Sequelize.Op.like]: `%${destination}%`
            };
        }
        
        const history = await db.purchaseHistory.findAll({
            where,
            order: [['createdAt', 'DESC']],
        });
        
        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({ message: "Erro ao buscar histórico de compras.", error });
    }
});

app.get("/dashboard/stats", async (req, res) => {
    const userId = req.user.id;
    const { period } = req.query;
    
    try {
        const where = { userId };
        
        if (period) {
            const now = new Date();
            let startDate;
            
            switch(period) {
                case '7days':
                    startDate = new Date(now.setDate(now.getDate() - 7));
                    break;
                case '30days':
                    startDate = new Date(now.setDate(now.getDate() - 30));
                    break;
                case '90days':
                    startDate = new Date(now.setDate(now.getDate() - 90));
                    break;
                case 'year':
                    startDate = new Date(now.setFullYear(now.getFullYear() - 1));
                    break;
                default:
                    startDate = null;
            }
            
            if (startDate) {
                where.createdAt = {
                    [db.Sequelize.Op.gte]: startDate
                };
            }
        }
        
        const purchases = await db.purchaseHistory.findAll({ where });
        
        const totalSpent = purchases.reduce((sum, p) => sum + p.amountPaid, 0);
        const totalMilesUsed = purchases.reduce((sum, p) => sum + p.milesUsed, 0);
        const totalMilesEarned = purchases.reduce((sum, p) => sum + p.milesEarned, 0);
        const totalPurchases = purchases.length;
        
        const carteira = await db.carteira.findOne({ where: { userId } });
        
        res.status(200).json({
            totalSpent,
            totalMilesUsed,
            totalMilesEarned,
            totalPurchases,
            currentBalance: {
                money: carteira?.saldoDinheiro || 0,
                miles: carteira?.saldoMilhas || 0
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Erro ao buscar estatísticas.", error: error.message });
    }
});

app.post("/history/cancel/:id", async (req, res) => {
    const userId = req.user.id;
    const { id } = req.params;

    const t = await db.sequelize.transaction();

    try {
        const purchase = await db.purchaseHistory.findOne({
            where: { id, userId },
            transaction: t
        });

        if (!purchase) {
            await t.rollback();
            return res.status(404).json({ message: "Compra não encontrada." });
        }

        if (purchase.status === 'CANCELADA') {
            await t.rollback();
            return res.status(400).json({ message: "Esta compra já foi cancelada." });
        }

        const carteira = await db.carteira.findOne({ where: { userId }, transaction: t });

        carteira.saldoDinheiro += purchase.amountPaid;
        carteira.saldoMilhas += purchase.milesUsed;
        carteira.saldoMilhas -= purchase.milesEarned;
        await carteira.save({ transaction: t });

        purchase.status = 'CANCELADA';
        await purchase.save({ transaction: t });

        await db.transaction.create({
            userId,
            tipo: 'CANCELAMENTO',
            valor: purchase.amountPaid,
            descricao: `Cancelamento da compra: ${purchase.destination}`
        }, { transaction: t });

        await t.commit();
        res.status(200).json({ 
            message: "Compra cancelada com sucesso!",
            refund: {
                money: purchase.amountPaid,
                milesUsed: purchase.milesUsed,
                milesEarned: purchase.milesEarned
            }
        });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: "Erro ao cancelar compra.", error: error.message });
    }
});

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

app.post("/amadeus/quote", tokenValidated, async (req, res) => {
    try {
        const { origin, destination, departureDate, returnDate, adults } = req.body;

        if (!origin || !destination || !departureDate) {
            return res.status(400).json({ 
                message: "Parâmetros obrigatórios: origin, destination, departureDate" 
            });
        }

        const quote = await amadeusService.getPackageQuote({
            origin,
            destination,
            departureDate,
            returnDate: returnDate || null,
            adults: parseInt(adults) || 1,
        });

        return res.status(200).json(quote);
    } catch (error) {
        console.error("Erro ao buscar cotação:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar cotação", 
            error: error.message 
        });
    }
});

app.post("/amadeus/flights", tokenValidated, async (req, res) => {
    try {
        const { origin, destination, departureDate, returnDate, adults } = req.body;

        if (!origin || !destination || !departureDate) {
            return res.status(400).json({ 
                message: "Parâmetros obrigatórios: origin, destination, departureDate" 
            });
        }

        const flights = await amadeusService.searchFlightOffers({
            origin,
            destination,
            departureDate,
            returnDate: returnDate || null,
            adults: parseInt(adults) || 1,
        });

        return res.status(200).json(flights);
    } catch (error) {
        console.error("Erro ao buscar voos:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar voos", 
            error: error.message 
        });
    }
});

app.post("/amadeus/hotels", tokenValidated, async (req, res) => {
    try {
        const { cityCode } = req.body;

        if (!cityCode) {
            return res.status(400).json({ 
                message: "Parâmetro obrigatório: cityCode" 
            });
        }

        const hotels = await amadeusService.searchHotelsByCity({ cityCode });

        return res.status(200).json(hotels);
    } catch (error) {
        console.error("Erro ao buscar hotéis:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar hotéis", 
            error: error.message 
        });
    }
});

app.post("/amadeus/hotel-offers", tokenValidated, async (req, res) => {
    try {
        const { hotelIds, checkInDate, checkOutDate, adults } = req.body;

        if (!hotelIds || !checkInDate || !checkOutDate) {
            return res.status(400).json({ 
                message: "Parâmetros obrigatórios: hotelIds, checkInDate, checkOutDate" 
            });
        }

        const offers = await amadeusService.searchHotelOffers({
            hotelIds: Array.isArray(hotelIds) ? hotelIds : [hotelIds],
            checkInDate,
            checkOutDate,
            adults: parseInt(adults) || 1,
        });

        return res.status(200).json(offers);
    } catch (error) {
        console.error("Erro ao buscar ofertas de hotéis:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar ofertas de hotéis", 
            error: error.message 
        });
    }
});

app.post("/amadeus/calculate-payment", tokenValidated, async (req, res) => {
    try {
        const userId = req.user.id;
        const { totalPrice, milesToUse } = req.body;

        if (!totalPrice || milesToUse === undefined) {
            return res.status(400).json({ 
                message: "Parâmetros obrigatórios: totalPrice, milesToUse" 
            });
        }

        const carteira = await db.carteira.findOne({ where: { userId } });
        if (!carteira) {
            return res.status(404).json({ message: "Carteira não encontrada" });
        }

        const payment = amadeusService.calculateMixedPayment(
            parseFloat(totalPrice),
            parseInt(milesToUse),
            carteira.saldoMilhas
        );

        return res.status(200).json(payment);
    } catch (error) {
        console.error("Erro ao calcular pagamento:", error);
        return res.status(500).json({ 
            message: "Erro ao calcular pagamento", 
            error: error.message 
        });
    }
});

app.get("/mock/packages", tokenValidated, async (req, res) => {
    try {
        const packages = await mockApiService.getAllPackages();
        return res.status(200).json(packages);
    } catch (error) {
        console.error("Erro ao buscar pacotes mock:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar pacotes mock", 
            error: error.message 
        });
    }
});

app.get("/mock/packages/random", tokenValidated, async (req, res) => {
    try {
        const { count } = req.query;
        const packages = await mockApiService.getRandomPackages(parseInt(count) || 5);
        return res.status(200).json(packages);
    } catch (error) {
        console.error("Erro ao buscar pacotes aleatórios:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar pacotes aleatórios", 
            error: error.message 
        });
    }
});

app.get("/mock/packages/:id", tokenValidated, async (req, res) => {
    try {
        const { id } = req.params;
        const packageItem = await mockApiService.getPackageById(id);
        
        if (!packageItem) {
            return res.status(404).json({ message: "Pacote não encontrado" });
        }
        
        return res.status(200).json(packageItem);
    } catch (error) {
        console.error("Erro ao buscar pacote:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar pacote", 
            error: error.message 
        });
    }
});

app.get("/mock/packages/search/:query", tokenValidated, async (req, res) => {
    try {
        const { query } = req.params;
        const packages = await mockApiService.searchPackages(query);
        return res.status(200).json(packages);
    } catch (error) {
        console.error("Erro ao buscar pacotes:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar pacotes", 
            error: error.message 
        });
    }
});

app.get("/mock/packages/price/:min/:max", tokenValidated, async (req, res) => {
    try {
        const { min, max } = req.params;
        const packages = await mockApiService.getPackagesByPriceRange(
            parseFloat(min), 
            parseFloat(max)
        );
        return res.status(200).json(packages);
    } catch (error) {
        console.error("Erro ao buscar pacotes por preço:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar pacotes por preço", 
            error: error.message 
        });
    }
});

app.post("/mock/packages/purchase", tokenValidated, async (req, res) => {
    const userId = req.user.id;
    const { destination, price, paymentMethod, milesToUse } = req.body;

    const t = await db.sequelize.transaction();

    try {
        if (!destination || !price) {
            await t.rollback();
            return res.status(400).json({ message: "Dados do pacote incompletos." });
        }

        const carteira = await db.carteira.findOne({ where: { userId }, transaction: t });
        let moneyToPay = parseFloat(price);
        let milesToPay = 0;
        let milesEarned = 0;

        if (paymentMethod === 'miles') {
            milesToPay = moneyToPay * 10;
            if (carteira.saldoMilhas < milesToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Milhas insuficientes." });
            }
            moneyToPay = 0;
        } else if (paymentMethod === 'both') {
            milesToPay = parseFloat(milesToUse) || 0;
            if (carteira.saldoMilhas < milesToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Milhas insuficientes." });
            }
            moneyToPay = price - (milesToPay / 10);
            if (carteira.saldoDinheiro < moneyToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Saldo em dinheiro insuficiente." });
            }
        } else {
            if (carteira.saldoDinheiro < moneyToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Saldo em dinheiro insuficiente." });
            }
            milesEarned = moneyToPay;
        }

        carteira.saldoDinheiro -= moneyToPay;
        carteira.saldoMilhas -= milesToPay;
        carteira.saldoMilhas += milesEarned;
        await carteira.save({ transaction: t });

        await db.transaction.create({
            userId,
            tipo: 'COMPRA',
            valor: price,
            descricao: `Compra do pacote: ${destination}`
        }, { transaction: t });

        await db.purchaseHistory.create({
            userId,
            packageId: 0,
            destination: destination,
            amountPaid: moneyToPay,
            milesUsed: milesToPay,
            milesEarned: milesEarned,
        }, { transaction: t });

        await t.commit();
        res.status(200).json({ message: "Compra realizada com sucesso!" });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: "Erro ao processar a compra.", error: error.message });
    }
});

app.get("/amadeus/packages", tokenValidated, async (req, res) => {
    try {
        const { origin, maxResults } = req.query;

        const packages = await amadeusService.getReadyPackages({
            origin: origin || "GRU",
            maxResults: parseInt(maxResults) || 10,
        });

        return res.status(200).json(packages);
    } catch (error) {
        console.error("Erro ao buscar pacotes prontos:", error);
        return res.status(500).json({ 
            message: "Erro ao buscar pacotes prontos", 
            error: error.message 
        });
    }
});

app.post("/amadeus/purchase", tokenValidated, async (req, res) => {
    const userId = req.user.id;
    const { 
        destination, 
        totalPrice, 
        paymentMethod, 
        milesToUse,
        flightPrice,
        hotelPrice 
    } = req.body;

    const t = await db.sequelize.transaction();

    try {
        if (!destination || !totalPrice || !paymentMethod) {
            await t.rollback();
            return res.status(400).json({ 
                message: "Parâmetros obrigatórios: destination, totalPrice, paymentMethod" 
            });
        }

        const carteira = await db.carteira.findOne({ where: { userId }, transaction: t });
        if (!carteira) {
            await t.rollback();
            return res.status(404).json({ message: "Carteira não encontrada" });
        }

        let moneyToPay = parseFloat(totalPrice);
        let milesToPay = 0;
        let milesEarned = 0;

        if (paymentMethod === 'miles') {
            milesToPay = amadeusService.convertToMiles(moneyToPay);
            if (carteira.saldoMilhas < milesToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Milhas insuficientes." });
            }
            moneyToPay = 0;
        } else if (paymentMethod === 'both') {
            milesToPay = parseInt(milesToUse) || 0;
            if (carteira.saldoMilhas < milesToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Milhas insuficientes." });
            }
            moneyToPay = totalPrice - amadeusService.convertToCurrency(milesToPay);
            if (carteira.saldoDinheiro < moneyToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Saldo em dinheiro insuficiente." });
            }
            milesEarned = Math.round(moneyToPay);
        } else { 
            if (carteira.saldoDinheiro < moneyToPay) {
                await t.rollback();
                return res.status(400).json({ message: "Saldo em dinheiro insuficiente." });
            }
            milesEarned = Math.round(moneyToPay);
        }

        carteira.saldoDinheiro -= moneyToPay;
        carteira.saldoMilhas -= milesToPay;
        carteira.saldoMilhas += milesEarned;
        await carteira.save({ transaction: t });

        await db.transaction.create({
            userId,
            tipo: 'COMPRA_EXTERNA',
            valor: totalPrice,
            descricao: `Compra de pacote externo: ${destination}`
        }, { transaction: t });

        await db.purchaseHistory.create({
            userId,
            packageId: null, 
            destination,
            amountPaid: moneyToPay,
            milesUsed: milesToPay,
            milesEarned: milesEarned,
        }, { transaction: t });

        await t.commit();
        
        return res.status(200).json({ 
            message: "Compra realizada com sucesso!",
            details: {
                moneyPaid: moneyToPay,
                milesUsed: milesToPay,
                milesEarned: milesEarned,
                newBalance: {
                    money: carteira.saldoDinheiro,
                    miles: carteira.saldoMilhas
                }
            }
        });

    } catch (error) {
        await t.rollback();
        console.error("Erro ao processar compra:", error);
        return res.status(500).json({ 
            message: "Erro ao processar a compra.", 
            error: error.message 
        });
    }
});

