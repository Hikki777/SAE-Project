CREATE TABLE "jornadas_configuradas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "institucion_id" INTEGER NOT NOT NULL DEFAULT 1,
    "nombre" TEXT NOT NULL,
    "dias_activos" TEXT NOT NULL,
    "modalidad" TEXT NOT NULL DEFAULT 'Presencial',
    "activa" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "jornadas_configuradas_institucion_id_fkey" FOREIGN KEY ("institucion_id") REFERENCES "institucion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "jornadas_configuradas_institucion_id_nombre_key" ON "jornadas_configuradas"("institucion_id", "nombre");
