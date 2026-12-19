import { useState } from 'react'
import { useSelector } from 'react-redux'
import { SearchX, UserPlus } from 'lucide-react'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import Pagination from '@/components/ui/Pagination'
import SearchInput from '@/components/ui/SearchInput'
import Select from '@/components/ui/Select'
import { useToast } from '@/components/ui/toast/useToast'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { ROLE_LABELS, ROLES } from '@/features/auth/permissions'
import { usePermission } from '@/features/auth/usePermission'
import InviteUsersModal from '@/features/users/InviteUsersModal'
import { useGetUsersQuery, useUpdateUserRoleMutation } from '@/features/users/usersApi'
import { useListParams } from '@/hooks/useListParams'
import { formatNumber } from '@/utils/format'

const PAGE_SIZES = [10, 20, 50]
const ROLE_BADGE = { admin: 'brand', manager: 'warning', user: 'neutral' }

export default function UsersPage() {
  const { params, updateParams } = useListParams({
    pageSizes: PAGE_SIZES,
    sortableFields: [],
    filters: ['role'],
  })
  const { q, role, page, pageSize } = params
  const currentUser = useSelector(selectCurrentUser)
  const canManage = usePermission('users:manage')
  const toast = useToast()

  const { data, error, isLoading, isFetching, refetch } = useGetUsersQuery({
    q,
    role,
    page,
    pageSize,
  })
  const [updateUserRole] = useUpdateUserRoleMutation()
  const [isInviteOpen, setIsInviteOpen] = useState(false)
  const [pendingRoleChange, setPendingRoleChange] = useState(null) // { user, role }

  const users = data?.users ?? []
  const total = data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  async function applyRoleChange({ user, role: nextRole }) {
    setPendingRoleChange(null)
    try {
      await updateUserRole({ id: user.id, role: nextRole }).unwrap()
      toast.success(`${user.name} is now ${ROLE_LABELS[nextRole]} (demo API: not saved)`)
    } catch (updateError) {
      toast.error(`Couldn't change the role: ${updateError.message}`)
    }
  }

  function requestRoleChange(user, nextRole) {
    // Business rule (shown in the UI; the server must enforce it too):
    // you can't remove your own admin access by accident.
    if (user.username === currentUser?.username && nextRole !== ROLES.ADMIN) {
      setPendingRoleChange({ user, role: nextRole, isSelf: true })
      return
    }
    applyRoleChange({ user, role: nextRole })
  }

  const columns = [
    {
      key: 'user',
      header: 'User',
      cell: (user) => (
        <span className="flex items-center gap-3">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt=""
              loading="lazy"
              className="size-9 rounded-full bg-background object-cover"
            />
          ) : (
            <span className="size-9 rounded-full bg-background" />
          )}
          <span className="min-w-0">
            <span className="flex items-center gap-2 font-medium">
              {user.name}
              {user.username === currentUser?.username && <Badge variant="brand">You</Badge>}
            </span>
            <span className="block truncate text-xs text-muted">{user.email}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'username',
      header: 'Username',
      className: 'hidden md:table-cell',
      cell: (user) => <code className="text-xs">{user.username}</code>,
    },
    {
      key: 'department',
      header: 'Department',
      className: 'hidden lg:table-cell',
      cell: (user) => <span className="text-muted">{user.department}</span>,
    },
    {
      key: 'role',
      header: 'Role',
      align: 'right',
      cell: (user) =>
        canManage ? (
          <select
            value={user.role}
            onChange={(event) => requestRoleChange(user, event.target.value)}
            aria-label={`Role for ${user.name}`}
            className="h-8 rounded-lg border border-border bg-surface px-2 text-sm"
          >
            {Object.values(ROLES).map((option) => (
              <option key={option} value={option}>
                {ROLE_LABELS[option]}
              </option>
            ))}
          </select>
        ) : (
          <Badge variant={ROLE_BADGE[user.role]}>{ROLE_LABELS[user.role]}</Badge>
        ),
    },
  ]

  return (
    <>
      <title>Users · NEXORA</title>
      <PageHeader
        title="Users"
        description={isLoading ? 'Loading…' : `${formatNumber(total)} team members`}
        actions={
          canManage && (
            <Button
              onClick={() => setIsInviteOpen(true)}
              leftIcon={<UserPlus className="size-4" aria-hidden="true" />}
            >
              Invite people
            </Button>
          )
        }
      />

      <Card className="mt-6">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-end">
          <SearchInput
            value={q}
            onSearch={(text) => updateParams({ q: text, page: 1 }, { replace: true })}
            placeholder="Search users…"
            aria-label="Search users"
            className="sm:w-72"
          />
          <div className="sm:w-44">
            <Select
              aria-label="Filter by role"
              value={role}
              onChange={(event) => updateParams({ role: event.target.value, page: 1 })}
            >
              <option value="">All roles</option>
              {Object.values(ROLES).map((option) => (
                <option key={option} value={option}>
                  {ROLE_LABELS[option]}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {error && !data ? (
          <ErrorState title="Couldn't load users" error={error} onRetry={refetch} />
        ) : !isLoading && users.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No users match these filters"
            action={
              <Button
                variant="secondary"
                onClick={() => updateParams({ q: '', role: '', page: 1 })}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <DataTable
            caption="Users"
            columns={columns}
            rows={users}
            isLoading={isLoading}
            isFetching={isFetching}
            skeletonRows={pageSize}
          />
        )}

        {!isLoading && total > 0 && (
          <div className="flex justify-end border-t border-border px-4 py-3">
            <Pagination
              page={page}
              pageCount={pageCount}
              onPageChange={(next) => updateParams({ page: next })}
            />
          </div>
        )}
      </Card>

      {isInviteOpen && <InviteUsersModal onClose={() => setIsInviteOpen(false)} />}

      <Modal
        isOpen={Boolean(pendingRoleChange)}
        onClose={() => setPendingRoleChange(null)}
        title="Remove your own admin access?"
        description="You'll lose access to this page immediately. Another admin would have to give it back."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPendingRoleChange(null)}>
              Keep Admin
            </Button>
            <Button variant="danger" onClick={() => applyRoleChange(pendingRoleChange)}>
              Change my role
            </Button>
          </>
        }
      />
    </>
  )
}
