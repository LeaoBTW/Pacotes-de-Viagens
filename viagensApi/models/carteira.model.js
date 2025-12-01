const carteiraModel = (sequelize, DataTypes) => {
  const Carteira = sequelize.define("carteira", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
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

  Carteira.associate = (models) => {
    Carteira.belongsTo(models.user, {
      foreignKey: {
        allowNull: false,
      },
    });
  };

  return Carteira;
};

export default carteiraModel;
