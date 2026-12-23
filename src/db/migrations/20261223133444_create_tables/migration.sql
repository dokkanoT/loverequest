CREATE TYPE "idea_kind" AS ENUM('place', 'topic');--> statement-breakpoint
CREATE TYPE "outing_check_kind" AS ENUM('carryover', 'todo');--> statement-breakpoint
CREATE TYPE "dvss_level" AS ENUM('N', 'L', 'H');--> statement-breakpoint
CREATE TYPE "outing_status" AS ENUM('draft', 'merged', 'closed');--> statement-breakpoint
CREATE TYPE "partner_fact_kind" AS ENUM('like', 'dislike', 'note', 'unknown');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"id_token" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"token" text NOT NULL UNIQUE,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ideas" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"kind" "idea_kind" NOT NULL,
	"content" text NOT NULL,
	"source_outing_id" uuid,
	"used_outing_id" uuid,
	"closed_at" timestamp with time zone,
	CONSTRAINT "ideas_partner_id_number_unique" UNIQUE("partner_id","number")
);
--> statement-breakpoint
CREATE TABLE "outing_checks" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"content" text NOT NULL,
	"kind" "outing_check_kind" NOT NULL,
	"outing_id" uuid,
	"source_outing_id" uuid,
	"completed_at" timestamp with time zone,
	CONSTRAINT "outing_checks_only_todo_has_outing" CHECK (("kind" = 'todo') = ("outing_id" is not null))
);
--> statement-breakpoint
CREATE TABLE "outing_records" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"outing_id" uuid NOT NULL UNIQUE,
	"cost_yen" integer,
	"impression" text,
	"fun" "dvss_level",
	"talk" "dvss_level",
	"closeness" "dvss_level",
	"next_plan" "dvss_level",
	"discovery" "dvss_level",
	"incident" "dvss_level",
	"submitted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "outing_stops" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"outing_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"time_label" text,
	"place" text NOT NULL,
	"activity" text,
	"memo" text
);
--> statement-breakpoint
CREATE TABLE "outings" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status" "outing_status" DEFAULT 'draft'::"outing_status" NOT NULL,
	"held_on" date,
	"area" text,
	"meeting" text,
	"budget_yen" integer,
	"is_group" boolean DEFAULT false NOT NULL,
	CONSTRAINT "outings_partner_id_number_unique" UNIQUE("partner_id","number")
);
--> statement-breakpoint
CREATE TABLE "partner_facts" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"kind" "partner_fact_kind" NOT NULL,
	"content" text NOT NULL,
	"learned_on" date,
	"source_outing_id" uuid
);
--> statement-breakpoint
CREATE TABLE "partners" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"nickname" text NOT NULL,
	"anniversary" date,
	"memo" text,
	"next_number" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "ideas" ADD CONSTRAINT "ideas_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "ideas" ADD CONSTRAINT "ideas_partner_id_partners_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partners"("id");--> statement-breakpoint
ALTER TABLE "ideas" ADD CONSTRAINT "ideas_source_outing_id_outings_id_fkey" FOREIGN KEY ("source_outing_id") REFERENCES "outings"("id");--> statement-breakpoint
ALTER TABLE "ideas" ADD CONSTRAINT "ideas_used_outing_id_outings_id_fkey" FOREIGN KEY ("used_outing_id") REFERENCES "outings"("id");--> statement-breakpoint
ALTER TABLE "outing_checks" ADD CONSTRAINT "outing_checks_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "outing_checks" ADD CONSTRAINT "outing_checks_partner_id_partners_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partners"("id");--> statement-breakpoint
ALTER TABLE "outing_checks" ADD CONSTRAINT "outing_checks_outing_id_outings_id_fkey" FOREIGN KEY ("outing_id") REFERENCES "outings"("id");--> statement-breakpoint
ALTER TABLE "outing_checks" ADD CONSTRAINT "outing_checks_source_outing_id_outings_id_fkey" FOREIGN KEY ("source_outing_id") REFERENCES "outings"("id");--> statement-breakpoint
ALTER TABLE "outing_records" ADD CONSTRAINT "outing_records_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "outing_records" ADD CONSTRAINT "outing_records_outing_id_outings_id_fkey" FOREIGN KEY ("outing_id") REFERENCES "outings"("id");--> statement-breakpoint
ALTER TABLE "outing_stops" ADD CONSTRAINT "outing_stops_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "outing_stops" ADD CONSTRAINT "outing_stops_outing_id_outings_id_fkey" FOREIGN KEY ("outing_id") REFERENCES "outings"("id");--> statement-breakpoint
ALTER TABLE "outings" ADD CONSTRAINT "outings_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "outings" ADD CONSTRAINT "outings_partner_id_partners_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partners"("id");--> statement-breakpoint
ALTER TABLE "partner_facts" ADD CONSTRAINT "partner_facts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "partner_facts" ADD CONSTRAINT "partner_facts_partner_id_partners_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partners"("id");--> statement-breakpoint
ALTER TABLE "partner_facts" ADD CONSTRAINT "partner_facts_source_outing_id_outings_id_fkey" FOREIGN KEY ("source_outing_id") REFERENCES "outings"("id");--> statement-breakpoint
ALTER TABLE "partners" ADD CONSTRAINT "partners_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");