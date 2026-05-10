import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

export type ChatSuggestion = {
  menuItemId: string;
  offerId?: string;
  name: string;
  priceCents: number;
  currency: string;
  available: boolean;
  reason: string;
  rank: number;
};

export type ToolCallRecord = {
  name: string;
  arguments: Record<string, unknown>;
  resultCount: number;
};

@Entity({ name: "chat_logs" })
export class ChatLogEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "session_id", type: "varchar", length: 128 })
  sessionId!: string;

  @Column({ name: "customer_id", type: "varchar", length: 64, nullable: true })
  customerId!: string | null;

  @Column({ name: "restaurant_id", type: "varchar", length: 64 })
  restaurantId!: string;

  @Column({ name: "user_message", type: "text" })
  userMessage!: string;

  @Column({ name: "detected_intent", type: "varchar", length: 80, nullable: true })
  detectedIntent!: string | null;

  @Column({ name: "intent_category", type: "varchar", length: 80, nullable: true })
  intentCategory!: string | null;

  @Column({ name: "requested_item_name", type: "varchar", length: 160, nullable: true })
  requestedItemName!: string | null;

  @Column({ name: "requested_ingredients", type: "simple-json", default: "[]" })
  requestedIngredients!: string[];

  @Column({ name: "unavailable_request", type: "boolean", default: false })
  unavailableRequest!: boolean;

  @Column({ name: "unavailable_reason", type: "varchar", length: 120, nullable: true })
  unavailableReason!: string | null;

  @Column({ name: "system_instruction_hash", type: "varchar", length: 128 })
  systemInstructionHash!: string;

  @Column({ name: "tool_calls", type: "simple-json", default: "[]" })
  toolCalls!: ToolCallRecord[];

  @Column({ name: "suggestions", type: "simple-json", default: "[]" })
  suggestions!: ChatSuggestion[];

  @Column({ name: "ai_response", type: "text" })
  aiResponse!: string;

  @Column({ name: "converted_menu_item_ids", type: "simple-json", default: "[]" })
  convertedMenuItemIds!: string[];

  @Column({ name: "error_code", type: "varchar", length: 64, nullable: true })
  errorCode!: string | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;
}
