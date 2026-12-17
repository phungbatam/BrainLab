export type AccountRole = 'Quản trị viên' | 'Giảng viên' | 'Học viên' | 'Demo'

export interface ManagedAccount {
  username: string
  email: string
  passwordHash: string
  salt: string
  displayName: string
  role: AccountRole
  note?: string
}

// Username: admin
// Mật khẩu: BrainLab@2026

/**
 * Danh sách tài khoản do quản trị viên cấp.
 * Chỉ sửa các giá trị trong file này; ứng dụng không cung cấp đăng ký công khai.
 */
export const managedAccounts: ManagedAccount[] = [
  {
    username: 'admin',
    email: 'admin@brainlab.vn',
    salt: 'BRainLAB-A9x7',
    passwordHash: 'ec4f4a9736b889c44dba0d7946e70477e2e405e2ef920b95e090a066c93b6bfd',
    displayName: 'Quản trị viên BrainLab',
    role: 'Quản trị viên',
    note: 'Tài khoản quản trị hệ thống',
  },
  {
    username: 'demo',
    email: 'demo@brainlab.vn',
    salt: 'BRAINLAB-D3m0',
    passwordHash: 'dda632d353e7ead4b578436736546bb822561a2a811dad358da536fb46bee95e',
    displayName: 'Người dùng Demo',
    role: 'Demo',
    note: 'Tài khoản thử nghiệm nội dung và tiến độ',
  },
  {
    username: 'student',
    email: 'student@brainlab.vn',
    salt: 'BRAINLAB-S7ud',
    passwordHash: '65a9cc800fed94d944fa4bc7df0bdd65769f261f615da90f16cf3215ab90cf2f',
    displayName: 'Học viên BrainLab',
    role: 'Học viên',
  },
]
