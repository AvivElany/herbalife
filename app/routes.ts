import { index, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  index('routes/root-redirect.ts'),
  route(':lang', 'routes/layout.tsx', [
    index('routes/home.tsx'),
    route('products', 'routes/products.tsx'),
    route('cart', 'routes/cart.tsx'),
    route('articles', 'routes/articles.tsx'),
    route('articles/:slug', 'routes/article.tsx'),
    route('recommendations', 'routes/recommendations.tsx'),
    route('calculator', 'routes/calculator.tsx'),
    route('faq', 'routes/faq.tsx'),
    route('contact', 'routes/contact.tsx'),
    route('cancel', 'routes/cancel.tsx'),
    route('terms', 'routes/terms.tsx'),
    route('privacy', 'routes/privacy.tsx'),
    route('accessibility', 'routes/accessibility.tsx'),
    route('shipping-returns', 'routes/shipping-returns.tsx'),
    route('login', 'routes/login.tsx'),
    route('register', 'routes/register.tsx'),
    route('account', 'routes/account.tsx'),
    route('orders', 'routes/orders.tsx'),
    route('progress', 'routes/progress.tsx'),
    route('admin/users', 'routes/admin-users.tsx'),
    route('admin/audit', 'routes/admin-audit.tsx'),
  ]),
] satisfies RouteConfig
