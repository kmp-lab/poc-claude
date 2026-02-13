export const AdminDomain = {
  canDelete(
    adminId: string,
    targetId: string,
    totalAdminCount: number,
  ): { allowed: boolean; reason?: string } {
    if (adminId === targetId) {
      return { allowed: false, reason: '자기 자신은 삭제할 수 없습니다.' };
    }
    if (totalAdminCount <= 1) {
      return { allowed: false, reason: '최소 1명의 관리자가 유지되어야 합니다.' };
    }
    return { allowed: true };
  },
} as const;
