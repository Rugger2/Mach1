import { FastifyRequest, FastifyReply } from 'fastify';

export type Role = 'Super Admin' | 'IT Admin' | 'HR Admin' | 'Auditor' | 'Read-Only';

export interface JwtPayload {
  userId: string;
  username: string;
  role: Role;
}

// Roles that can write (POST/PUT/PATCH/DELETE)
const WRITE_ROLES: Role[] = ['Super Admin', 'IT Admin', 'HR Admin'];
const IT_ADMIN_ROLES: Role[] = ['Super Admin', 'IT Admin'];
const HR_ADMIN_ROLES: Role[] = ['Super Admin', 'HR Admin'];
const AUDIT_ROLES: Role[] = ['Super Admin', 'IT Admin', 'HR Admin', 'Auditor'];
const ALL_ROLES: Role[] = ['Super Admin', 'IT Admin', 'HR Admin', 'Auditor', 'Read-Only'];

export function requireRoles(allowedRoles: Role[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as JwtPayload | undefined;
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
    if (!allowedRoles.includes(user.role)) {
      return reply.status(403).send({ error: 'Forbidden' });
    }
  };
}

export function requireWrite() {
  return requireRoles(WRITE_ROLES);
}

export function requireItAdmin() {
  return requireRoles(IT_ADMIN_ROLES);
}

export function requireHrAdmin() {
  return requireRoles(HR_ADMIN_ROLES);
}

export function requireAudit() {
  return requireRoles(AUDIT_ROLES);
}

export function requireAny() {
  return requireRoles(ALL_ROLES);
}
