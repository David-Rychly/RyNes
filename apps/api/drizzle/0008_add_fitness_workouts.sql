CREATE TABLE "fitness_workout_exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workout_id" uuid NOT NULL,
	"exercise_id" uuid NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fitness_workout_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workout_exercise_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"warmup" boolean DEFAULT false NOT NULL,
	"kg" double precision,
	"reps" integer,
	"seconds" integer
);
--> statement-breakpoint
CREATE TABLE "fitness_workouts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"template_id" uuid,
	"name" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fitness_workout_exercises" ADD CONSTRAINT "fitness_workout_exercises_workout_id_fitness_workouts_id_fk" FOREIGN KEY ("workout_id") REFERENCES "public"."fitness_workouts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitness_workout_exercises" ADD CONSTRAINT "fitness_workout_exercises_exercise_id_fitness_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."fitness_exercises"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitness_workout_sets" ADD CONSTRAINT "fitness_workout_sets_workout_exercise_id_fitness_workout_exercises_id_fk" FOREIGN KEY ("workout_exercise_id") REFERENCES "public"."fitness_workout_exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitness_workouts" ADD CONSTRAINT "fitness_workouts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fitness_workouts" ADD CONSTRAINT "fitness_workouts_template_id_fitness_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."fitness_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fitness_workout_exercises_workout_id_position_index" ON "fitness_workout_exercises" USING btree ("workout_id","position");--> statement-breakpoint
CREATE INDEX "fitness_workout_exercises_exercise_id_index" ON "fitness_workout_exercises" USING btree ("exercise_id");--> statement-breakpoint
CREATE INDEX "fitness_workout_sets_workout_exercise_id_position_index" ON "fitness_workout_sets" USING btree ("workout_exercise_id","position");--> statement-breakpoint
CREATE INDEX "fitness_workouts_user_id_finished_at_index" ON "fitness_workouts" USING btree ("user_id","finished_at");