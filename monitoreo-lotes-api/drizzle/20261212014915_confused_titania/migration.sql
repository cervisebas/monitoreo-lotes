CREATE TABLE "cultivo" (
	"id" serial PRIMARY KEY,
	"nombre" varchar(255) NOT NULL,
	"update_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "imagenes_monitoreo" (
	"id_monitoreo" integer,
	"archivo" varchar(255),
	CONSTRAINT "imagenes_monitoreo_pkey" PRIMARY KEY("id_monitoreo","archivo")
);
--> statement-breakpoint
CREATE TABLE "lotes" (
	"id" integer PRIMARY KEY,
	"nombre" varchar(255) NOT NULL UNIQUE,
	"id_cultivo" integer NOT NULL,
	"update_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "monitoreo" (
	"id" integer PRIMARY KEY UNIQUE,
	"id_lote" integer NOT NULL,
	"id_plaga" integer NOT NULL,
	"conteo" integer DEFAULT 0 NOT NULL,
	"observacion" varchar(512) NOT NULL,
	"update_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plagas" (
	"id" serial PRIMARY KEY,
	"nombre" varchar(255) NOT NULL UNIQUE,
	"update_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "imagenes_monitoreo" ADD CONSTRAINT "imagenes_monitoreo_id_monitoreo_monitoreo_id_fkey" FOREIGN KEY ("id_monitoreo") REFERENCES "monitoreo"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "lotes" ADD CONSTRAINT "lotes_id_cultivo_cultivo_id_fkey" FOREIGN KEY ("id_cultivo") REFERENCES "cultivo"("id");--> statement-breakpoint
ALTER TABLE "monitoreo" ADD CONSTRAINT "monitoreo_id_lote_lotes_id_fkey" FOREIGN KEY ("id_lote") REFERENCES "lotes"("id");--> statement-breakpoint
ALTER TABLE "monitoreo" ADD CONSTRAINT "monitoreo_id_plaga_plagas_id_fkey" FOREIGN KEY ("id_plaga") REFERENCES "plagas"("id");