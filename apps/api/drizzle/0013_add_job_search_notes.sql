ALTER TABLE "job_search_applications" ADD COLUMN "description" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "job_search_applications" ADD COLUMN "note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "job_search_events" ADD COLUMN "detail" text DEFAULT '' NOT NULL;