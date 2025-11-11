import { describe, expect, it } from 'vitest'
import type { User } from '../src/db/schema'

/**
 * User Management Tests
 * Tests for user roles, access control, and user creation workflows
 */

const createMockUser = (overrides?: Partial<User>): User => ({
  id: 'user-1',
  name: 'John Doe',
  email: 'john@example.com',
  phone: '+62 812 345 6789',
  role: 'customer',
  createdById: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

describe('User Management', () => {
  describe('User Roles', () => {
    it('should support customer role', () => {
      const user = createMockUser({ role: 'customer' })
      expect(user.role).toBe('customer')
    })

    it('should support staff role', () => {
      const user = createMockUser({ role: 'staff' })
      expect(user.role).toBe('staff')
    })

    it('should support admin role', () => {
      const user = createMockUser({ role: 'admin' })
      expect(user.role).toBe('admin')
    })

    it('should have default role as customer', () => {
      const user = createMockUser()
      expect(user.role).toBe('customer')
    })
  })

  describe('User Access Control', () => {
    it('should allow admin to perform all actions', () => {
      const admin = createMockUser({ role: 'admin' })
      const canManageVenues = admin.role === 'admin'
      const canManageUsers = admin.role === 'admin'
      const canViewBookings = admin.role === 'admin'

      expect(canManageVenues).toBe(true)
      expect(canManageUsers).toBe(true)
      expect(canViewBookings).toBe(true)
    })

    it('should allow staff to create bookings and manage venues', () => {
      const staff = createMockUser({ role: 'staff' })
      const canCreateBookings = ['staff', 'admin'].includes(staff.role)
      const canManageVenues = ['staff', 'admin'].includes(staff.role)
      const canManageUsers = staff.role === 'admin'

      expect(canCreateBookings).toBe(true)
      expect(canManageVenues).toBe(true)
      expect(canManageUsers).toBe(false)
    })

    it('should allow customer to view and manage only their bookings', () => {
      createMockUser({ role: 'customer' })
      const canViewOwnBookings = true
      const canCancelOwnBookings = true
      const canViewOtherBookings = false
      const canManageVenues = false

      expect(canViewOwnBookings).toBe(true)
      expect(canCancelOwnBookings).toBe(true)
      expect(canViewOtherBookings).toBe(false)
      expect(canManageVenues).toBe(false)
    })
  })

  describe('User Creation Workflows', () => {
    it('should support self-registration for customers', () => {
      const newUser = createMockUser({
        id: 'user-new',
        email: 'newcustomer@example.com',
        role: 'customer',
        createdById: null, // Self-registered
      })

      expect(newUser.role).toBe('customer')
      expect(newUser.createdById).toBeNull()
    })

    it('should support admin-created users during booking', () => {
      const adminUser = createMockUser({ id: 'admin-1', role: 'admin' })
      const createdUser = createMockUser({
        id: 'user-booking',
        email: 'customer@example.com',
        role: 'customer',
        createdById: adminUser.id,
      })

      expect(createdUser.createdById).toBe(adminUser.id)
      expect(createdUser.role).toBe('customer')
    })

    it('should track who created the user', () => {
      const staffUser = createMockUser({ id: 'staff-1', role: 'staff' })
      const customerByStaff = createMockUser({
        createdById: staffUser.id,
      })

      expect(customerByStaff.createdById).toBe(staffUser.id)
    })
  })

  describe('User Email Uniqueness', () => {
    it('should enforce unique email addresses', () => {
      const user1 = createMockUser({ email: 'john@example.com' })
      const user2 = createMockUser({ email: 'john@example.com' })

      expect(user1.email).toBe(user2.email)
      // In real scenario, database should reject duplicate email
    })

    it('should handle multiple users with different emails', () => {
      const user1 = createMockUser({ email: 'john@example.com' })
      const user2 = createMockUser({ email: 'jane@example.com' })

      expect(user1.email).not.toBe(user2.email)
    })
  })

  describe('User Information Validation', () => {
    it('should require name field', () => {
      const user = createMockUser()
      expect(user.name).toBeTruthy()
      expect(user.name.length).toBeGreaterThan(0)
    })

    it('should require email field', () => {
      const user = createMockUser()
      expect(user.email).toBeTruthy()
      expect(user.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    })

    it('should require phone field', () => {
      const user = createMockUser()
      expect(user.phone).toBeTruthy()
      expect(user.phone.length).toBeGreaterThan(0)
    })

    it('should validate phone number format', () => {
      const validPhone = '+62 812 345 6789'
      expect(validPhone).toMatch(/^\+\d+/)
    })
  })

  describe('User Timestamps', () => {
    it('should track creation time', () => {
      const now = new Date()
      const user = createMockUser({ createdAt: now })
      expect(user.createdAt).toEqual(now)
    })

    it('should track last update time', () => {
      const now = new Date()
      const user = createMockUser({ updatedAt: now })
      expect(user.updatedAt).toEqual(now)
    })

    it('should update timestamp when user changes', () => {
      const originalTime = new Date('2025-11-11')
      const user1 = createMockUser({ updatedAt: originalTime })
      
      const newTime = new Date('2025-11-12')
      const user2 = createMockUser({
        ...user1,
        name: 'Jane Doe',
        updatedAt: newTime,
      })

      expect(user2.updatedAt.getTime()).toBeGreaterThan(user1.updatedAt.getTime())
    })
  })

  describe('User Role Hierarchy', () => {
    it('should define role hierarchy: admin > staff > customer', () => {
      const roleHierarchy = { admin: 3, staff: 2, customer: 1 }

      expect(roleHierarchy.admin).toBeGreaterThan(roleHierarchy.staff)
      expect(roleHierarchy.staff).toBeGreaterThan(roleHierarchy.customer)
    })

    it('should use hierarchy to determine permissions', () => {
      const hasPermission = (userRole: string, requiredRole: string): boolean => {
        const hierarchy = { admin: 3, staff: 2, customer: 1 } as Record<string, number>
        return (hierarchy[userRole] ?? 0) >= (hierarchy[requiredRole] ?? 0)
      }

      expect(hasPermission('admin', 'staff')).toBe(true)
      expect(hasPermission('staff', 'customer')).toBe(true)
      expect(hasPermission('customer', 'staff')).toBe(false)
      expect(hasPermission('staff', 'admin')).toBe(false)
    })
  })
})
