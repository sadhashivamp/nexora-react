import {
  FlaskConical,
  LayoutDashboard,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  UserCog,
  UsersRound,
} from 'lucide-react'

// One source of truth for the sidebar. Adding a page = one line here + one route.
// `permission` hides an item from users who can't open it (the route is guarded separately).
export const NAV_SECTIONS = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Customers', to: '/customers', icon: UsersRound },
      { label: 'Products', to: '/products', icon: Package },
      { label: 'Orders', to: '/orders', icon: ShoppingCart },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Users', to: '/users', icon: UserCog, permission: 'users:view' },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
  {
    title: 'Developer',
    items: [
      { label: 'UI kit', to: '/ui-kit', icon: Palette },
      { label: 'API playground', to: '/api-playground', icon: FlaskConical },
    ],
  },
]
