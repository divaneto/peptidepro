import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261130200641 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "coa_certificate" drop constraint if exists "coa_certificate_lot_key_unique";`);
    this.addSql(`create table if not exists "coa_certificate" ("id" text not null, "lot_number" text not null, "lot_key" text not null, "product_title" text not null, "product_handle" text null, "purity" text null, "method" text not null default 'RP-HPLC / MS', "lab" text not null default 'Independent laboratory', "issued_at" timestamptz null, "document_url" text null, "status" text check ("status" in ('pending', 'released', 'withdrawn')) not null default 'released', "notes" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "coa_certificate_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_coa_certificate_lot_key_unique" ON "coa_certificate" ("lot_key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_coa_certificate_deleted_at" ON "coa_certificate" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "coa_certificate" cascade;`);
  }

}
