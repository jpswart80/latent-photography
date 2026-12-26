import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`_galleries_v_version_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`image_id\` integer,
  	\`shape\` text DEFAULT 'original',
  	\`_uuid\` text,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_galleries_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_photos_order_idx\` ON \`_galleries_v_version_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_photos_parent_id_idx\` ON \`_galleries_v_version_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_photos_image_idx\` ON \`_galleries_v_version_photos\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`_galleries_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version__order\` text,
  	\`version_title\` text,
  	\`version_slug\` text,
  	\`version_category\` text,
  	\`version_date\` text,
  	\`version_cover_id\` integer,
  	\`version_preview_small_id\` integer,
  	\`version_preview_large_id\` integer,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`galleries\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_preview_small_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_preview_large_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_galleries_v_parent_idx\` ON \`_galleries_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_version__order_idx\` ON \`_galleries_v\` (\`version__order\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_version_slug_idx\` ON \`_galleries_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_version_cover_idx\` ON \`_galleries_v\` (\`version_cover_id\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_version_preview_small_idx\` ON \`_galleries_v\` (\`version_preview_small_id\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_version_preview_large_idx\` ON \`_galleries_v\` (\`version_preview_large_id\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_version_updated_at_idx\` ON \`_galleries_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_version_created_at_idx\` ON \`_galleries_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_version_version__status_idx\` ON \`_galleries_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_created_at_idx\` ON \`_galleries_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_updated_at_idx\` ON \`_galleries_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_latest_idx\` ON \`_galleries_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_galleries_v_autosave_idx\` ON \`_galleries_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_home_v_version_studio_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_home_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_version_studio_paragraphs_order_idx\` ON \`_home_v_version_studio_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_studio_paragraphs_parent_id_idx\` ON \`_home_v_version_studio_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_home_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_intro_heading\` text,
  	\`version_intro_line\` text,
  	\`version_featured_id\` integer,
  	\`version_studio_label\` text DEFAULT 'THE STUDIO',
  	\`version_studio_heading\` text,
  	\`version_studio_photo_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_featured_id\`) REFERENCES \`galleries\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_studio_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_version_version_featured_idx\` ON \`_home_v\` (\`version_featured_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_version_studio_photo_idx\` ON \`_home_v\` (\`version_studio_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_version__status_idx\` ON \`_home_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_created_at_idx\` ON \`_home_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_updated_at_idx\` ON \`_home_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_latest_idx\` ON \`_home_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_autosave_idx\` ON \`_home_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_home_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_home_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_rels_order_idx\` ON \`_home_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_rels_parent_idx\` ON \`_home_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_rels_path_idx\` ON \`_home_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_rels_media_id_idx\` ON \`_home_v_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`_pricing_v_version_sections_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`price\` text,
  	\`note\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pricing_v_version_sections\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pricing_v_version_sections_items_order_idx\` ON \`_pricing_v_version_sections_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pricing_v_version_sections_items_parent_id_idx\` ON \`_pricing_v_version_sections_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_pricing_v_version_sections\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pricing_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pricing_v_version_sections_order_idx\` ON \`_pricing_v_version_sections\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pricing_v_version_sections_parent_id_idx\` ON \`_pricing_v_version_sections\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_pricing_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text DEFAULT 'Every shoot, one rate.',
  	\`version_photo_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_pricing_v_version_version_photo_idx\` ON \`_pricing_v\` (\`version_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_pricing_v_version_version__status_idx\` ON \`_pricing_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_pricing_v_created_at_idx\` ON \`_pricing_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_pricing_v_updated_at_idx\` ON \`_pricing_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_pricing_v_latest_idx\` ON \`_pricing_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_pricing_v_autosave_idx\` ON \`_pricing_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_site_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_whatsapp\` text DEFAULT '27679140539',
  	\`version_phone_display\` text DEFAULT '067 914 0539',
  	\`version_phone_tel\` text DEFAULT '+27679140539',
  	\`version_address\` text DEFAULT 'Johannesburg, South Africa',
  	\`version_instagram\` text,
  	\`version_terms_url\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer
  );
  `)
  await db.run(sql`CREATE INDEX \`_site_v_version_version__status_idx\` ON \`_site_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_site_v_created_at_idx\` ON \`_site_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_v_updated_at_idx\` ON \`_site_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_v_latest_idx\` ON \`_site_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_site_v_autosave_idx\` ON \`_site_v\` (\`autosave\`);`)
  // Rebuilding a table drops it, and if foreign keys are enforced that also deletes or
  // clears the rows that point at it. PRAGMA foreign_keys is ignored inside the migration's
  // transaction, so keep a copy of those rows and put them back after the rebuilds.
  await db.run(sql`CREATE TABLE \`__bak_galleries_photos\` AS SELECT "_order", "_parent_id", "id", "image_id", "shape" FROM \`galleries_photos\`;`)
  await db.run(sql`CREATE TABLE \`__bak_payload_locked_documents_rels\` AS SELECT "id", "order", "parent_id", "path", "galleries_id", "media_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`CREATE TABLE \`__bak_home_studio_paragraphs\` AS SELECT "_order", "_parent_id", "id", "text" FROM \`home_studio_paragraphs\`;`)
  await db.run(sql`CREATE TABLE \`__bak_home_rels\` AS SELECT "id", "order", "parent_id", "path", "media_id" FROM \`home_rels\`;`)
  await db.run(sql`CREATE TABLE \`__bak_pricing_sections_items\` AS SELECT "_order", "_parent_id", "id", "name", "price", "note" FROM \`pricing_sections_items\`;`)
  await db.run(sql`CREATE TABLE \`__bak_pricing_sections\` AS SELECT "_order", "_parent_id", "id", "label" FROM \`pricing_sections\`;`)
  await db.run(sql`CREATE TABLE \`__bak_home_featured\` AS SELECT "id", "featured_id" FROM \`home\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_galleries_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`image_id\` integer,
  	\`shape\` text DEFAULT 'original',
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`galleries\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_galleries_photos\`("_order", "_parent_id", "id", "image_id", "shape") SELECT "_order", "_parent_id", "id", "image_id", "shape" FROM \`galleries_photos\`;`)
  await db.run(sql`DROP TABLE \`galleries_photos\`;`)
  await db.run(sql`ALTER TABLE \`__new_galleries_photos\` RENAME TO \`galleries_photos\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`galleries_photos_order_idx\` ON \`galleries_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`galleries_photos_parent_id_idx\` ON \`galleries_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`galleries_photos_image_idx\` ON \`galleries_photos\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_galleries\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_order\` text,
  	\`title\` text,
  	\`slug\` text,
  	\`category\` text,
  	\`date\` text,
  	\`cover_id\` integer,
  	\`preview_small_id\` integer,
  	\`preview_large_id\` integer,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`preview_small_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`preview_large_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_galleries\`("id", "_order", "title", "slug", "category", "date", "cover_id", "preview_small_id", "preview_large_id", "updated_at", "created_at", "_status") SELECT "id", "_order", "title", "slug", "category", "date", "cover_id", "preview_small_id", "preview_large_id", "updated_at", "created_at", 'published' FROM \`galleries\`;`)
  await db.run(sql`DROP TABLE \`galleries\`;`)
  await db.run(sql`ALTER TABLE \`__new_galleries\` RENAME TO \`galleries\`;`)
  await db.run(sql`CREATE INDEX \`galleries__order_idx\` ON \`galleries\` (\`_order\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`galleries_slug_idx\` ON \`galleries\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`galleries_cover_idx\` ON \`galleries\` (\`cover_id\`);`)
  await db.run(sql`CREATE INDEX \`galleries_preview_small_idx\` ON \`galleries\` (\`preview_small_id\`);`)
  await db.run(sql`CREATE INDEX \`galleries_preview_large_idx\` ON \`galleries\` (\`preview_large_id\`);`)
  await db.run(sql`CREATE INDEX \`galleries_updated_at_idx\` ON \`galleries\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`galleries_created_at_idx\` ON \`galleries\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`galleries__status_idx\` ON \`galleries\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`__new_home_studio_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_home_studio_paragraphs\`("_order", "_parent_id", "id", "text") SELECT "_order", "_parent_id", "id", "text" FROM \`home_studio_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`home_studio_paragraphs\`;`)
  await db.run(sql`ALTER TABLE \`__new_home_studio_paragraphs\` RENAME TO \`home_studio_paragraphs\`;`)
  await db.run(sql`CREATE INDEX \`home_studio_paragraphs_order_idx\` ON \`home_studio_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_studio_paragraphs_parent_id_idx\` ON \`home_studio_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_home\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`intro_heading\` text,
  	\`intro_line\` text,
  	\`featured_id\` integer,
  	\`studio_label\` text DEFAULT 'THE STUDIO',
  	\`studio_heading\` text,
  	\`studio_photo_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`featured_id\`) REFERENCES \`galleries\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`studio_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_home\`("id", "intro_heading", "intro_line", "featured_id", "studio_label", "studio_heading", "studio_photo_id", "_status", "updated_at", "created_at") SELECT "id", "intro_heading", "intro_line", "featured_id", "studio_label", "studio_heading", "studio_photo_id", 'published', "updated_at", "created_at" FROM \`home\`;`)
  await db.run(sql`DROP TABLE \`home\`;`)
  await db.run(sql`ALTER TABLE \`__new_home\` RENAME TO \`home\`;`)
  await db.run(sql`CREATE INDEX \`home_featured_idx\` ON \`home\` (\`featured_id\`);`)
  await db.run(sql`CREATE INDEX \`home_studio_photo_idx\` ON \`home\` (\`studio_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`home__status_idx\` ON \`home\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`__new_pricing_sections_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`price\` text,
  	\`note\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pricing_sections\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pricing_sections_items\`("_order", "_parent_id", "id", "name", "price", "note") SELECT "_order", "_parent_id", "id", "name", "price", "note" FROM \`pricing_sections_items\`;`)
  await db.run(sql`DROP TABLE \`pricing_sections_items\`;`)
  await db.run(sql`ALTER TABLE \`__new_pricing_sections_items\` RENAME TO \`pricing_sections_items\`;`)
  await db.run(sql`CREATE INDEX \`pricing_sections_items_order_idx\` ON \`pricing_sections_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pricing_sections_items_parent_id_idx\` ON \`pricing_sections_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_pricing_sections\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pricing\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pricing_sections\`("_order", "_parent_id", "id", "label") SELECT "_order", "_parent_id", "id", "label" FROM \`pricing_sections\`;`)
  await db.run(sql`DROP TABLE \`pricing_sections\`;`)
  await db.run(sql`ALTER TABLE \`__new_pricing_sections\` RENAME TO \`pricing_sections\`;`)
  await db.run(sql`CREATE INDEX \`pricing_sections_order_idx\` ON \`pricing_sections\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pricing_sections_parent_id_idx\` ON \`pricing_sections\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_pricing\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text DEFAULT 'Every shoot, one rate.',
  	\`photo_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pricing\`("id", "heading", "photo_id", "_status", "updated_at", "created_at") SELECT "id", "heading", "photo_id", 'published', "updated_at", "created_at" FROM \`pricing\`;`)
  await db.run(sql`DROP TABLE \`pricing\`;`)
  await db.run(sql`ALTER TABLE \`__new_pricing\` RENAME TO \`pricing\`;`)
  await db.run(sql`CREATE INDEX \`pricing_photo_idx\` ON \`pricing\` (\`photo_id\`);`)
  await db.run(sql`CREATE INDEX \`pricing__status_idx\` ON \`pricing\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`__new_site\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`whatsapp\` text DEFAULT '27679140539',
  	\`phone_display\` text DEFAULT '067 914 0539',
  	\`phone_tel\` text DEFAULT '+27679140539',
  	\`address\` text DEFAULT 'Johannesburg, South Africa',
  	\`instagram\` text,
  	\`terms_url\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`INSERT INTO \`__new_site\`("id", "whatsapp", "phone_display", "phone_tel", "address", "instagram", "terms_url", "_status", "updated_at", "created_at") SELECT "id", "whatsapp", "phone_display", "phone_tel", "address", "instagram", "terms_url", 'published', "updated_at", "created_at" FROM \`site\`;`)
  await db.run(sql`DROP TABLE \`site\`;`)
  await db.run(sql`ALTER TABLE \`__new_site\` RENAME TO \`site\`;`)
  await db.run(sql`CREATE INDEX \`site__status_idx\` ON \`site\` (\`_status\`);`)

  // Put the child rows back exactly as they were.
  await db.run(sql`DELETE FROM \`pricing_sections\`;`)
  await db.run(sql`INSERT INTO \`pricing_sections\`("_order", "_parent_id", "id", "label") SELECT "_order", "_parent_id", "id", "label" FROM \`__bak_pricing_sections\`;`)
  await db.run(sql`DROP TABLE \`__bak_pricing_sections\`;`)
  await db.run(sql`DELETE FROM \`pricing_sections_items\`;`)
  await db.run(sql`INSERT INTO \`pricing_sections_items\`("_order", "_parent_id", "id", "name", "price", "note") SELECT "_order", "_parent_id", "id", "name", "price", "note" FROM \`__bak_pricing_sections_items\`;`)
  await db.run(sql`DROP TABLE \`__bak_pricing_sections_items\`;`)
  await db.run(sql`DELETE FROM \`galleries_photos\`;`)
  await db.run(sql`INSERT INTO \`galleries_photos\`("_order", "_parent_id", "id", "image_id", "shape") SELECT "_order", "_parent_id", "id", "image_id", "shape" FROM \`__bak_galleries_photos\`;`)
  await db.run(sql`DROP TABLE \`__bak_galleries_photos\`;`)
  await db.run(sql`DELETE FROM \`home_studio_paragraphs\`;`)
  await db.run(sql`INSERT INTO \`home_studio_paragraphs\`("_order", "_parent_id", "id", "text") SELECT "_order", "_parent_id", "id", "text" FROM \`__bak_home_studio_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`__bak_home_studio_paragraphs\`;`)
  await db.run(sql`DELETE FROM \`home_rels\`;`)
  await db.run(sql`INSERT INTO \`home_rels\`("id", "order", "parent_id", "path", "media_id") SELECT "id", "order", "parent_id", "path", "media_id" FROM \`__bak_home_rels\`;`)
  await db.run(sql`DROP TABLE \`__bak_home_rels\`;`)
  await db.run(sql`DELETE FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`INSERT INTO \`payload_locked_documents_rels\`("id", "order", "parent_id", "path", "galleries_id", "media_id", "users_id") SELECT "id", "order", "parent_id", "path", "galleries_id", "media_id", "users_id" FROM \`__bak_payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`__bak_payload_locked_documents_rels\`;`)
  await db.run(sql`UPDATE \`home\` SET "featured_id" = (SELECT b."featured_id" FROM \`__bak_home_featured\` b WHERE b."id" = \`home\`."id");`)
  await db.run(sql`DROP TABLE \`__bak_home_featured\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`_galleries_v_version_photos\`;`)
  await db.run(sql`DROP TABLE \`_galleries_v\`;`)
  await db.run(sql`DROP TABLE \`_home_v_version_studio_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_home_v\`;`)
  await db.run(sql`DROP TABLE \`_home_v_rels\`;`)
  await db.run(sql`DROP TABLE \`_pricing_v_version_sections_items\`;`)
  await db.run(sql`DROP TABLE \`_pricing_v_version_sections\`;`)
  await db.run(sql`DROP TABLE \`_pricing_v\`;`)
  await db.run(sql`DROP TABLE \`_site_v\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_galleries\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_order\` text,
  	\`title\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`category\` text NOT NULL,
  	\`date\` text NOT NULL,
  	\`cover_id\` integer,
  	\`preview_small_id\` integer,
  	\`preview_large_id\` integer,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`preview_small_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`preview_large_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_galleries\`("id", "_order", "title", "slug", "category", "date", "cover_id", "preview_small_id", "preview_large_id", "updated_at", "created_at") SELECT "id", "_order", "title", "slug", "category", "date", "cover_id", "preview_small_id", "preview_large_id", "updated_at", "created_at" FROM \`galleries\`;`)
  await db.run(sql`DROP TABLE \`galleries\`;`)
  await db.run(sql`ALTER TABLE \`__new_galleries\` RENAME TO \`galleries\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`galleries__order_idx\` ON \`galleries\` (\`_order\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`galleries_slug_idx\` ON \`galleries\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`galleries_cover_idx\` ON \`galleries\` (\`cover_id\`);`)
  await db.run(sql`CREATE INDEX \`galleries_preview_small_idx\` ON \`galleries\` (\`preview_small_id\`);`)
  await db.run(sql`CREATE INDEX \`galleries_preview_large_idx\` ON \`galleries\` (\`preview_large_id\`);`)
  await db.run(sql`CREATE INDEX \`galleries_updated_at_idx\` ON \`galleries\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`galleries_created_at_idx\` ON \`galleries\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`__new_home\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`intro_heading\` text NOT NULL,
  	\`intro_line\` text,
  	\`featured_id\` integer,
  	\`studio_label\` text DEFAULT 'THE STUDIO',
  	\`studio_heading\` text NOT NULL,
  	\`studio_photo_id\` integer,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`featured_id\`) REFERENCES \`galleries\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`studio_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_home\`("id", "intro_heading", "intro_line", "featured_id", "studio_label", "studio_heading", "studio_photo_id", "updated_at", "created_at") SELECT "id", "intro_heading", "intro_line", "featured_id", "studio_label", "studio_heading", "studio_photo_id", "updated_at", "created_at" FROM \`home\`;`)
  await db.run(sql`DROP TABLE \`home\`;`)
  await db.run(sql`ALTER TABLE \`__new_home\` RENAME TO \`home\`;`)
  await db.run(sql`CREATE INDEX \`home_featured_idx\` ON \`home\` (\`featured_id\`);`)
  await db.run(sql`CREATE INDEX \`home_studio_photo_idx\` ON \`home\` (\`studio_photo_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_pricing\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text DEFAULT 'Every shoot, one rate.' NOT NULL,
  	\`photo_id\` integer,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pricing\`("id", "heading", "photo_id", "updated_at", "created_at") SELECT "id", "heading", "photo_id", "updated_at", "created_at" FROM \`pricing\`;`)
  await db.run(sql`DROP TABLE \`pricing\`;`)
  await db.run(sql`ALTER TABLE \`__new_pricing\` RENAME TO \`pricing\`;`)
  await db.run(sql`CREATE INDEX \`pricing_photo_idx\` ON \`pricing\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_site\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`whatsapp\` text DEFAULT '27679140539' NOT NULL,
  	\`phone_display\` text DEFAULT '067 914 0539',
  	\`phone_tel\` text DEFAULT '+27679140539',
  	\`address\` text DEFAULT 'Johannesburg, South Africa',
  	\`instagram\` text,
  	\`terms_url\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`INSERT INTO \`__new_site\`("id", "whatsapp", "phone_display", "phone_tel", "address", "instagram", "terms_url", "updated_at", "created_at") SELECT "id", "whatsapp", "phone_display", "phone_tel", "address", "instagram", "terms_url", "updated_at", "created_at" FROM \`site\`;`)
  await db.run(sql`DROP TABLE \`site\`;`)
  await db.run(sql`ALTER TABLE \`__new_site\` RENAME TO \`site\`;`)
  await db.run(sql`CREATE TABLE \`__new_galleries_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`image_id\` integer NOT NULL,
  	\`shape\` text DEFAULT 'original',
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`galleries\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_galleries_photos\`("_order", "_parent_id", "id", "image_id", "shape") SELECT "_order", "_parent_id", "id", "image_id", "shape" FROM \`galleries_photos\`;`)
  await db.run(sql`DROP TABLE \`galleries_photos\`;`)
  await db.run(sql`ALTER TABLE \`__new_galleries_photos\` RENAME TO \`galleries_photos\`;`)
  await db.run(sql`CREATE INDEX \`galleries_photos_order_idx\` ON \`galleries_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`galleries_photos_parent_id_idx\` ON \`galleries_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`galleries_photos_image_idx\` ON \`galleries_photos\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_home_studio_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_home_studio_paragraphs\`("_order", "_parent_id", "id", "text") SELECT "_order", "_parent_id", "id", "text" FROM \`home_studio_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`home_studio_paragraphs\`;`)
  await db.run(sql`ALTER TABLE \`__new_home_studio_paragraphs\` RENAME TO \`home_studio_paragraphs\`;`)
  await db.run(sql`CREATE INDEX \`home_studio_paragraphs_order_idx\` ON \`home_studio_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_studio_paragraphs_parent_id_idx\` ON \`home_studio_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_pricing_sections_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`price\` text NOT NULL,
  	\`note\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pricing_sections\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pricing_sections_items\`("_order", "_parent_id", "id", "name", "price", "note") SELECT "_order", "_parent_id", "id", "name", "price", "note" FROM \`pricing_sections_items\`;`)
  await db.run(sql`DROP TABLE \`pricing_sections_items\`;`)
  await db.run(sql`ALTER TABLE \`__new_pricing_sections_items\` RENAME TO \`pricing_sections_items\`;`)
  await db.run(sql`CREATE INDEX \`pricing_sections_items_order_idx\` ON \`pricing_sections_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pricing_sections_items_parent_id_idx\` ON \`pricing_sections_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_pricing_sections\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pricing\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pricing_sections\`("_order", "_parent_id", "id", "label") SELECT "_order", "_parent_id", "id", "label" FROM \`pricing_sections\`;`)
  await db.run(sql`DROP TABLE \`pricing_sections\`;`)
  await db.run(sql`ALTER TABLE \`__new_pricing_sections\` RENAME TO \`pricing_sections\`;`)
  await db.run(sql`CREATE INDEX \`pricing_sections_order_idx\` ON \`pricing_sections\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pricing_sections_parent_id_idx\` ON \`pricing_sections\` (\`_parent_id\`);`)
}
