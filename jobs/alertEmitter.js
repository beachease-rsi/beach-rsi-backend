/**
 * Alert Emitter — Shared EventEmitter for SSE broadcasting
 *
 * All parts of the app import this singleton to:
 *   - emit alerts:  alertEmitter.emit("alert:goa", payload)
 *   - listen:       alertEmitter.on("alert:goa", handler)
 *
 * Using EventEmitter.setMaxListeners to handle many SSE connections.
 */

const { EventEmitter } = require("events");

const alertEmitter = new EventEmitter();

// Allow many simultaneous SSE connections without Node.js warnings
alertEmitter.setMaxListeners(500);

module.exports = alertEmitter;
