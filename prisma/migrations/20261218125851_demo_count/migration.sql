-- CreateTable
CREATE TABLE "DemoCount" (
    "day" DATE NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "DemoCount_pkey" PRIMARY KEY ("day")
);
