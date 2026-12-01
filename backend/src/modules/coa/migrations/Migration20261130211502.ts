import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261130211502 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "coa_certificate" add column if not exists "identity" text not null default 'Confirmed', add column if not exists "specification" text not null default '≥ 99.0 %';`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "coa_certificate" drop column if exists "identity", drop column if exists "specification";`);
  }

}
