// src/utils/userStore.ts

import fs from "fs";
import path from "path";
import config from "../config";
import { UsersStore, UserCredential } from "../types";

/**
 * Ensure the users.json file exists. If not, create it with an empty users array.
 */
export function initUsersStore(): void {
  const dir = path.dirname(config.usersFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(config.usersFilePath)) {
    const empty: UsersStore = { users: [] };
    fs.writeFileSync(config.usersFilePath, JSON.stringify(empty, null, 2), "utf-8");
  }
}

/**
 * Read and return all users from users.json.
 */
export function readUsers(): UsersStore {
  initUsersStore();
  const raw = fs.readFileSync(config.usersFilePath, "utf-8");
  return JSON.parse(raw) as UsersStore;
}

/**
 * Write an updated UsersStore back to users.json.
 */
export function writeUsers(store: UsersStore): void {
  fs.writeFileSync(config.usersFilePath, JSON.stringify(store, null, 2), "utf-8");
}

/**
 * Find a user by username.
 */
export function findUserByUsername(username: string): UserCredential | undefined {
  const store = readUsers();
  return store.users.find((u) => u.username === username);
}

/**
 * Find a user by username AND apiKey (for authentication).
 */
export function findUserByCredentials(
  username: string,
  apiKey: string
): UserCredential | undefined {
  const store = readUsers();
  return store.users.find((u) => u.username === username && u.apiKey === apiKey);
}

/**
 * Add a new user to the store.
 */
export function addUser(user: UserCredential): void {
  const store = readUsers();
  store.users.push(user);
  writeUsers(store);
}
