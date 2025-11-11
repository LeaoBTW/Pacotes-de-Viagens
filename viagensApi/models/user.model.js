import bcrypt from "bcrypt";

const userModel = (sequelize, DataTypes) => {
  const user = sequelize.define("user", {
    id:{
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncremente: true,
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
      allowNull: false,
    },
     perfil: {
      type: DataTypes.ENUM('CLIENTE', 'AGENTE'),
      allowNull: false,
    },
    saldoDinheiro: {
        type: DataTypes.DOUBLE,
        allowNull: false,
    },
    saldoMilhas: {
        type: DataTypes.DOUBLE,
        allowNull: false,
    },
  });

  user.prototype.validPassword = function(password){
    return bcrypt.compare(password, this.password);
  };

  return user;
};

export default userModel;