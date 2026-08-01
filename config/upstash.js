/**
 * Upstash configuration.
 *
 * This file creates and exports a single Upstash client instance that can be
 * reused throughout the application. Centralizing the client avoids duplicate
 * configuration, keeps credentials in one place, and makes future maintenance
 * easier if the connection settings ever change.
 */

import { Client as WorkflowClient } from "@upstash/workflow";

import { QSTASH_TOKEN, QSTASH_URL } from "./env.js";

export const workflowClient = new WorkflowClient({
  // Optional
  // Base URL of the QStash API.
  // Leave this alone unless:
  // - you're using a custom endpoint,
  // - Upstash instructs you to,
  // - you're testing against another environment.
  //
  // Default:
  // "https://qstash.upstash.io"
  baseUrl: QSTASH_URL,
  // Required
  // Your QStash API token.
  // Used to authenticate every request to Upstash.
  // Usually stored in .env for security.
  token: QSTASH_TOKEN,
});
