import { EventEmitter } from 'node:events';

import { logger } from '../../utils/logger.js';

const emitter = new EventEmitter();
emitter.setMaxListeners(25);

/**
 * Listeners are intentionally fire-and-forget for side effects. Errors are
 * contained so a notification failure can never break a ticket operation.
 */
export function onDomainEvent(eventName, listener) {
  emitter.on(eventName, (event) => {
    Promise.resolve()
      .then(() => listener(event))
      .catch((error) => {
        logger.error(`Domain event listener failed for ${eventName}`, error);
      });
  });
}

export function emitDomainEvent(eventName, payload) {
  emitter.emit(eventName, {
    eventName,
    payload,
    occurredAt: new Date(),
  });
}
