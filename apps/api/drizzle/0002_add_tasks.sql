CREATE TYPE "public"."tasks_difficulty" AS ENUM('easy', 'medium', 'hard');--> statement-breakpoint
CREATE TYPE "public"."tasks_importance" AS ENUM('low', 'medium', 'high');--> statement-breakpoint
CREATE TYPE "public"."tasks_status" AS ENUM('todo', 'doing', 'done');--> statement-breakpoint
CREATE TYPE "public"."tasks_type" AS ENUM('clean', 'fix', 'kitchen', 'car', 'baby', 'garden', 'shopping', 'paperwork', 'other');--> statement-breakpoint
CREATE TABLE "tasks_completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid,
	"title" text NOT NULL,
	"type" "tasks_type" NOT NULL,
	"minutes" integer NOT NULL,
	"completed_by" uuid,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tasks_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"type" "tasks_type" DEFAULT 'other' NOT NULL,
	"assignee_id" uuid,
	"minutes" integer NOT NULL,
	"importance" "tasks_importance" DEFAULT 'medium' NOT NULL,
	"difficulty" "tasks_difficulty" DEFAULT 'medium' NOT NULL,
	"deadline" date,
	"status" "tasks_status" DEFAULT 'todo' NOT NULL,
	"can_do_now" boolean DEFAULT true NOT NULL,
	"completed_at" timestamp with time zone,
	"completed_by" uuid,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tasks_completions" ADD CONSTRAINT "tasks_completions_task_id_tasks_items_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks_completions" ADD CONSTRAINT "tasks_completions_completed_by_users_id_fk" FOREIGN KEY ("completed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks_items" ADD CONSTRAINT "tasks_items_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks_items" ADD CONSTRAINT "tasks_items_completed_by_users_id_fk" FOREIGN KEY ("completed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks_items" ADD CONSTRAINT "tasks_items_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tasks_completions_task_id_index" ON "tasks_completions" USING btree ("task_id");--> statement-breakpoint
CREATE INDEX "tasks_completions_completed_at_index" ON "tasks_completions" USING btree ("completed_at");