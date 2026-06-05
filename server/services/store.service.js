import { Op, literal } from "sequelize";
import { Store, User, Rating } from "../models/index.js";
import { parsePagination, parseSort } from "../utils/query.js";

/**
 * List stores for a normal user, including the average rating
 * and the rating submitted by the requesting user (if any).
 */
export const listStoresForUser = async (query, userId) => {
  const { page, limit, offset } = parsePagination(query);
  const [sortField, sortOrder] = parseSort(query, ["name", "address", "created_at"], "name");

  const where = {};
  if (query.search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${query.search}%` } },
      { address: { [Op.like]: `%${query.search}%` } },
    ];
  }

  const { count, rows } = await Store.findAndCountAll({
    where,
    attributes: {
      include: [
        [
          literal(
            "(SELECT COALESCE(AVG(r.rating), 0) FROM ratings AS r WHERE r.store_id = `Store`.`id`)"
          ),
          "averageRating",
        ],
      ],
    },
    include: [
      {
        model: Rating,
        as: "ratings",
        where: { user_id: userId },
        required: false,
        attributes: ["id", "rating"],
      },
      { model: User, as: "owner", attributes: ["id", "name"] },
    ],
    order: [[sortField, sortOrder]],
    limit,
    offset,
    subQuery: false,
  });

  const formatted = rows.map((row) => {
    const json = row.toJSON();
    const userRatingRecord = json.ratings?.[0] || null;
    return {
      id: json.id,
      name: json.name,
      email: json.email,
      address: json.address,
      owner: json.owner || null,
      averageRating: json.averageRating
        ? Number(parseFloat(json.averageRating).toFixed(2))
        : 0,
      userRating: userRatingRecord ? userRatingRecord.rating : null,
      userRatingId: userRatingRecord ? userRatingRecord.id : null,
    };
  });

  return { count, rows: formatted, page, limit };
};
