CREATE TABLE "job_search_contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"position" smallint NOT NULL,
	"name" text NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"company" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "job_search_contacts" ADD CONSTRAINT "job_search_contacts_application_id_job_search_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."job_search_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "job_search_contacts_application_id_index" ON "job_search_contacts" USING btree ("application_id");