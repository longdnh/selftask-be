CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "categories_name_unique" UNIQUE("name"),
	CONSTRAINT "category_name_valid" CHECK ("categories"."name" ~ '[^[:space:]]')
);
--> statement-breakpoint
CREATE TABLE "goals" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category_id" uuid,
	"target_value" numeric,
	"unit" text,
	"deadline" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "goal_name_valid" CHECK ("goals"."name" ~ '[^[:space:]]' AND length("goals"."name") <= 120),
	CONSTRAINT "goal_unit_valid" CHECK ("goals"."unit" ~ '[^[:space:]]' AND length("goals"."unit") <= 30)
);
--> statement-breakpoint
CREATE TABLE "goal_monthly_targets" (
	"goal_id" uuid NOT NULL,
	"month_start" date NOT NULL,
	"target_sessions" integer NOT NULL,
	CONSTRAINT "goal_monthly_targets_goal_id_month_start_pk" PRIMARY KEY("goal_id","month_start"),
	CONSTRAINT "month_first_day" CHECK (extract(day from "goal_monthly_targets"."month_start") = 1),
	CONSTRAINT "positive_sessions" CHECK ("goal_monthly_targets"."target_sessions" > 0)
);
--> statement-breakpoint
CREATE TABLE "progress_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"goal_id" uuid NOT NULL,
	"measured_at" timestamp with time zone DEFAULT now() NOT NULL,
	"value" numeric NOT NULL
);
--> statement-breakpoint
ALTER TABLE "goals" ADD CONSTRAINT "goals_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_monthly_targets" ADD CONSTRAINT "goal_monthly_targets_goal_id_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."goals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "progress_records" ADD CONSTRAINT "progress_records_goal_id_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."goals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "progress_latest" ON "progress_records" USING btree ("goal_id","measured_at" DESC NULLS LAST,"id" DESC NULLS LAST);
--> statement-breakpoint
INSERT INTO "categories" ("name") VALUES ('Học tập'), ('Thể thao'), ('Dự án cá nhân');
