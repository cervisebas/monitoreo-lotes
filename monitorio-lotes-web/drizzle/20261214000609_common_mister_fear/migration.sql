CREATE TABLE `cultivos` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`nombre` text NOT NULL,
	`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lotes` (
	`id` integer PRIMARY KEY,
	`nombre` text NOT NULL UNIQUE,
	`id_cultivo` integer NOT NULL,
	`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	CONSTRAINT `fk_lotes_id_cultivo_cultivos_id_fk` FOREIGN KEY (`id_cultivo`) REFERENCES `cultivos`(`id`)
);
--> statement-breakpoint
CREATE TABLE `plagas` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`nombre` text NOT NULL UNIQUE,
	`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `monitoreo` (
	`id` integer PRIMARY KEY,
	`id_lote` integer NOT NULL,
	`id_plaga` integer NOT NULL,
	`conteo` integer DEFAULT 0 NOT NULL,
	`observacion` text NOT NULL,
	`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	CONSTRAINT `fk_monitoreo_id_lote_lotes_id_fk` FOREIGN KEY (`id_lote`) REFERENCES `lotes`(`id`),
	CONSTRAINT `fk_monitoreo_id_plaga_plagas_id_fk` FOREIGN KEY (`id_plaga`) REFERENCES `plagas`(`id`)
);
--> statement-breakpoint
CREATE TABLE `imagenes_monitoreo` (
	`id_monitoreo` integer NOT NULL,
	`nombre` text NOT NULL,
	`tipo` text DEFAULT '' NOT NULL,
	`archivo` blob NOT NULL,
	`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	CONSTRAINT `imagenes_monitoreo_pk` PRIMARY KEY(`id_monitoreo`, `nombre`),
	CONSTRAINT `fk_imagenes_monitoreo_id_monitoreo_monitoreo_id_fk` FOREIGN KEY (`id_monitoreo`) REFERENCES `monitoreo`(`id`) ON DELETE CASCADE
);
