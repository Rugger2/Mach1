import { EventEmitter } from 'events';

export interface UserCreatedEvent {
  userId: string;
  user: Record<string, unknown>;
}

export interface UserUpdatedEvent {
  userId: string;
  changes: Record<string, unknown>;
}

export interface UserStatusChangedEvent {
  userId: string;
  previousStatus: string;
  newStatus: string;
}

export interface UserDeactivatedEvent {
  userId: string;
}

export interface AccessGrantedEvent {
  userId: string;
  appId: string;
  accessId: string;
  grantedBy: string;
}

export interface AccessRevokedEvent {
  userId: string;
  appId: string;
  accessId: string;
  revokedBy: string;
}

export type EventMap = {
  'user.created': UserCreatedEvent;
  'user.updated': UserUpdatedEvent;
  'user.status.changed': UserStatusChangedEvent;
  'user.deactivated': UserDeactivatedEvent;
  'access.granted': AccessGrantedEvent;
  'access.revoked': AccessRevokedEvent;
};

class TypedEventBus {
  private emitter = new EventEmitter();

  emit<K extends keyof EventMap>(event: K, data: EventMap[K]): void {
    this.emitter.emit(event, data);
  }

  on<K extends keyof EventMap>(event: K, listener: (data: EventMap[K]) => void): void {
    this.emitter.on(event, listener);
  }

  off<K extends keyof EventMap>(event: K, listener: (data: EventMap[K]) => void): void {
    this.emitter.off(event, listener);
  }
}

export const eventBus = new TypedEventBus();
