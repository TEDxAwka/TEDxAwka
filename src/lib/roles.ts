export type AppRole = "admin" | "editor";

export function isRoleAllowed(role: string, allowedRoles: readonly AppRole[]): boolean {
  return (role === "admin" || role === "editor") && allowedRoles.includes(role);
}
