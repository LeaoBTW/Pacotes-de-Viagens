import { Sequelize } from "sequelize";
import dbConfig from "../config/database.js";
import  userModel  from "./user.model.js";

const sequelize = new Sequelize({
    dialect: dbConfig.dialect,
    storage: dbConfig.storage,
    // logging: dbConfig.logging ,
});

const db = {};

db.Sequelize = Sequelize;
db.Sequelize = sequelize;

db.user = userModel(sequelize, Sequelize.DataTypes);


export default db;

