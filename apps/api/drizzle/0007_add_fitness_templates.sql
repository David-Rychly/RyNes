CREATE TABLE "fitness_template_exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" uuid NOT NULL,
	"exercise_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"rest_seconds" integer DEFAULT 90 NOT NULL,
	"sets" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fitness_templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fitness_template_exercises" ADD CONSTRAINT "fitness_template_exercises_template_id_fitness_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."fitness_templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitness_template_exercises" ADD CONSTRAINT "fitness_template_exercises_exercise_id_fitness_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."fitness_exercises"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitness_templates" ADD CONSTRAINT "fitness_templates_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fitness_template_exercises_template_id_position_index" ON "fitness_template_exercises" USING btree ("template_id","position");--> statement-breakpoint
CREATE INDEX "fitness_templates_user_id_index" ON "fitness_templates" USING btree ("user_id");