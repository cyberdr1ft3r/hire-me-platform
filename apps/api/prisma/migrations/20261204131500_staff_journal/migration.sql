CREATE TABLE "StaffJournal" (
    "ownerId" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffJournal_pkey" PRIMARY KEY ("ownerId"),
    CONSTRAINT "StaffJournal_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
