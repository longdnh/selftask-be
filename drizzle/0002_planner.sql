CREATE TABLE "activities" (
	"id" uuid PRIMARY KEY NOT NULL,
	"goal_id" uuid NOT NULL,
	"scheduled_on" date NOT NULL,
	"commitment" text NOT NULL,
	"checked_at" timestamp with time zone,
	CONSTRAINT "activity_commitment" CHECK ("activities"."commitment" in ('committed','flexible'))
);
--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_goal_id_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."goals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activities_calendar" ON "activities" USING btree ("scheduled_on","goal_id");