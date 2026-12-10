import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { AdminInviteUserRequestSchema, StaffPasswordCompletionSchema } from '@hire-me/contracts';
import type { z } from 'zod';
import { loadEnvironment } from '../config/environment.js';
import { PasswordService } from '../auth/password.service.js';
import { normalizeEmail } from '../auth/normalize-email.js';
import { Prisma, RoleName, UserType } from '../persistence/prisma/generated-client.js';
import { PrismaService } from '../persistence/prisma/prisma.service.js';
import { badRequest, conflict, forbidden, notFound } from './admin.errors.js';

type Purpose = 'INVITE' | 'RESET';
type Proof = { userId: string; email: string; token: string; tokenHash: string; purpose: Purpose };
const digest = (token: string) => createHash('sha256').update(token).digest('hex');
const invalid = () => badRequest('INVALID_STAFF_LINK', 'This staff link is invalid or expired.');
const mailUnavailable = () =>
  new ServiceUnavailableException({
    error: { code: 'STAFF_MAIL_UNAVAILABLE', message: 'Staff account email is unavailable.' },
  });

@Injectable()
export class StaffAccountService {
  private readonly env = loadEnvironment();
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(PasswordService) private readonly passwords: PasswordService,
  ) {}

  private assertMail() {
    if (
      !this.env.STAFF_ACCOUNT_MAIL_OUTBOX &&
      !(this.env.STAFF_ACCOUNT_RESEND_API_KEY && this.env.STAFF_ACCOUNT_MAIL_FROM)
    ) {
      throw mailUnavailable();
    }
  }

  async invite(input: z.infer<typeof AdminInviteUserRequestSchema>, actorUserId: string) {
    this.assertMail();
    let proof: Proof;
    try {
      proof = await this.prisma.$transaction(async (db) => {
        const user = await db.user.create({
          data: {
            displayName: input.displayName,
            email: input.email.trim(),
            normalizedEmail: normalizeEmail(input.email),
            locale: input.locale,
            userType: UserType.INTERNAL,
          },
          select: { id: true, email: true },
        });
        await db.auditLog.create({
          data: {
            action: 'admin.user.created',
            entityType: 'User',
            entityId: user.id,
            targetUserId: user.id,
            actorUserId,
          },
        });
        return this.createProof(db, user.id, user.email, 'INVITE');
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw conflict('USER_EMAIL_ALREADY_EXISTS', 'A user with that email already exists.');
      }
      throw error;
    }
    try {
      await this.deliver(proof, actorUserId);
    } catch {
      throw new ServiceUnavailableException({
        error: {
          code: 'STAFF_INVITE_UNDELIVERED',
          message: 'Staff account created, but invitation could not be delivered.',
        },
      });
    }
    return proof.userId;
  }

  async sendLink(userId: string, actorUserId: string) {
    this.assertMail();
    const admin = await this.prisma.userRole.findFirst({
      where: {
        userId: actorUserId,
        archivedAt: null,
        role: { name: RoleName.SUPER_ADMIN, status: 'ACTIVE', archivedAt: null },
      },
      select: { id: true },
    });
    if (!admin)
      throw forbidden(
        'STAFF_LINK_REQUIRES_SUPER_ADMIN',
        'Only a super administrator may send staff credential links.',
      );
    const proof = await this.prisma.$transaction(async (db) => {
      await db.$queryRaw`SELECT id FROM "User" WHERE id = ${userId}::uuid FOR UPDATE`;
      const user = await db.user.findFirst({
        where: { id: userId, status: 'ACTIVE', archivedAt: null, userType: UserType.INTERNAL },
        select: { email: true, passwordCredential: { select: { id: true } } },
      });
      if (!user) throw notFound('STAFF_USER_NOT_FOUND', 'Active staff account not found.');
      return this.createProof(db, userId, user.email, user.passwordCredential ? 'RESET' : 'INVITE');
    });
    await this.deliver(proof, actorUserId);
  }

  private async createProof(
    db: Prisma.TransactionClient,
    userId: string,
    email: string,
    purpose: Purpose,
  ): Promise<Proof> {
    const previous = await db.staffCredentialLink.findUnique({
      where: { userId },
      select: { createdAt: true },
    });
    const now = new Date();
    if (previous && now.getTime() - previous.createdAt.getTime() < 60_000) {
      throw conflict('STAFF_LINK_RECENT', 'Please wait a minute before requesting another link.');
    }
    const token = randomBytes(32).toString('base64url');
    const tokenHash = digest(token);
    const value = {
      tokenHash,
      purpose,
      createdAt: now,
      expiresAt: new Date(now.getTime() + (purpose === 'INVITE' ? 86400_000 : 1800_000)),
    };
    await db.staffCredentialLink.upsert({
      where: { userId },
      create: { userId, ...value },
      update: value,
    });
    return { userId, email, token, tokenHash, purpose };
  }

  private async deliver(proof: Proof, actorUserId: string) {
    const { email, purpose, userId, token, tokenHash } = proof;
    const url = new URL('/staff/password-setup', this.env.API_CORS_ORIGIN);
    url.hash = token;
    try {
      if (this.env.STAFF_ACCOUNT_MAIL_OUTBOX) {
        await mkdir(this.env.STAFF_ACCOUNT_MAIL_OUTBOX, { recursive: true, mode: 0o700 });
        await writeFile(
          join(this.env.STAFF_ACCOUNT_MAIL_OUTBOX, randomUUID() + '.json'),
          JSON.stringify({ email, purpose, link: url.href }),
          { flag: 'wx', mode: 0o600 },
        );
      } else {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + this.env.STAFF_ACCOUNT_RESEND_API_KEY,
          },
          body: JSON.stringify({
            from: this.env.STAFF_ACCOUNT_MAIL_FROM,
            to: [email],
            subject:
              purpose === 'INVITE'
                ? 'Set up your HireMe staff account'
                : 'Reset your HireMe staff password',
            text:
              'Use this one-time link to set your HireMe staff password: ' +
              url.href +
              '\nIf you did not expect this message, you can ignore it.',
          }),
          signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) throw new Error('Staff email failed');
      }
    } catch {
      await this.prisma.staffCredentialLink.deleteMany({ where: { userId, tokenHash } });
      throw mailUnavailable();
    }
    await this.prisma.auditLog.create({
      data: {
        action: purpose === 'INVITE' ? 'admin.user.invitation_sent' : 'admin.user.reset_sent',
        entityType: 'User',
        entityId: userId,
        targetUserId: userId,
        actorUserId,
      },
    });
  }

  async complete(input: z.infer<typeof StaffPasswordCompletionSchema>) {
    this.assertMail();
    const tokenHash = digest(input.token);
    const proof = await this.prisma.staffCredentialLink.findUnique({ where: { tokenHash } });
    if (!proof || proof.expiresAt <= new Date()) throw invalid();
    if (!this.passwords.validatePasswordPolicy(input.password)) {
      throw badRequest('STAFF_PASSWORD_POLICY', 'Password does not meet the password policy.');
    }
    const passwordHash = await this.passwords.hashPassword(input.password);
    await this.prisma.$transaction(async (db) => {
      await db.$queryRaw`SELECT id FROM "User" WHERE id = ${proof.userId}::uuid FOR UPDATE`;
      const user = await db.user.findFirst({
        where: {
          id: proof.userId,
          userType: UserType.INTERNAL,
          status: 'ACTIVE',
          archivedAt: null,
        },
        select: { id: true, passwordCredential: { select: { id: true } } },
      });
      if (
        !user ||
        (proof.purpose === 'INVITE' ? !!user.passwordCredential : !user.passwordCredential)
      )
        throw invalid();
      const consumed = await db.staffCredentialLink.deleteMany({
        where: { userId: user.id, tokenHash, expiresAt: { gt: new Date() } },
      });
      if (consumed.count !== 1) throw invalid();
      const now = new Date();
      await db.passwordCredential.upsert({
        where: { userId: user.id },
        create: { userId: user.id, passwordHash },
        update: { passwordHash, passwordUpdatedAt: now },
      });
      await db.user.update({
        where: { id: user.id },
        data: { credentialVersion: { increment: 1 } },
      });
      await db.refreshSession.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });
      await db.auditLog.create({
        data: {
          actorUserId: user.id,
          targetUserId: user.id,
          entityType: 'User',
          entityId: user.id,
          action: 'admin.user.password_set',
        },
      });
    });
  }
}
