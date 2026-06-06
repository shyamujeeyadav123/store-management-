import { QueryTypes } from "sequelize";
import sequelize from "./database.js";
import env from "./env.js";

const tableExists = async (tableName) => {
  const [rows] = await sequelize.query(
    `SELECT COUNT(*) AS count
     FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :tableName`,
    {
      replacements: { tableName },
      type: QueryTypes.SELECT,
    }
  );

  return Number(rows.count) > 0;
};

const columnExists = (columns, columnName) =>
  Object.prototype.hasOwnProperty.call(columns, columnName);

const needsVarcharLength = (column, length) =>
  column && !new RegExp(`^VARCHAR\\(${length}\\)$`, "i").test(column.type);

const needsCurrentTimestampDefault = (column) =>
  column &&
  (column.allowNull ||
    !column.defaultValue ||
    String(column.defaultValue).toUpperCase() !== "CURRENT_TIMESTAMP");

const hasLegacyRoleEnum = (column) =>
  column && /superadmin|normalUser|storeOwner/.test(column.type);

const normalizeLegacyUsersTable = async (queryInterface) => {
  if (!(await tableExists("users"))) return;

  let columns = await queryInterface.describeTable("users");

  await sequelize.transaction(async (transaction) => {
    if (columnExists(columns, "createdAt") && !columnExists(columns, "created_at")) {
      await sequelize.query(
        "ALTER TABLE `users` CHANGE `createdAt` `created_at` DATETIME NULL DEFAULT CURRENT_TIMESTAMP",
        { transaction }
      );
    }

    columns = await queryInterface.describeTable("users", { transaction });

    if (!columnExists(columns, "updated_at")) {
      await sequelize.query(
        "ALTER TABLE `users` ADD `updated_at` DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
        { transaction }
      );
    }

    columns = await queryInterface.describeTable("users", { transaction });

    if (needsCurrentTimestampDefault(columns.created_at)) {
      await sequelize.query(
        "UPDATE `users` SET `created_at` = CURRENT_TIMESTAMP WHERE `created_at` IS NULL",
        { transaction }
      );
      await sequelize.query(
        "ALTER TABLE `users` MODIFY `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP",
        { transaction }
      );
    }

    if (needsCurrentTimestampDefault(columns.updated_at)) {
      await sequelize.query(
        "UPDATE `users` SET `updated_at` = `created_at` WHERE `updated_at` IS NULL",
        { transaction }
      );
      await sequelize.query(
        "ALTER TABLE `users` MODIFY `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
        { transaction }
      );
    }

    if (needsVarcharLength(columns.email, 255)) {
      await sequelize.query(
        "ALTER TABLE `users` MODIFY `email` VARCHAR(255) NOT NULL",
        { transaction }
      );
    }

    if (hasLegacyRoleEnum(columns.role)) {
      await sequelize.query(
        "ALTER TABLE `users` MODIFY `role` ENUM('superadmin','normalUser','storeOwner','SYSTEM_ADMIN','NORMAL_USER','STORE_OWNER') NOT NULL DEFAULT 'NORMAL_USER'",
        { transaction }
      );
      await sequelize.query(
        `UPDATE \`users\`
         SET \`role\` = CASE \`role\`
           WHEN 'superadmin' THEN 'SYSTEM_ADMIN'
           WHEN 'normalUser' THEN 'NORMAL_USER'
           WHEN 'storeOwner' THEN 'STORE_OWNER'
           ELSE \`role\`
         END`,
        { transaction }
      );
      await sequelize.query(
        "ALTER TABLE `users` MODIFY `role` ENUM('SYSTEM_ADMIN','NORMAL_USER','STORE_OWNER') NOT NULL DEFAULT 'NORMAL_USER'",
        { transaction }
      );
    }
  });
};

export const runStartupMigrations = async () => {
  if (env.nodeEnv === "test" || sequelize.getDialect() !== "mysql") return;

  const queryInterface = sequelize.getQueryInterface();
  await normalizeLegacyUsersTable(queryInterface);
};
