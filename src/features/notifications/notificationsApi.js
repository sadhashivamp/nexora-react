import { baseApi } from '@/services/baseApi'

const POLL_WINDOW_MS = 30_000

/*
 * There's no notifications API on DummyJSON, so recent comments stand in as "activity".
 * The offset moves every 30 seconds, so each poll can bring new items, like a real feed.
 */
export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
      query: () => {
        const window = Math.floor(Date.now() / POLL_WINDOW_MS)
        return { url: '/comments', params: { limit: 8, skip: (window * 3) % 300 } }
      },
      transformResponse: (data) =>
        (data?.comments ?? []).map((comment) => ({
          id: comment.id,
          title: `${comment.user?.fullName ?? comment.user?.username ?? 'Someone'} commented`,
          body: comment.body,
          postId: comment.postId,
        })),
    }),
  }),
})

export const { useGetNotificationsQuery } = notificationsApi
