CREATE TYPE "public"."favorite_animal" AS ENUM('Gato', 'Perro', 'Oso', 'Zorro', 'Águila');--> statement-breakpoint
CREATE TYPE "public"."display_mode" AS ENUM('focus', 'adaptativo', 'claro', 'oscuro');--> statement-breakpoint
CREATE TYPE "public"."gender" AS ENUM('Masculino', 'Femenino', 'No prefiero decirlo');--> statement-breakpoint
CREATE TYPE "public"."sound_category" AS ENUM('relajante', 'concentracion');--> statement-breakpoint
CREATE TYPE "public"."task_status" AS ENUM('pendiente', 'en_progreso', 'completada');--> statement-breakpoint
CREATE TYPE "public"."timer_type" AS ENUM('meditacion', 'pomodoro');--> statement-breakpoint
CREATE TYPE "public"."tip_category" AS ENUM('concentracion', 'sueno');--> statement-breakpoint
CREATE TABLE "blocked_apps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"app_identifier" text NOT NULL,
	"app_name" text NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "focus_mode_settings" (
	"user_id" text PRIMARY KEY NOT NULL,
	"airplane_prompt" boolean DEFAULT true NOT NULL,
	"silence_notifications" boolean DEFAULT true NOT NULL,
	"silence_calls" boolean DEFAULT true NOT NULL,
	"force_dark" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"full_name" text NOT NULL,
	"nickname" text NOT NULL,
	"birth_date" date NOT NULL,
	"gender" "gender" NOT NULL,
	"sleep_start" time NOT NULL,
	"sleep_end" time NOT NULL,
	"favorite_animal" "favorite_animal" NOT NULL,
	"favorite_color" text NOT NULL,
	"avatar_bg_color" text NOT NULL,
	"avatar_sticker" "favorite_animal" NOT NULL,
	"display_mode" "display_mode" DEFAULT 'oscuro' NOT NULL,
	"login_count" integer DEFAULT 0 NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_min_age" CHECK ("profiles"."birth_date" <= (CURRENT_DATE - INTERVAL '9 years'))
);
--> statement-breakpoint
CREATE TABLE "sounds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"category" "sound_category" NOT NULL,
	"asset_key" text NOT NULL,
	CONSTRAINT "sounds_asset_key_unique" UNIQUE("asset_key")
);
--> statement-breakpoint
CREATE TABLE "task_templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"template_id" uuid,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"due_date" date NOT NULL,
	"status" "task_status" DEFAULT 'pendiente' NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "template_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"day_offset" integer NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "timer_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"type" timer_type NOT NULL,
	"sound_id" uuid,
	"duration" integer NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "tips" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" "tip_category" NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"suggests_meditation" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "blocked_apps" ADD CONSTRAINT "blocked_apps_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "focus_mode_settings" ADD CONSTRAINT "focus_mode_settings_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_templates" ADD CONSTRAINT "task_templates_owner_id_profiles_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_template_id_task_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."task_templates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_items" ADD CONSTRAINT "template_items_template_id_task_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."task_templates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timer_sessions" ADD CONSTRAINT "timer_sessions_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timer_sessions" ADD CONSTRAINT "timer_sessions_sound_id_sounds_id_fk" FOREIGN KEY ("sound_id") REFERENCES "public"."sounds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "blocked_apps_user_app" ON "blocked_apps" USING btree ("user_id","app_identifier");--> statement-breakpoint
CREATE INDEX "tasks_user_due_idx" ON "tasks" USING btree ("user_id","due_date");