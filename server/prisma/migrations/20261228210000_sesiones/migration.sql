-- CreateTable
CREATE TABLE "sesiones" (
    "sid" VARCHAR NOT NULL,
    "sess" JSON NOT NULL,
    "expire" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "sesiones_pkey" PRIMARY KEY ("sid")
);

-- CreateIndex
CREATE INDEX "sesiones_expire_idx" ON "sesiones"("expire");
