CREATE TYPE "public"."fitness_body_part" AS ENUM('chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'core', 'glutes', 'quads', 'hamstrings', 'calves', 'fullBody', 'cardio');--> statement-breakpoint
CREATE TYPE "public"."fitness_equipment" AS ENUM('machine', 'cable', 'barbell', 'dumbbell', 'kettlebell', 'bodyweight', 'trx', 'band', 'other');--> statement-breakpoint
CREATE TYPE "public"."fitness_tracking" AS ENUM('weight', 'bodyweight', 'time');--> statement-breakpoint
CREATE TABLE "fitness_exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"body_part" "fitness_body_part" NOT NULL,
	"also_works" "fitness_body_part"[] DEFAULT '{}' NOT NULL,
	"equipment" "fitness_equipment" NOT NULL,
	"tracking" "fitness_tracking" DEFAULT 'weight' NOT NULL,
	"movement" text NOT NULL,
	"video_url" text,
	"image_url" text,
	"removed_at" timestamp with time zone,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fitness_exercises" ADD CONSTRAINT "fitness_exercises_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fitness_exercises_body_part_index" ON "fitness_exercises" USING btree ("body_part");--> statement-breakpoint
CREATE INDEX "fitness_exercises_movement_index" ON "fitness_exercises" USING btree ("movement");