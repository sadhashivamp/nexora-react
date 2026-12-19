import { createApi } from '@reduxjs/toolkit/query/react'
import { axiosBaseQuery } from './axiosBaseQuery'

// One API slice for the whole app. Each feature adds its endpoints with injectEndpoints(),
// so features stay in their own folders but share one cache and one middleware.
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['Product', 'Category', 'Order', 'User'],
  keepUnusedDataFor: 120, // seconds a cache entry survives after the last component stops using it
  endpoints: () => ({}),
})
