import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261130211612 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "inbox_subscriber" drop constraint if exists "inbox_subscriber_unsubscribe_token_unique";`);
    this.addSql(`alter table if exists "inbox_subscriber" drop constraint if exists "inbox_subscriber_email_unique";`);
    this.addSql(`create table if not exists "inbox_contact_message" ("id" text not null, "name" text not null, "email" text not null, "subject" text not null, "order_number" text null, "message" text not null, "status" text check ("status" in ('new', 'read', 'archived')) not null default 'new', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "inbox_contact_message_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_inbox_contact_message_deleted_at" ON "inbox_contact_message" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "inbox_subscriber" ("id" text not null, "email" text not null, "source" text not null default 'footer', "unsubscribe_token" text not null, "unsubscribed_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "inbox_subscriber_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_inbox_subscriber_email_unique" ON "inbox_subscriber" ("email") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_inbox_subscriber_unsubscribe_token_unique" ON "inbox_subscriber" ("unsubscribe_token") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_inbox_subscriber_deleted_at" ON "inbox_subscriber" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "inbox_contact_message" cascade;`);

    this.addSql(`drop table if exists "inbox_subscriber" cascade;`);
  }

}
