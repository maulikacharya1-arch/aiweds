import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { Heart } from 'lucide-react'

import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Wedding Planner AI',
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header className="border-b px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <Heart size={20} className="text-rose-500" />
            Wedding Planner AI
          </Link>
          <nav className="flex gap-4 text-sm font-medium">
            <Link to="/wedding-planner" className="hover:opacity-70 transition-opacity">
              Planner
            </Link>
            <Link to="/faq" className="hover:opacity-70 transition-opacity">
              FAQ
            </Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

