-- CreateTable
CREATE TABLE "cambios_reserva" (
    "id" SERIAL NOT NULL,
    "reserva_id" INTEGER NOT NULL,
    "estado" "Estado" NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cambios_reserva_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cambios_reserva_reserva_id_idx" ON "cambios_reserva"("reserva_id");

-- AddForeignKey
ALTER TABLE "cambios_reserva" ADD CONSTRAINT "cambios_reserva_reserva_id_fkey" FOREIGN KEY ("reserva_id") REFERENCES "reservas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cambios_reserva" ADD CONSTRAINT "cambios_reserva_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Escrito a mano: lo que ya se sabe de las reservas anteriores a esta tabla.
-- La fecha de una cancelación no se guardaba, así que esa no se puede reconstruir.
INSERT INTO "cambios_reserva" ("reserva_id", "estado", "usuario_id", "creado_en")
SELECT "id", 'pendiente', "usuario_id", "creado_en" FROM "reservas" ORDER BY "id";

INSERT INTO "cambios_reserva" ("reserva_id", "estado", "usuario_id", "creado_en")
SELECT "id", CASE WHEN "estado" = 'rechazada' THEN 'rechazada'::"Estado" ELSE 'aprobada'::"Estado" END, "decidida_por", "decidida_en"
FROM "reservas" WHERE "decidida_por" IS NOT NULL AND "decidida_en" IS NOT NULL ORDER BY "id";
