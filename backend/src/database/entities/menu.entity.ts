import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";
import { OfferEntity } from "./offer.entity.js";

@Entity({ name: "menu_items" })
export class MenuEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 160 })
  name!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({ type: "varchar", length: 80 })
  category!: string;

  @Column({ type: "simple-json" })
  ingredients!: string[];

  @Column({ name: "dietary_tags", type: "simple-json", default: "[]" })
  dietaryTags!: string[];

  @Column({ name: "allergen_tags", type: "simple-json", default: "[]" })
  allergenTags!: string[];

  @Column({ name: "price_cents", type: "integer" })
  priceCents!: number;

  @Column({ type: "varchar", length: 3, default: "USD" })
  currency!: string;

  @Column({ name: "is_available", type: "boolean", default: true })
  isAvailable!: boolean;

  @Column({ name: "margin_priority", type: "varchar", length: 16 })
  marginPriority!: "low" | "medium" | "high";

  @Column({ name: "active_from", type: "timestamptz", nullable: true })
  activeFrom!: Date | null;

  @Column({ name: "active_until", type: "timestamptz", nullable: true })
  activeUntil!: Date | null;

  @Column({ name: "restaurant_id", type: "varchar", length: 64 })
  restaurantId!: string;

  @OneToMany(() => OfferEntity, (offer) => offer.menuItem)
  offers!: OfferEntity[];

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
