PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_monitoreo` (
	`id` blob PRIMARY KEY,
	`id_lote` integer NOT NULL,
	`id_plaga` integer NOT NULL,
	`conteo` integer DEFAULT 0 NOT NULL,
	`observacion` text NOT NULL,
	`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`synchronized` integer DEFAULT false NOT NULL,
	CONSTRAINT `fk_monitoreo_id_lote_lotes_id_fk` FOREIGN KEY (`id_lote`) REFERENCES `lotes`(`id`),
	CONSTRAINT `fk_monitoreo_id_plaga_plagas_id_fk` FOREIGN KEY (`id_plaga`) REFERENCES `plagas`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_monitoreo`(`id`, `id_lote`, `id_plaga`, `conteo`, `observacion`, `update_at`, `synchronized`) SELECT `id`, `id_lote`, `id_plaga`, `conteo`, `observacion`, `update_at`, `synchronized` FROM `monitoreo`;--> statement-breakpoint
DROP TABLE `monitoreo`;--> statement-breakpoint
ALTER TABLE `__new_monitoreo` RENAME TO `monitoreo`;--> statement-breakpoint
PRAGMA foreign_keys=ON;