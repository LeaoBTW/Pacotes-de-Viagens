const packageModel = (sequelize, DataTypes) => {
  const Package = sequelize.define("package", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    destination: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    price: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    image: {
        type: DataTypes.STRING,
        allowNull: true,
    }
  });

  return Package;
};

export default packageModel;
