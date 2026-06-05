import { DataTypes, Model } from "sequelize";
import sequelize from "../config/database.js";
import { RATING_MAX, RATING_MIN } from "../utils/constants.js";

class Rating extends Model {}

Rating.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    store_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: {
          args: [RATING_MIN],
          msg: `Rating must be at least ${RATING_MIN}`,
        },
        max: {
          args: [RATING_MAX],
          msg: `Rating must be at most ${RATING_MAX}`,
        },
      },
    },
  },
  {
    sequelize,
    modelName: "Rating",
    tableName: "ratings",
    indexes: [
      {
        unique: true,
        fields: ["user_id", "store_id"],
        name: "unique_user_store_rating",
      },
    ],
  }
);

export default Rating;
