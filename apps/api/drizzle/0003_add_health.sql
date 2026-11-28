CREATE TYPE "public"."health_activity" AS ENUM('sitting', 'light', 'active');--> statement-breakpoint
CREATE TYPE "public"."health_prep" AS ENUM('quick', 'batch');--> statement-breakpoint
CREATE TYPE "public"."health_sex" AS ENUM('male', 'female');--> statement-breakpoint
CREATE TYPE "public"."health_slot" AS ENUM('breakfast', 'lunch', 'dinner');--> statement-breakpoint
CREATE TABLE "health_dishes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slots" "health_slot"[] NOT NULL,
	"kcal" integer NOT NULL,
	"protein_g" integer NOT NULL,
	"prep" "health_prep" DEFAULT 'quick' NOT NULL,
	"portions" integer DEFAULT 1 NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"removed_at" timestamp with time zone,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "health_meals" (
	"day" date NOT NULL,
	"slot" "health_slot" NOT NULL,
	"dish_id" uuid NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "health_meals_day_slot_pk" PRIMARY KEY("day","slot")
);
--> statement-breakpoint
CREATE TABLE "health_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"sex" "health_sex" NOT NULL,
	"birth_year" integer NOT NULL,
	"height_cm" integer NOT NULL,
	"activity" "health_activity" NOT NULL,
	"target_kg" numeric(5, 1) NOT NULL,
	"daily_kcal" integer NOT NULL,
	"fast_day" smallint,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "health_weights" (
	"user_id" uuid NOT NULL,
	"day" date NOT NULL,
	"kg" numeric(5, 1) NOT NULL,
	CONSTRAINT "health_weights_user_id_day_pk" PRIMARY KEY("user_id","day")
);
--> statement-breakpoint
ALTER TABLE "health_dishes" ADD CONSTRAINT "health_dishes_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health_meals" ADD CONSTRAINT "health_meals_dish_id_health_dishes_id_fk" FOREIGN KEY ("dish_id") REFERENCES "public"."health_dishes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health_meals" ADD CONSTRAINT "health_meals_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health_profiles" ADD CONSTRAINT "health_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health_weights" ADD CONSTRAINT "health_weights_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "health_meals_dish_id_index" ON "health_meals" USING btree ("dish_id");