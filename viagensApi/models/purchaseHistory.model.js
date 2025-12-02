const purchaseHistoryModel = (sequelize, DataTypes) => {
    const PurchaseHistory = sequelize.define("purchase_history", {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      packageId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      destination: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      amountPaid: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      milesUsed: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      milesEarned: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'ATIVA',
      },
    });
  
    PurchaseHistory.associate = (models) => {
        PurchaseHistory.belongsTo(models.user, {
        foreignKey: {
          allowNull: false,
        },
      });
    };
  
    return PurchaseHistory;
  };
  
  export default purchaseHistoryModel;
  