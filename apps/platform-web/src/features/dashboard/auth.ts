/**
 * Authentication boundary. Today this is a stub that always allows access in development.
 * TODO (real infrastructure required): replace with a real identity provider before any deployment.
 */
export interface Session { mode: "local-development"; user: string }

export function getSession(): Session {
  return { mode: "local-development", user: "local developer" };
}
