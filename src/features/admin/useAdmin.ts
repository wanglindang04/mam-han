import { useOutletContext } from "react-router-dom";
import type { AdminUser } from "./admin-model";
export function useAdmin() {
  const { admin } = useOutletContext<{ admin: AdminUser }>();
  return {
    admin,
    can: (permission: string) => admin.permissions.includes(permission),
  };
}
