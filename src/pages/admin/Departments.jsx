// Admin: create, rename, reorder and delete departments.
import { useMemo, useState } from 'react'
import { useApp } from '../../state/AppContext.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import { slugify } from '../../lib/format.js'
import { KINDS, KIND_LABEL, DEPT_ICONS } from '../../lib/specs.js'
import { Icon } from '../../components/Icon.jsx'
import { Modal } from '../../components/Modal.jsx'

const EMPTY = { id: null, name: { nl: '', uk: '' }, slug: '', kind: 'part', icon: 'box' }

export function DepartmentsAdmin() {
  const { api, categories, products, reload, toast, toastError, askConfirm } = useApp()
  const { t, tr } = useI18n()
  const [editing, setEditing] = useState(null)

  const counts = useMemo(() => {
    const c = {}
    products.forEach((p) => { c[p.categoryId] = (c[p.categoryId] || 0) + 1 })
    return c
  }, [products])

  const move = async (index, dir) => {
    const ids = categories.map((c) => c.id)
    const j = index + dir
    if (j < 0 || j >= ids.length) return
    ;[ids[index], ids[j]] = [ids[j], ids[index]]
    try {
      await api.reorderCategories(ids)
      await reload()
    } catch (e) {
      toastError(e)
    }
  }

  const remove = async (cat) => {
    const ok = await askConfirm({ title: t('c.delete'), text: t('dept.deleteQ', { name: tr(cat.name) }), danger: true, okLabel: t('c.delete') })
    if (!ok) return
    try {
      await api.deleteCategory(cat.id)
      await reload()
      toast(t('dept.deleted'))
    } catch (e) {
      toastError(e)
    }
  }

  return (
    <>
      <div className="admin__head">
        <div>
          <h1 className="h2">{t('adm.depts')}</h1>
          <p className="muted small">{t('dept.hint')}</p>
        </div>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing({ ...EMPTY, name: { nl: '', uk: '' } })}>
          <Icon name="plus" size={16} /> {t('dept.add')}
        </button>
      </div>

      <ul className="deptlist">
        {categories.map((c, i) => (
          <li key={c.id} className="deptrow">
            <span className="deptrow__icon"><Icon name={c.icon} size={22} /></span>
            <span className="deptrow__main">
              <strong>{tr(c.name)}</strong>
              <span className="small muted">
                NL: {c.name?.nl || '—'} · UA: {c.name?.uk || '—'} · /{c.slug}
              </span>
              <span className="small">{tr(KIND_LABEL[c.kind])}</span>
            </span>
            <span className="pill">{t('dept.count', { n: counts[c.id] || 0 })}</span>
            <span className="deptrow__actions">
              <button type="button" className="iconbtn iconbtn--ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t('dept.up')}><Icon name="chevronUp" size={18} /></button>
              <button type="button" className="iconbtn iconbtn--ghost" onClick={() => move(i, 1)} disabled={i === categories.length - 1} aria-label={t('dept.down')}><Icon name="chevronDown" size={18} /></button>
              <a className="iconbtn iconbtn--ghost" href={`#/catalog/${encodeURIComponent(c.slug)}`} aria-label={t('dept.view')}><Icon name="eye" size={18} /></a>
              <a className="iconbtn iconbtn--ghost" href={`#/admin/products/new?cat=${c.id}`} aria-label={t('adm.newProduct')}><Icon name="plus" size={18} /></a>
              <button type="button" className="iconbtn iconbtn--ghost" onClick={() => setEditing({ ...c, name: { nl: c.name?.nl || '', uk: c.name?.uk || '' } })} aria-label={t('c.edit')}><Icon name="edit" size={18} /></button>
              <button type="button" className="iconbtn iconbtn--ghost iconbtn--danger" onClick={() => remove(c)} aria-label={t('c.delete')}><Icon name="trash" size={18} /></button>
            </span>
          </li>
        ))}
      </ul>

      <DepartmentForm
        value={editing}
        onClose={() => setEditing(null)}
        onSave={async (cat) => {
          try {
            await api.saveCategory(cat)
            await reload()
            toast(t('dept.saved'))
            setEditing(null)
          } catch (e) {
            toastError(e)
          }
        }}
      />
    </>
  )
}

function DepartmentForm({ value, onClose, onSave }) {
  const { t, tr } = useI18n()
  const [form, setForm] = useState(EMPTY)
  const [slugTouched, setSlugTouched] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [lastValue, setLastValue] = useState(null)

  // Reset the form whenever a new department is opened.
  if (value !== lastValue) {
    setLastValue(value)
    if (value) {
      setForm(value)
      setSlugTouched(!!value.id)
      setError('')
    }
  }

  const setName = (lang, text) => {
    setForm((f) => {
      const next = { ...f, name: { ...f.name, [lang]: text } }
      if (!slugTouched && lang === 'nl') next.slug = slugify(text)
      return next
    })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.nl.trim()) return setError(t('dept.needName'))
    const slug = slugify(form.slug || form.name.nl) || 'afdeling'
    setBusy(true)
    await onSave({ ...form, slug, name: { nl: form.name.nl.trim(), uk: (form.name.uk || '').trim() } })
    setBusy(false)
  }

  return (
    <Modal open={!!value} onClose={onClose} title={value?.id ? t('dept.edit') : t('dept.add')} size="md" variant="sheet">
      {value && (
        <form className="modal__body" onSubmit={submit}>
          <div className="form-grid">
            <label className="field">
              <span>{t('dept.nameNl')} *</span>
              <input value={form.name.nl} onChange={(e) => setName('nl', e.target.value)} data-autofocus />
            </label>
            <label className="field">
              <span>{t('dept.name2')} <small className="muted">({t('c.optional')})</small></span>
              <input value={form.name.uk || ''} onChange={(e) => setName('uk', e.target.value)} />
            </label>
            <label className="field field--full">
              <span>{t('dept.slug')}</span>
              <span className="inputprefix"><span>#/catalog/</span>
                <input
                  value={form.slug}
                  onChange={(e) => { setSlugTouched(true); setForm((f) => ({ ...f, slug: slugify(e.target.value) })) }}
                />
              </span>
            </label>
            <fieldset className="field field--full">
              <legend>{t('dept.kind')}</legend>
              <div className="kinds">
                {KINDS.map((k) => (
                  <label key={k} className={`kind ${form.kind === k ? 'on' : ''}`}>
                    <input type="radio" name="kind" value={k} checked={form.kind === k} onChange={() => setForm((f) => ({ ...f, kind: k }))} />
                    <span>{tr(KIND_LABEL[k])}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="field field--full">
              <legend>{t('dept.icon')}</legend>
              <div className="iconpick">
                {DEPT_ICONS.map((ic) => (
                  <button key={ic} type="button" className={form.icon === ic ? 'on' : ''} onClick={() => setForm((f) => ({ ...f, icon: ic }))} aria-pressed={form.icon === ic} aria-label={ic}>
                    <Icon name={ic} size={22} />
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="row row--end gap-s mt-m">
            <button type="button" className="btn btn--ghost" onClick={onClose}>{t('c.cancel')}</button>
            <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? t('c.saving') : t('c.save')}</button>
          </div>
        </form>
      )}
    </Modal>
  )
}
