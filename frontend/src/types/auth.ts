export type Role = 'FARMER' | 'SHOP_OWNER' | 'ADMIN'

export interface AuthUser {
  userId: number
  fullName: string
  email: string
  role: Role
}

export interface LoginResponse extends AuthUser {
  token: string
  tokenType: string
}

export const dashboardByRole: Record<Role, string> = {
  FARMER: '/farmer/dashboard',
  SHOP_OWNER: '/shop/dashboard',
  ADMIN: '/admin/dashboard',
}

export function isRole(value: unknown): value is Role {
  return value === 'FARMER' || value === 'SHOP_OWNER' || value === 'ADMIN'
}
