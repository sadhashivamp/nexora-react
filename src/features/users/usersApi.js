import { baseApi } from '@/services/baseApi'
import { normalizeRole } from '@/features/auth/permissions'

const FIELDS = 'firstName,lastName,email,username,image,role,company'

// NEXORA calls DummyJSON's "moderator" role "manager".
const toApiRole = (role) => (role === 'manager' ? 'moderator' : role)

function toUser(raw) {
  return {
    id: raw.id,
    name: `${raw.firstName ?? ''} ${raw.lastName ?? ''}`.trim(),
    email: raw.email ?? '',
    username: raw.username ?? '',
    avatar: raw.image ?? null,
    department: raw.company?.department ?? '',
    role: normalizeRole(raw.role),
  }
}

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({
      async queryFn({ q, role, page, pageSize }, _api, _extra, baseQuery) {
        const skip = (page - 1) * pageSize

        // Search + role can't be combined on the API: fetch by role, then filter in the browser.
        if (role && q) {
          const result = await baseQuery({
            url: '/users/filter',
            params: { key: 'role', value: toApiRole(role), limit: 0, select: FIELDS },
          })
          if (result.error) return { error: result.error }
          const needle = q.toLowerCase()
          const items = (result.data?.users ?? [])
            .map(toUser)
            .filter((user) =>
              `${user.name} ${user.email} ${user.username}`.toLowerCase().includes(needle),
            )
          return { data: { users: items.slice(skip, skip + pageSize), total: items.length } }
        }

        const params = { limit: pageSize, skip, select: FIELDS }
        let url = '/users'
        if (role) {
          url = '/users/filter'
          Object.assign(params, { key: 'role', value: toApiRole(role) })
        } else if (q) {
          url = '/users/search'
          params.q = q
        }
        const result = await baseQuery({ url, params })
        if (result.error) return { error: result.error }
        return {
          data: {
            users: (result.data?.users ?? []).map(toUser),
            total: Number.isFinite(result.data?.total) ? result.data.total : 0,
          },
        }
      },
      providesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // DummyJSON doesn't save the change, so the cache is updated by hand (see productsApi).
    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        data: { role: toApiRole(role) },
      }),
      async onQueryStarted({ id, role }, { dispatch, getState, queryFulfilled }) {
        // Optimistic: change every cached list now, undo on failure.
        const patches = usersApi.util.selectCachedArgsForQuery(getState(), 'getUsers').map((args) =>
          dispatch(
            usersApi.util.updateQueryData('getUsers', args, (draft) => {
              const user = draft.users.find((item) => item.id === id)
              if (user) user.role = role
            }),
          ),
        )
        try {
          await queryFulfilled
        } catch {
          patches.forEach((patch) => patch.undo())
        }
      },
    }),

    inviteUser: builder.mutation({
      query: ({ name, email, role }) => {
        const [firstName, ...rest] = name.trim().split(/\s+/)
        return {
          url: '/users/add',
          method: 'POST',
          data: { firstName, lastName: rest.join(' '), email, role: toApiRole(role) },
        }
      },
    }),
  }),
})

export const { useGetUsersQuery, useUpdateUserRoleMutation, useInviteUserMutation } = usersApi
