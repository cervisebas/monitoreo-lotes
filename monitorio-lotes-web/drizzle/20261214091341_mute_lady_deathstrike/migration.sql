PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_imagenes_monitoreo` (
	`id_monitoreo` blob NOT NULL,
	`nombre` text NOT NULL,
	`tipo` text DEFAULT '' NOT NULL,
	`archivo` blob NOT NULL,
	`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	CONSTRAINT `imagenes_monitoreo_pk` PRIMARY KEY(`id_monitoreo`, `nombre`),
	CONSTRAINT `fk_imagenes_monitoreo_id_monitoreo_monitoreo_id_fk` FOREIGN KEY (`id_monitoreo`) REFERENCES `monitoreo`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_imagenes_monitoreo`(`id_monitoreo`, `nombre`, `tipo`, `archivo`, `update_at`) SELECT `id_monitoreo`, `nombre`, `tipo`, `archivo`, `update_at` FROM `imagenes_monitoreo`;--> statement-breakpoint
DROP TABLE `imagenes_monitoreo`;--> statement-breakpoint
ALTER TABLE `__new_imagenes_monitoreo` RENAME TO `imagenes_monitoreo`;--> statement-breakpoint
PRAGMA foreign_keys=ON;