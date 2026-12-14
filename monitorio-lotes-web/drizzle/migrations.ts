// Archivo generado automáticamente. No editar manualmente.

export const migrations = [
  {
    "name": "20261214000609_common_mister_fear",
    "sql": "CREATE TABLE `cultivos` (\n\t`id` integer PRIMARY KEY AUTOINCREMENT,\n\t`nombre` text NOT NULL,\n\t`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL\n);\n--> statement-breakpoint\nCREATE TABLE `lotes` (\n\t`id` integer PRIMARY KEY,\n\t`nombre` text NOT NULL UNIQUE,\n\t`id_cultivo` integer NOT NULL,\n\t`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,\n\tCONSTRAINT `fk_lotes_id_cultivo_cultivos_id_fk` FOREIGN KEY (`id_cultivo`) REFERENCES `cultivos`(`id`)\n);\n--> statement-breakpoint\nCREATE TABLE `plagas` (\n\t`id` integer PRIMARY KEY AUTOINCREMENT,\n\t`nombre` text NOT NULL UNIQUE,\n\t`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL\n);\n--> statement-breakpoint\nCREATE TABLE `monitoreo` (\n\t`id` integer PRIMARY KEY,\n\t`id_lote` integer NOT NULL,\n\t`id_plaga` integer NOT NULL,\n\t`conteo` integer DEFAULT 0 NOT NULL,\n\t`observacion` text NOT NULL,\n\t`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,\n\tCONSTRAINT `fk_monitoreo_id_lote_lotes_id_fk` FOREIGN KEY (`id_lote`) REFERENCES `lotes`(`id`),\n\tCONSTRAINT `fk_monitoreo_id_plaga_plagas_id_fk` FOREIGN KEY (`id_plaga`) REFERENCES `plagas`(`id`)\n);\n--> statement-breakpoint\nCREATE TABLE `imagenes_monitoreo` (\n\t`id_monitoreo` integer NOT NULL,\n\t`nombre` text NOT NULL,\n\t`tipo` text DEFAULT '' NOT NULL,\n\t`archivo` blob NOT NULL,\n\t`update_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,\n\tCONSTRAINT `imagenes_monitoreo_pk` PRIMARY KEY(`id_monitoreo`, `nombre`),\n\tCONSTRAINT `fk_imagenes_monitoreo_id_monitoreo_monitoreo_id_fk` FOREIGN KEY (`id_monitoreo`) REFERENCES `monitoreo`(`id`) ON DELETE CASCADE\n);\n"
  },
  {
    "name": "20261214031743_massive_storm",
    "sql": "ALTER TABLE `monitoreo` ADD `synchronized` integer DEFAULT false NOT NULL;"
  }
] as const;
