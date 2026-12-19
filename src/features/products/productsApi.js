import { baseApi } from '@/services/baseApi'

const LIST_FIELDS =
  'title,category,price,discountPercentage,rating,stock,brand,thumbnail,availabilityStatus'

// Map the server shape once, with safe fallbacks.
function toProduct(raw) {
  return {
    id: raw.id,
    title: raw.title ?? 'Untitled',
    description: raw.description ?? '',
    category: raw.category ?? 'uncategorized',
    brand: raw.brand ?? '',
    price: Number(raw.price) || 0,
    discountPercentage: Number(raw.discountPercentage) || 0,
    rating: Number(raw.rating) || 0,
    stock: Number.isFinite(Number(raw.stock)) ? Number(raw.stock) : 0,
    thumbnail: raw.thumbnail ?? null,
    images: raw.images ?? (raw.thumbnail ? [raw.thumbnail] : []),
    reviews: raw.reviews ?? [],
    tags: raw.tags ?? [],
    sku: raw.sku ?? '',
    warrantyInformation: raw.warrantyInformation ?? '',
    shippingInformation: raw.shippingInformation ?? '',
    returnPolicy: raw.returnPolicy ?? '',
    isLocal: raw.isLocal ?? false, // created in this browser only (DummyJSON doesn't save new products)
  }
}

const compare = (sortBy, order) => (a, b) => {
  const direction = order === 'desc' ? -1 : 1
  const left = a[sortBy]
  const right = b[sortBy]
  if (typeof left === 'string') return left.localeCompare(right) * direction
  return (left - right) * direction
}

/*
 * IMPORTANT, and a good interview story: DummyJSON simulates writes but never saves them.
 * With a real backend, mutations would use `invalidatesTags` and RTK Query would refetch.
 * Here a refetch would make the change disappear, so mutations update the cache directly
 * with `updateQueryData` (optimistically for delete, after success for create/update).
 */

const isUnfiltered = (args) => !args.q && !args.category

// Apply `recipe` to every cached page of getProducts (all searches, filters and pages).
function updateAllProductLists(dispatch, getState, recipe) {
  const patches = []
  const cachedArgs = productsApi.util.selectCachedArgsForQuery(getState(), 'getProducts')
  cachedArgs.forEach((args) => {
    patches.push(
      dispatch(
        productsApi.util.updateQueryData('getProducts', args, (draft) => recipe(draft, args)),
      ),
    )
  })
  return patches // each patch has .undo() for rollback
}

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query({
      // A custom queryFn because DummyJSON can't search inside a category; in that case we
      // fetch the (small) category and filter, sort and paginate in the browser.
      async queryFn({ q, category, page, pageSize, sortBy, order }, _api, _extra, baseQuery) {
        const skip = (page - 1) * pageSize

        if (category && q) {
          const result = await baseQuery({
            url: `/products/category/${category}`,
            params: { limit: 0 },
          })
          if (result.error) return { error: result.error }
          let items = (result.data?.products ?? []).map(toProduct)
          const needle = q.toLowerCase()
          items = items.filter((product) =>
            `${product.title} ${product.brand}`.toLowerCase().includes(needle),
          )
          if (sortBy) items.sort(compare(sortBy, order))
          return { data: { products: items.slice(skip, skip + pageSize), total: items.length } }
        }

        const params = { limit: pageSize, skip, select: LIST_FIELDS }
        if (sortBy) Object.assign(params, { sortBy, order })
        let url = '/products'
        if (category) url = `/products/category/${category}`
        else if (q) {
          url = '/products/search'
          params.q = q
        }

        const result = await baseQuery({ url, params })
        if (result.error) return { error: result.error }
        return {
          data: {
            products: (result.data?.products ?? []).map(toProduct),
            total: Number.isFinite(result.data?.total) ? result.data.total : 0,
          },
        }
      },
      providesTags: (result) => [
        { type: 'Product', id: 'LIST' },
        ...(result?.products ?? []).map((product) => ({ type: 'Product', id: product.id })),
      ],
    }),

    getProduct: builder.query({
      query: (id) => ({ url: `/products/${id}` }),
      transformResponse: toProduct,
      providesTags: (_result, _error, id) => [{ type: 'Product', id: Number(id) }],
    }),

    getCategories: builder.query({
      query: () => ({ url: '/products/categories' }),
      transformResponse: (data) =>
        (Array.isArray(data) ? data : []).map((item) => ({ slug: item.slug, name: item.name })),
      keepUnusedDataFor: 60 * 60, // categories rarely change: keep them for an hour
    }),

    addProduct: builder.mutation({
      query: (body) => ({ url: '/products/add', method: 'POST', data: body }),
      // DummyJSON returns id 195 for every new product, so give each one a unique local id.
      transformResponse: (data) => toProduct({ ...data, id: Date.now(), isLocal: true }),
      // Pessimistic update: only touch the cache after the server said OK.
      async onQueryStarted(_body, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: product } = await queryFulfilled
          updateAllProductLists(dispatch, getState, (draft, args) => {
            // A new product belongs to every unfiltered list, but we can't know if it matches a
            // search or category filter, so only unfiltered lists change.
            if (!isUnfiltered(args)) return
            if (args.page === 1) {
              draft.products.unshift(product)
              if (draft.products.length > args.pageSize) draft.products.pop()
            }
            draft.total += 1
          })
          dispatch(productsApi.util.upsertQueryData('getProduct', String(product.id), product))
        } catch {
          // The component shows the error from the mutation hook.
        }
      },
    }),

    updateProduct: builder.mutation({
      // Products created in this browser don't exist on the server, so skip the request for them.
      async queryFn({ id, changes, isLocal }, _api, _extra, baseQuery) {
        if (isLocal) return { data: { id, ...changes } }
        const result = await baseQuery({ url: `/products/${id}`, method: 'PATCH', data: changes })
        return result.error ? { error: result.error } : { data: { ...changes, id } }
      },
      async onQueryStarted({ id, changes }, { dispatch, getState, queryFulfilled }) {
        try {
          await queryFulfilled
          updateAllProductLists(dispatch, getState, (draft) => {
            const product = draft.products.find((item) => item.id === id)
            if (product) Object.assign(product, changes)
          })
          dispatch(
            productsApi.util.updateQueryData('getProduct', String(id), (draft) => {
              Object.assign(draft, changes)
            }),
          )
        } catch {
          // handled by the caller
        }
      },
    }),

    deleteProduct: builder.mutation({
      async queryFn({ id, isLocal }, _api, _extra, baseQuery) {
        if (isLocal) return { data: { id, isDeleted: true } }
        const result = await baseQuery({ url: `/products/${id}`, method: 'DELETE' })
        return result.error ? { error: result.error } : { data: result.data }
      },
      // OPTIMISTIC update: remove the row immediately; put it back if the server fails.
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        const patches = updateAllProductLists(dispatch, getState, (draft, args) => {
          const before = draft.products.length
          draft.products = draft.products.filter((product) => product.id !== id)
          const wasOnThisPage = draft.products.length < before
          // Unfiltered lists always contain the product (maybe on another page); filtered lists
          // only if it was in their results.
          if (wasOnThisPage || isUnfiltered(args)) draft.total = Math.max(0, draft.total - 1)
        })
        try {
          await queryFulfilled
        } catch {
          patches.forEach((patch) => patch.undo()) // rollback
        }
      },
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useGetCategoriesQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productsApi
