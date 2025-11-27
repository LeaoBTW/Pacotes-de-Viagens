import bcrypt from "bcrypt";

const userModel = (sequelize, DataTypes) => {
  const user = sequelize.define("user", {
    id:{
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    googleId: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
    },
    githubId: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: false,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true,
    },
     perfil: {
      type: DataTypes.ENUM('CLIENTE', 'AGENTE'),
      allowNull: false,
      defaultValue: 'CLIENTE',
    },
    saldoDinheiro: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
    },
    saldoMilhas: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
    },
  });

  user.beforeCreate(async (user, options) => {
    if (user.password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }
  });

  user.beforeUpdate(async (user, options) => {
    if (user.changed('password')) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }
  });

  user.prototype.validPassword = async function(password){
    if (!this.password) return false;
    return await bcrypt.compare(password, this.password);
  };

  return user;
};

export default userModel;