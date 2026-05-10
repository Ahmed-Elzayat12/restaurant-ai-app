import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../config/env.js";
import { ChatLogEntity } from "./entities/chat-log.entity.js";
import { MenuEntity } from "./entities/menu.entity.js";
import { OfferEntity } from "./entities/offer.entity.js";
import { OperationalAdviceEntity } from "./entities/operational-advice.entity.js";
import { OrderEntity } from "./entities/order.entity.js";

export const AppDataSource = new DataSource({
  type: "postgres",
  url: env.DATABASE_URL,
  synchronize: false,
  logging: false,
  entities: [
    MenuEntity,
    OfferEntity,
    OrderEntity,
    ChatLogEntity,
    OperationalAdviceEntity
  ],
  migrations: ["src/database/migrations/*.ts"]
});
