import type { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRestaurantAiCore001CreateRestaurantAiCore implements MigrationInterface {
  name = "CreateRestaurantAiCore001CreateRestaurantAiCore";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(160) NOT NULL,
        description text,
        category varchar(80) NOT NULL,
        ingredients jsonb NOT NULL,
        dietary_tags jsonb NOT NULL DEFAULT '[]',
        allergen_tags jsonb NOT NULL DEFAULT '[]',
        price_cents integer NOT NULL,
        currency varchar(3) NOT NULL DEFAULT 'USD',
        is_available boolean NOT NULL DEFAULT true,
        margin_priority varchar(16) NOT NULL,
        active_from timestamptz,
        active_until timestamptz,
        restaurant_id varchar(64) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS offers (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        title varchar(160) NOT NULL,
        description text,
        menu_item_id uuid REFERENCES menu_items(id) ON DELETE SET NULL,
        category varchar(80),
        discount_type varchar(24) NOT NULL,
        discount_value integer,
        starts_at timestamptz NOT NULL,
        ends_at timestamptz NOT NULL,
        is_active boolean NOT NULL DEFAULT false,
        restaurant_id varchar(64) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_id varchar(64),
        session_id varchar(128) NOT NULL,
        restaurant_id varchar(64) NOT NULL,
        status varchar(24) NOT NULL,
        items jsonb NOT NULL,
        subtotal_cents integer NOT NULL,
        currency varchar(3) NOT NULL DEFAULT 'USD',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS chat_logs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        session_id varchar(128) NOT NULL,
        customer_id varchar(64),
        restaurant_id varchar(64) NOT NULL,
        user_message text NOT NULL,
        detected_intent varchar(80),
        intent_category varchar(80),
        requested_item_name varchar(160),
        requested_ingredients jsonb NOT NULL DEFAULT '[]',
        unavailable_request boolean NOT NULL DEFAULT false,
        unavailable_reason varchar(120),
        system_instruction_hash varchar(128) NOT NULL,
        tool_calls jsonb NOT NULL DEFAULT '[]',
        suggestions jsonb NOT NULL DEFAULT '[]',
        ai_response text NOT NULL,
        converted_menu_item_ids jsonb NOT NULL DEFAULT '[]',
        error_code varchar(64),
        created_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS operational_advice (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        restaurant_id varchar(64) NOT NULL,
        period_start timestamptz NOT NULL,
        period_end timestamptz NOT NULL,
        summary text NOT NULL,
        recommended_actions jsonb NOT NULL,
        source_metric_snapshot jsonb NOT NULL,
        status varchar(24) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        reviewed_at timestamptz
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS operational_advice;`);
    await queryRunner.query(`DROP TABLE IF EXISTS chat_logs;`);
    await queryRunner.query(`DROP TABLE IF EXISTS orders;`);
    await queryRunner.query(`DROP TABLE IF EXISTS offers;`);
    await queryRunner.query(`DROP TABLE IF EXISTS menu_items;`);
  }
}
