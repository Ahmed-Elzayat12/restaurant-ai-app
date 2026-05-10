import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";
import { MenuEntity } from "./menu.entity.js";

@Entity({ name: "offers" })
export class OfferEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 160 })
  title!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({ name: "menu_item_id", type: "uuid", nullable: true })
  menuItemId!: string | null;

  @Column({ type: "varchar", length: 80, nullable: true })
  category!: string | null;

  @Column({ name: "discount_type", type: "varchar", length: 24 })
  discountType!: "percentage" | "fixed" | "bundle" | "message_only";

  @Column({ name: "discount_value", type: "integer", nullable: true })
  discountValue!: number | null;

  @Column({ name: "starts_at", type: "timestamptz" })
  startsAt!: Date;

  @Column({ name: "ends_at", type: "timestamptz" })
  endsAt!: Date;

  @Column({ name: "is_active", type: "boolean", default: false })
  isActive!: boolean;

  @Column({ name: "restaurant_id", type: "varchar", length: 64 })
  restaurantId!: string;

  @ManyToOne(() => MenuEntity, (menuItem) => menuItem.offers, { nullable: true })
  @JoinColumn({ name: "menu_item_id" })
  menuItem!: MenuEntity | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
