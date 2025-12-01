import { Sequelize } from "sequelize";
import dbConfig from "../config/database.js";
import userModel from "./user.model.js";
import carteiraModel from "./carteira.model.js";
import transactionModel from "./transaction.model.js";
import packageModel from "./package.model.js";
import purchaseHistoryModel from "./purchaseHistory.model.js";

const sequelize = new Sequelize({
  dialect: dbConfig.dialect,
  storage: dbConfig.storage,
  logging: dbConfig.logging,
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.user = userModel(sequelize, Sequelize.DataTypes);
db.carteira = carteiraModel(sequelize, Sequelize.DataTypes);
db.transaction = transactionModel(sequelize, Sequelize.DataTypes);
db.package = packageModel(sequelize, Sequelize.DataTypes);
db.purchaseHistory = purchaseHistoryModel(sequelize, Sequelize.DataTypes);

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.user.afterCreate(async (user) => {
  await db.carteira.create({ userId: user.id });
});

export default db;


