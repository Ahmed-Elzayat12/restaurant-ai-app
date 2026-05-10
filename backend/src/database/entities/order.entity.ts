import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";

export type OrderItem = {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  sourceChatLogId?: string;
};

@Entity({ name: "orders" })
export class OrderEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "customer_id", type: "varchar", length: 64, nullable: true })
  customerId!: string | null;

  @Column({ name: "session_id", type: "varchar", length: 128 })
  sessionId!: string;

  @Column({ name: "restaurant_id", type: "varchar", length: 64 })
  restaurantId!: string;

  @Column({ type: "varchar", length: 24 })
  status!: "cart" | "placed" | "cancelled";

  @Column({ type: "simple-json" })
  items!: OrderItem[];

  @Column({ name: "subtotal_cents", type: "integer" })
  subtotalCents!: number;

  @Column({ type: "varchar", length: 3, default: "USD" })
  currency!: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
