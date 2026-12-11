-- Confirming an email at sign-up is new. Accounts made before it are let in as
-- they are; only accounts made from now on have to confirm.
UPDATE "User" SET "emailVerified" = true WHERE "emailVerified" = false;
