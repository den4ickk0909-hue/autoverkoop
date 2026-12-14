// Log in / sign up form (used in a modal and on the account and admin pages).
import { useState } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { DEMO_ADMIN } from '../lib/demoAdmin.js'
import { Modal } from './Modal.jsx'
import { Icon } from './Icon.jsx'

export function AuthForm({ initialTab = 'login', reason, onSuccess, showDemoAdmin = true }) {
  const { api, mode, toast } = useApp()
  const { t, errorText } = useI18n()
  const [tab, setTab] = useState(initialTab)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    try {
      if (tab === 'login') {
        const s = await api.signIn({ email, password })
        toast(t('auth.welcome', { name: s?.profile?.name || s?.user?.email || '' }))
        onSuccess?.(s)
      } else {
        const r = await api.signUp({ email, password, name })
        if (r.needsConfirm) {
          setInfo(t('auth.confirm'))
          setTab('login')
        } else {
          toast(t('auth.created'))
          onSuccess?.(r.session)
        }
      }
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <div className="seg seg--block" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'login'} className={tab === 'login' ? 'on' : ''} onClick={() => { setTab('login'); setError('') }}>
          {t('auth.login')}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'signup'} className={tab === 'signup' ? 'on' : ''} onClick={() => { setTab('signup'); setError('') }}>
          {t('auth.signup')}
        </button>
      </div>

      {reason && <p className="auth__reason"><Icon name="info" size={18} /> {reason}</p>}
      {info && <p className="notice notice--ok" role="status">{info}</p>}

      <form onSubmit={submit} className="auth__form" noValidate>
        {tab === 'signup' && (
          <label className="field">
            <span>{t('auth.name')}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
        )}
        <label className="field">
          <span>{t('auth.email')}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required data-autofocus />
        </label>
        <label className="field">
          <span>{t('auth.password')}</span>
          <span className="field__pw">
            <input
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              minLength={6}
              required
            />
            <button type="button" className="iconbtn iconbtn--ghost" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? t('auth.hide') : t('auth.show')}>
              <Icon name={showPw ? 'eyeOff' : 'eye'} size={18} />
            </button>
          </span>
          {tab === 'signup' && <small className="muted">{t('auth.pwHint')}</small>}
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? t('c.loading') : tab === 'login' ? t('auth.login') : t('auth.create')}
        </button>
      </form>

      {mode === 'demo' && (
        <div className="auth__demo">
          <p className="small muted"><Icon name="info" size={16} /> {t('auth.demo')}</p>
          {showDemoAdmin && (
            <>
              <p className="small">{t('auth.demoAdmin', DEMO_ADMIN)}</p>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setTab('login')
                  setEmail(DEMO_ADMIN.email)
                  setPassword(DEMO_ADMIN.password)
                }}
              >
                {t('auth.useDemo')}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function AuthModal() {
  const { authModal, closeAuth, afterLogin } = useApp()
  const { t } = useI18n()
  const reason = authModal?.reason === 'fav' ? t('auth.reasonFav') : authModal?.reason === 'admin' ? t('auth.reasonAdmin') : null
  return (
    <Modal open={!!authModal} onClose={closeAuth} title={t('nav.account')} size="sm" variant="sheet">
      {authModal && (
        <div className="modal__body">
          <AuthForm
            initialTab={authModal.tab || 'login'}
            reason={reason}
            onSuccess={async () => {
              const after = authModal.after
              closeAuth()
              if (after) await afterLogin(after)
            }}
          />
        </div>
      )}
    </Modal>
  )
}
