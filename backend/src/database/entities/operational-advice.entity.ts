import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn
} from "typeorm";

@Entity({ name: "operational_advice" })
export class OperationalAdviceEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "restaurant_id", type: "varchar", length: 64 })
  restaurantId!: string;

  @Column({ name: "period_start", type: "timestamptz" })
  periodStart!: Date;

  @Column({ name: "period_end", type: "timestamptz" })
  periodEnd!: Date;

  @Column({ type: "text" })
  summary!: string;

  @Column({ name: "recommended_actions", type: "simple-json" })
  recommendedActions!: string[];

  @Column({ name: "source_metric_snapshot", type: "simple-json" })
  sourceMetricSnapshot!: Record<string, unknown>;

  @Column({ type: "varchar", length: 24 })
  status!: "generated" | "reviewed" | "archived";

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @Column({ name: "reviewed_at", type: "timestamptz", nullable: true })
  reviewedAt!: Date | null;
}
