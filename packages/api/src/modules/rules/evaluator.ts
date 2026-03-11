export interface Condition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'in' | 'not_in' | 'starts_with' | 'is_null' | 'is_not_null';
  value?: unknown;
  logic?: 'AND' | 'OR';
}

export interface RuleAction {
  type: 'grant_access' | 'revoke_access';
  appId?: string;
}

export function evaluateConditions(conditions: Condition[], userProfile: Record<string, unknown>): boolean {
  if (!conditions || conditions.length === 0) return true;

  // Default: AND logic between conditions
  return conditions.every((condition) => {
    const fieldValue = userProfile[condition.field];
    switch (condition.operator) {
      case 'equals':
        return fieldValue === condition.value;
      case 'not_equals':
        return fieldValue !== condition.value;
      case 'contains':
        return typeof fieldValue === 'string' && typeof condition.value === 'string'
          && fieldValue.toLowerCase().includes(condition.value.toLowerCase());
      case 'in':
        return Array.isArray(condition.value) && condition.value.includes(fieldValue);
      case 'not_in':
        return Array.isArray(condition.value) && !condition.value.includes(fieldValue);
      case 'starts_with':
        return typeof fieldValue === 'string' && typeof condition.value === 'string'
          && fieldValue.toLowerCase().startsWith(condition.value.toLowerCase());
      case 'is_null':
        return fieldValue === null || fieldValue === undefined;
      case 'is_not_null':
        return fieldValue !== null && fieldValue !== undefined;
      default:
        return false;
    }
  });
}
