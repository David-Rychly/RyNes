CREATE TYPE "public"."job_search_outcome" AS ENUM('waiting', 'offer', 'denied', 'withdrawn');--> statement-breakpoint
CREATE TABLE "job_search_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"company" text NOT NULL,
	"source" text DEFAULT '' NOT NULL,
	"applied_on" date NOT NULL,
	"link" text DEFAULT '' NOT NULL,
	"posting" text DEFAULT '' NOT NULL,
	"cover_letter" text DEFAULT '' NOT NULL,
	"cv_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_search_cvs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"description" text NOT NULL,
	"added_on" date NOT NULL,
	"file_name" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"url" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_search_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"position" smallint NOT NULL,
	"day" date NOT NULL,
	"description" text NOT NULL,
	"outcome" "job_search_outcome" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "job_search_applications" ADD CONSTRAINT "job_search_applications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_search_applications" ADD CONSTRAINT "job_search_applications_cv_id_job_search_cvs_id_fk" FOREIGN KEY ("cv_id") REFERENCES "public"."job_search_cvs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_search_cvs" ADD CONSTRAINT "job_search_cvs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_search_events" ADD CONSTRAINT "job_search_events_application_id_job_search_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."job_search_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "job_search_applications_user_id_index" ON "job_search_applications" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "job_search_applications_cv_id_index" ON "job_search_applications" USING btree ("cv_id");--> statement-breakpoint
CREATE INDEX "job_search_cvs_user_id_index" ON "job_search_cvs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "job_search_events_application_id_index" ON "job_search_events" USING btree ("application_id");