import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const API = 'https://dummyjson.com'

export const testUser = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: '',
  role: 'admin',
}

export const customersFixture = Array.from({ length: 25 }, (_, index) => ({
  id: index + 1,
  firstName: ['Emily', 'Michael', 'Sophia', 'James', 'John'][index % 5],
  lastName: `Tester${index + 1}`,
  email: `user${index + 1}@example.com`,
  phone: '+1 555 0100',
  age: 20 + index,
  company: { name: 'Acme', title: 'Engineer' },
  address: { city: 'Phoenix', country: 'United States' },
}))

// Default handlers shared by every test. Individual tests override them with server.use().
export const handlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    const { username, password } = await request.json()
    if (username === 'emilys' && password === 'emilyspass') {
      return HttpResponse.json({
        ...testUser,
        accessToken: 'test-access',
        refreshToken: 'test-refresh',
      })
    }
    return HttpResponse.json({ message: 'Invalid credentials' }, { status: 400 })
  }),
  http.get(`${API}/auth/me`, ({ request }) =>
    request.headers.get('Authorization') === 'Bearer test-access'
      ? HttpResponse.json(testUser)
      : HttpResponse.json({ message: 'Invalid/expired Token!' }, { status: 401 }),
  ),
  http.get(`${API}/users`, ({ request }) => {
    const url = new URL(request.url)
    const limit = Number(url.searchParams.get('limit') ?? 30)
    const skip = Number(url.searchParams.get('skip') ?? 0)
    return HttpResponse.json({
      users: customersFixture.slice(skip, skip + limit),
      total: customersFixture.length,
    })
  }),
  http.get(`${API}/users/search`, ({ request }) => {
    const q = new URL(request.url).searchParams.get('q')?.toLowerCase() ?? ''
    const users = customersFixture.filter((user) =>
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(q),
    )
    return HttpResponse.json({ users, total: users.length })
  }),
  // The header's notification bell and global search run on every app page.
  http.get(`${API}/comments`, () => HttpResponse.json({ comments: [], total: 0 })),
  http.get(`${API}/products/search`, () => HttpResponse.json({ products: [], total: 0 })),
]

export const server = setupServer(...handlers)
