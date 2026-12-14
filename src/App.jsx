import { useEffect, useRef } from 'react'
import { useApp } from './state/AppContext.jsx'
import { useI18n } from './lib/i18n.jsx'
import { useRoute } from './lib/router.js'
import { Header, MobileNav, Footer } from './components/Layout.jsx'
import { CompareBar } from './components/CompareBar.jsx'
import { InquiryModal } from './components/InquiryModal.jsx'
import { AuthModal } from './components/Auth.jsx'
import { ConfirmDialog, Toasts } from './components/Modal.jsx'
import { Logo } from './components/Logo.jsx'
import { HomePage } from './pages/Home.jsx'
import { CatalogPage } from './pages/Catalog.jsx'
import { ProductPage } from './pages/Product.jsx'
import { FavoritesPage, ComparePage, AccountPage } from './pages/UserPages.jsx'
import { AdminPage } from './pages/admin/Admin.jsx'
import { NotFoundPage } from './pages/NotFound.jsx'

function Page({ route }) {
  const [first, second] = route.parts
  switch (first) {
    case undefined: return <HomePage />
    case 'catalog': return <CatalogPage slug={second} />
    case 'item': return <ProductPage id={second} />
    case 'favorites': return <FavoritesPage />
    case 'compare': return <ComparePage />
    case 'account': return <AccountPage />
    case 'admin': return <AdminPage parts={route.parts} />
    default: return <NotFoundPage />
  }
}

export default function App() {
  const { status, loadError } = useApp()
  const { t } = useI18n()
  const route = useRoute()
  const lastPath = useRef(route.path)

  // New page → back to the top (filter changes keep the scroll position).
  useEffect(() => {
    if (lastPath.current !== route.path) {
      lastPath.current = route.path
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
    }
  }, [route.path])

  if (status === 'loading') {
    return (
      <div className="boot">
        <Logo />
        <span className="boot__bar" />
        <span className="sr-only">{t('c.loading')}</span>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="boot">
        <Logo />
        <p className="muted">{t('c.error')}</p>
        <code className="small">{String(loadError?.message || loadError)}</code>
        <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>↻</button>
      </div>
    )
  }

  const isAdmin = route.parts[0] === 'admin'

  return (
    <div className={`app ${isAdmin ? 'app--admin' : ''}`}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} key={route.path} className="page-enter">
        <Page route={route} />
      </main>
      {!isAdmin && <Footer />}
      <CompareBar />
      <MobileNav />
      <InquiryModal />
      <AuthModal />
      <ConfirmDialog />
      <Toasts />
    </div>
  )
}
