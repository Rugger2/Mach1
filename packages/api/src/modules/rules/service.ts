import { eq, sql } from 'drizzle-orm';
import { getDb } from '../../db/client.js';
import { accessRules, ruleExecutionLogs } from '../../db/schema/rules.js';
import { users } from '../../db/schema/users.js';
import { parsePagination, paginatedResponse } from '../../shared/pagination.js';
import { evaluateConditions, type Condition, type RuleAction } from './evaluator.js';
import { grantAccess, revokeAccess } from '../applications/service.js';
import type { NewAccessRule } from '../../db/schema/rules.js';

export async function listRules(query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(accessRules).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(accessRules),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function createRule(data: Omit<NewAccessRule, 'ruleId' | 'createdAt' | 'updatedAt'>) {
  const db = getDb();
  const result = await db.insert(accessRules).values(data).returning();
  return result[0];
}

export async function getRuleById(ruleId: string) {
  const db = getDb();
  const result = await db.select().from(accessRules).where(eq(accessRules.ruleId, ruleId)).limit(1);
  return result[0] ?? null;
}

export async function updateRule(ruleId: string, data: Partial<NewAccessRule>) {
  const db = getDb();
  const result = await db.update(accessRules)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(accessRules.ruleId, ruleId))
    .returning();
  return result[0] ?? null;
}

export async function deleteRule(ruleId: string) {
  const db = getDb();
  const result = await db.update(accessRules)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(accessRules.ruleId, ruleId))
    .returning();
  return result[0] ?? null;
}

export async function simulateRule(ruleId: string, userProfile: Record<string, unknown>) {
  const rule = await getRuleById(ruleId);
  if (!rule) return null;

  const conditions = rule.conditions as Condition[];
  const actions = rule.actions as RuleAction[];
  const matched = evaluateConditions(conditions, userProfile);

  return { matched, actions: matched ? actions : [] };
}

export async function evaluateRulesForUser(userId: string, actorId: string) {
  const db = getDb();
  const userResult = await db.select().from(users).where(eq(users.userId, userId)).limit(1);
  const user = userResult[0];
  if (!user) return null;

  const userProfile = user as unknown as Record<string, unknown>;
  const activeRules = await db.select().from(accessRules).where(eq(accessRules.isActive, true));

  let rulesMatched = 0;
  const actionsTaken: unknown[] = [];

  for (const rule of activeRules) {
    const conditions = rule.conditions as Condition[];
    const actions = rule.actions as RuleAction[];
    const matched = evaluateConditions(conditions, userProfile);

    if (!matched) continue;
    rulesMatched++;

    for (const action of actions) {
      if (action.type === 'grant_access' && action.appId) {
        await grantAccess(action.appId, userId, actorId);
        actionsTaken.push({ type: 'grant_access', appId: action.appId });
      } else if (action.type === 'revoke_access' && action.appId) {
        await revokeAccess(action.appId, userId, actorId);
        actionsTaken.push({ type: 'revoke_access', appId: action.appId });
      }
    }

    await db.insert(ruleExecutionLogs).values({
      ruleId: rule.ruleId,
      userId,
      triggerEvent: 'manual',
      result: 'success',
      actionsTaken: actionsTaken as Record<string, unknown>[],
    });
  }

  return { rulesMatched, actionsTaken };
}

export async function getRuleLogs(query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(ruleExecutionLogs).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(ruleExecutionLogs),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}
