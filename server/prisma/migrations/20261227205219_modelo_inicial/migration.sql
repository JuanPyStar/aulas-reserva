-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('estudiante', 'docente', 'administrador');

-- CreateEnum
CREATE TYPE "Estado" AS ENUM ('pendiente', 'aprobada', 'rechazada', 'cancelada');

-- CreateEnum
CREATE TYPE "Franja" AS ENUM ('F06_08', 'F08_10', 'F10_12', 'F14_16', 'F16_18', 'F18_20', 'F20_22');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "correo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'estudiante',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aulas" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "capacidad" INTEGER NOT NULL,
    "ubicacion" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "aulas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservas" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "aula_id" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "franja" "Franja" NOT NULL,
    "personas" INTEGER NOT NULL,
    "motivo" TEXT NOT NULL,
    "estado" "Estado" NOT NULL DEFAULT 'pendiente',
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidida_por" INTEGER,
    "decidida_en" TIMESTAMPTZ,

    CONSTRAINT "reservas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "aulas_nombre_key" ON "aulas"("nombre");

-- AddForeignKey
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_aula_id_fkey" FOREIGN KEY ("aula_id") REFERENCES "aulas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_decidida_por_fkey" FOREIGN KEY ("decidida_por") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RN-02: un aula solo puede tener una reserva pendiente o aprobada por fecha y franja.
-- Escrito a mano: es un índice parcial, y las rechazadas y canceladas no cuentan.
CREATE UNIQUE INDEX "reservas_activa_unica" ON "reservas"("aula_id", "fecha", "franja") WHERE "estado" IN ('pendiente', 'aprobada');
