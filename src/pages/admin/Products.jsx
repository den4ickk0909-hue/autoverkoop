// Admin: product list and the product editor (photos, prices, characteristics).
import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../../state/AppContext.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import { navigate, useRoute } from '../../lib/router.js'
import { OPTIONS, specFields, parseTags, tagList } from '../../lib/specs.js'
import { searchProducts } from '../../lib/search.js'
import { Icon } from '../../components/Icon.jsx'
import { SmartImage } from '../../components/SmartImage.jsx'

export function ProductsAdmin() {
  const { api, products, categories, catById, kindOf, reload, toast, toastError, askConfirm } = useApp()
  const { t, tr, money } = useI18n()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('')
  const [status, setStatus] = useState('')

  const list = useMemo(() => {
    let l = q.trim() ? searchProducts(products, q, catById) : products
    if (dept) l = l.filter((p) => p.categoryId === dept)
    if (status === 'published') l = l.filter((p) => p.published !== false)
    if (status === 'hidden') l = l.filter((p) => p.published === false)
    return l
  }, [products, q, dept, status, catById])

  const patch = async (p, change) => {
    try {
      await api.saveProduct({ ...p, ...change })
      await reload()
    } catch (e) {
      toastError(e)
    }
  }

  const duplicate = async (p) => {
    try {
      const copy = await api.saveProduct({
        ...p,
        id: undefined,
        title: { nl: `${p.title?.nl || ''} (${t('prod.copy')})`, uk: p.title?.uk ? `${p.title.uk} (${t('prod.copy')})` : '' },
        published: false,
        featured: false,
      })
      await reload()
      navigate(`/admin/products/${copy.id}`)
    } catch (e) {
      toastError(e)
    }
  }

  const remove = async (p) => {
    const ok = await askConfirm({ title: t('c.delete'), text: t('prod.deleteQ', { name: tr(p.title) }), danger: true, okLabel: t('c.delete') })
    if (!ok) return
    try {
      await api.deleteProduct(p.id)
      await reload()
      toast(t('prod.deleted'))
    } catch (e) {
      toastError(e)
    }
  }

  return (
    <>
      <div className="admin__head">
        <h1 className="h2">{t('adm.products')} <span className="muted">({products.length})</span></h1>
        <a className="btn btn--primary btn--sm" href="#/admin/products/new"><Icon name="plus" size={16} /> {t('prod.new')}</a>
      </div>

      <div className="admin__filters">
        <div className="inputicon grow">
          <Icon name="search" size={18} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('prod.search')} aria-label={t('prod.search')} />
        </div>
        <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label={t('prod.dept')}>
          <option value="">{t('cat.allDepts')}</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{tr(c.name)}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('prod.status')}>
          <option value="">{t('req.all')}</option>
          <option value="published">{t('prod.published')}</option>
          <option value="hidden">{t('prod.hidden')}</option>
        </select>
      </div>

      {list.length === 0 && <p className="muted">{t('prod.none')}</p>}
      <ul className="plist">
        {list.map((p) => (
          <li key={p.id} className={`prow ${p.published === false ? 'is-hidden' : ''}`}>
            <a href={`#/admin/products/${p.id}`} className="prow__img">
              <SmartImage src={p.images?.[0]} alt="" width={240} kind={kindOf(p)} />
              {p.images?.length > 1 && <span className="prow__n"><Icon name="image" size={12} /> {p.images.length}</span>}
            </a>
            <div className="prow__main">
              <a href={`#/admin/products/${p.id}`} className="prow__title">{tr(p.title) || '—'}</a>
              <span className="small muted">{tr(catById[p.categoryId]?.name) || '—'}</span>
            </div>
            <span className="prow__price">{money(p.price)}</span>
            <div className="prow__toggles">
              <button type="button" className={`switchbtn ${p.published !== false ? 'on' : ''}`} onClick={() => patch(p, { published: p.published === false })} aria-pressed={p.published !== false}>
                <Icon name={p.published !== false ? 'eye' : 'eyeOff'} size={16} /> {p.published !== false ? t('prod.published') : t('prod.hidden')}
              </button>
              <button type="button" className={`switchbtn ${p.featured ? 'on on--accent' : ''}`} onClick={() => patch(p, { featured: !p.featured })} aria-pressed={!!p.featured}>
                <Icon name={p.featured ? 'starFill' : 'star'} size={16} /> {t('prod.featured')}
              </button>
            </div>
            <div className="prow__actions">
              <a className="iconbtn iconbtn--ghost" href={`#/admin/products/${p.id}`} aria-label={t('prod.edit')}><Icon name="edit" size={18} /></a>
              <a className="iconbtn iconbtn--ghost" href={`#/item/${p.id}`} aria-label={t('prod.preview')}><Icon name="external" size={18} /></a>
              <button type="button" className="iconbtn iconbtn--ghost" onClick={() => duplicate(p)} aria-label={t('prod.duplicate')}><Icon name="copy" size={18} /></button>
              <button type="button" className="iconbtn iconbtn--ghost iconbtn--danger" onClick={() => remove(p)} aria-label={t('c.delete')}><Icon name="trash" size={18} /></button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

// ── Editor ──────────────────────────────────────────────────────────────

function emptyProduct(categoryId) {
  return { id: null, categoryId: categoryId || '', title: { nl: '', uk: '' }, description: { nl: '', uk: '' }, price: '', oldPrice: '', images: [], specs: {}, featured: false, published: true }
}

function toForm(p) {
  return {
    ...p,
    title: { nl: p.title?.nl || '', uk: p.title?.uk || '' },
    description: { nl: p.description?.nl || '', uk: p.description?.uk || '' },
    price: p.price ?? '',
    oldPrice: p.oldPrice ?? '',
    images: [...(p.images || [])],
    specs: { ...(p.specs || {}) },
  }
}

// Convert editor values to clean data (numbers as numbers, empty values removed).
function cleanSpecs(specs, fields) {
  const out = {}
  for (const f of fields) {
    let v = specs[f.key]
    if (f.type === 'number') v = v === '' || v === undefined || v === null ? undefined : Number(v)
    if (f.type === 'bool') v = !!v || undefined
    if (f.type === 'tags') {
      if (f.localized) {
        const nl = tagList(v, 'nl')
        const uk = v && !Array.isArray(v) ? v.uk || [] : []
        v = nl.length || uk.length ? { nl, uk } : undefined
      } else {
        v = tagList(v, 'nl')
        if (!v.length) v = undefined
      }
    }
    if (typeof v === 'string') v = v.trim() || undefined
    if (v !== undefined && !(typeof v === 'number' && Number.isNaN(v))) out[f.key] = v
  }
  return out
}

export function ProductEditor({ id }) {
  const { api, productById, categories, catById, reload, toast, toastError, askConfirm } = useApp()
  const { t, tr } = useI18n()
  const route = useRoute()
  const isNew = id === 'new'
  const source = isNew ? null : productById[id]
  const [form, setForm] = useState(() => (source ? toForm(source) : emptyProduct(route.query.cat || categories[0]?.id)))
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(0)
  const [error, setError] = useState('')
  const [link, setLink] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const dragIndex = useRef(null)
  const fileInput = useRef(null)
  const loadedId = useRef(source?.id || null)

  // When the product arrives later (e.g. after a reload), load it once.
  useEffect(() => {
    if (source && loadedId.current !== source.id) {
      loadedId.current = source.id
      setForm(toForm(source))
      setDirty(false)
    }
  }, [source])

  const kind = catById[form.categoryId]?.kind || 'other'
  const fields = specFields(kind)

  if (!isNew && !source) {
    return (
      <div className="panel">
        <p>{t('p.notFound')}</p>
        <a className="btn btn--ghost mt-s" href="#/admin/products">{t('c.back')}</a>
      </div>
    )
  }

  const update = (fn) => {
    setForm((f) => fn(f))
    setDirty(true)
  }
  const setField = (key, value) => update((f) => ({ ...f, [key]: value }))
  const setLang = (key, lang, value) => update((f) => ({ ...f, [key]: { ...f[key], [lang]: value } }))
  const setSpec = (key, value) => update((f) => ({ ...f, specs: { ...f.specs, [key]: value } }))

  // ── Photos ──
  const addFiles = async (files) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'))
    if (!list.length) return
    setUploading((n) => n + list.length)
    for (const file of list) {
      try {
        const url = await api.uploadImage(file)
        update((f) => ({ ...f, images: [...f.images, url] }))
      } catch (e) {
        toastError(e)
      } finally {
        setUploading((n) => n - 1)
      }
    }
  }
  const moveImage = (from, to) => {
    if (to < 0 || to >= form.images.length || from === to) return
    update((f) => {
      const imgs = [...f.images]
      const [x] = imgs.splice(from, 1)
      imgs.splice(to, 0, x)
      return { ...f, images: imgs }
    })
  }
  const removeImage = (i) => update((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))
  const addLink = () => {
    const url = link.trim()
    if (!/^https?:\/\/\S+$/i.test(url)) return
    update((f) => ({ ...f, images: [...f.images, url] }))
    setLink('')
  }

  // ── Save ──
  const save = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.categoryId) return setError(t('prod.needDept'))
    if (!form.title.nl.trim()) return setError(t('prod.needTitle'))
    const price = Number(form.price)
    if (form.price === '' || Number.isNaN(price) || price < 0) return setError(t('prod.needPrice'))
    const oldPrice = form.oldPrice === '' ? null : Number(form.oldPrice)
    setBusy(true)
    try {
      const saved = await api.saveProduct({
        id: form.id || undefined,
        categoryId: form.categoryId,
        title: { nl: form.title.nl.trim(), uk: (form.title.uk || '').trim() },
        description: { nl: form.description.nl.trim(), uk: (form.description.uk || '').trim() },
        price,
        oldPrice: oldPrice !== null && !Number.isNaN(oldPrice) && oldPrice > 0 ? oldPrice : null,
        images: form.images,
        specs: cleanSpecs(form.specs, fields),
        featured: !!form.featured,
        published: form.published !== false,
      })
      loadedId.current = saved.id
      setForm(toForm(saved))
      setDirty(false)
      await reload()
      toast(t('prod.saved'))
      if (isNew) navigate(`/admin/products/${saved.id}`, { replace: true })
    } catch (err) {
      toastError(err)
    } finally {
      setBusy(false)
    }
  }

  const leave = async () => {
    if (dirty && !(await askConfirm({ text: t('prod.unsaved'), danger: true, okLabel: t('c.confirm') }))) return
    navigate('/admin/products')
  }

  return (
    <form className="editor" onSubmit={save} noValidate>
      <div className="admin__head">
        <div className="row gap-s">
          <button type="button" className="iconbtn iconbtn--ghost" onClick={leave} aria-label={t('c.back')}><Icon name="arrowLeft" /></button>
          <h1 className="h2">{isNew ? t('prod.new') : t('prod.editT')}</h1>
        </div>
        <div className="row gap-s">
          {!isNew && <a className="btn btn--ghost btn--sm" href={`#/item/${form.id}`}><Icon name="external" size={16} /> {t('prod.preview')}</a>}
          <button type="submit" className="btn btn--primary btn--sm" disabled={busy || uploading > 0}>
            <Icon name="check" size={16} /> {busy ? t('c.saving') : t('c.save')}
          </button>
        </div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="editor__grid">
        <div className="editor__col">
          <section className="panel">
            <div className="form-grid">
              <label className="field field--full">
                <span>{t('prod.dept')} *</span>
                <select value={form.categoryId} onChange={(e) => setField('categoryId', e.target.value)}>
                  <option value="" disabled>—</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{tr(c.name)}</option>)}
                </select>
              </label>
              <label className="field field--full">
                <span>{t('prod.titleNl')} *</span>
                <input value={form.title.nl} onChange={(e) => setLang('title', 'nl', e.target.value)} />
              </label>
              <label className="field field--full">
                <span>{t('prod.title2')} <small className="muted">— {t('prod.opt2')}</small></span>
                <input value={form.title.uk || ''} onChange={(e) => setLang('title', 'uk', e.target.value)} />
              </label>
              <label className="field">
                <span>{t('prod.price')} *</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={form.price} onChange={(e) => setField('price', e.target.value)} />
              </label>
              <label className="field">
                <span>{t('prod.oldPrice')}</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={form.oldPrice ?? ''} onChange={(e) => setField('oldPrice', e.target.value)} />
                <small className="muted">{t('prod.oldPriceHint')}</small>
              </label>
              <label className="check">
                <input type="checkbox" checked={form.published !== false} onChange={(e) => setField('published', e.target.checked)} />
                <span>{t('prod.showPublished')}</span>
              </label>
              <label className="check">
                <input type="checkbox" checked={!!form.featured} onChange={(e) => setField('featured', e.target.checked)} />
                <span>{t('prod.showFeatured')}</span>
              </label>
            </div>
          </section>

          <section className="panel">
            <h2 className="h4">{t('prod.photos')} <span className="muted">({form.images.length})</span></h2>
            <div
              className={`drop ${dragOver ? 'is-over' : ''}`}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('Files')) {
                  e.preventDefault()
                  setDragOver(true)
                }
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                if (!e.dataTransfer.files?.length) return
                e.preventDefault()
                setDragOver(false)
                addFiles(e.dataTransfer.files)
              }}
              onClick={() => fileInput.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileInput.current?.click()}
            >
              <Icon name="upload" size={26} />
              <strong>{t('prod.drop')}</strong>
              <span className="small muted">{t('prod.dropHint')}</span>
              {uploading > 0 && <span className="pill pill--accent">{t('prod.uploading', { n: uploading })}</span>}
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(e) => {
                  addFiles(e.target.files)
                  e.target.value = ''
                }}
              />
            </div>

            {form.images.length > 0 && (
              <ul className="photos">
                {form.images.map((src, i) => (
                  <li
                    key={src + i}
                    className={`photo ${i === 0 ? 'is-main' : ''}`}
                    draggable
                    onDragStart={(e) => {
                      dragIndex.current = i
                      e.dataTransfer.effectAllowed = 'move'
                    }}
                    onDragOver={(e) => {
                      if (dragIndex.current !== null) e.preventDefault()
                    }}
                    onDrop={(e) => {
                      if (dragIndex.current === null) return
                      e.preventDefault()
                      moveImage(dragIndex.current, i)
                      dragIndex.current = null
                    }}
                    onDragEnd={() => { dragIndex.current = null }}
                  >
                    <SmartImage src={src} alt="" width={360} kind={kind} />
                    {i === 0 && <span className="photo__main"><Icon name="starFill" size={12} /> {t('prod.main')}</span>}
                    <div className="photo__tools">
                      {i !== 0 && (
                        <button type="button" onClick={() => moveImage(i, 0)} title={t('prod.makeMain')} aria-label={t('prod.makeMain')}><Icon name="star" size={16} /></button>
                      )}
                      <button type="button" onClick={() => moveImage(i, i - 1)} disabled={i === 0} aria-label={t('prod.left')}><Icon name="chevronLeft" size={16} /></button>
                      <button type="button" onClick={() => moveImage(i, i + 1)} disabled={i === form.images.length - 1} aria-label={t('prod.right')}><Icon name="chevronRight" size={16} /></button>
                      <button type="button" className="danger" onClick={() => removeImage(i)} aria-label={t('prod.removePhoto')}><Icon name="trash" size={16} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="row gap-s mt-s">
              <div className="inputicon grow">
                <Icon name="link" size={18} />
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addLink()
                    }
                  }}
                  placeholder={t('prod.linkPh')}
                  aria-label={t('prod.byLink')}
                />
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={addLink}>{t('prod.add')}</button>
            </div>
          </section>
        </div>

        <div className="editor__col">
          <section className="panel">
            <h2 className="h4">{t('prod.specs')}</h2>
            {fields.length === 0 && <p className="muted small">{t('prod.noSpecs')}</p>}
            <div className="form-grid">
              {fields.map((f) => <SpecInput key={f.key} field={f} value={form.specs[f.key]} onChange={(v) => setSpec(f.key, v)} />)}
            </div>
          </section>

          <section className="panel">
            <div className="form-grid">
              <label className="field field--full">
                <span>{t('prod.descNl')}</span>
                <textarea rows={7} value={form.description.nl} onChange={(e) => setLang('description', 'nl', e.target.value)} />
              </label>
              <label className="field field--full">
                <span>{t('prod.desc2')} <small className="muted">— {t('prod.opt2')}</small></span>
                <textarea rows={7} value={form.description.uk || ''} onChange={(e) => setLang('description', 'uk', e.target.value)} />
              </label>
            </div>
          </section>
        </div>
      </div>
    </form>
  )
}

function SpecInput({ field, value, onChange }) {
  const { tr, lang } = useI18n()
  const label = tr(field.label)
  const unit = field.unit ? (typeof field.unit === 'string' ? field.unit : field.unit[lang]) : ''

  if (field.type === 'select') {
    return (
      <label className="field">
        <span>{label}</span>
        <select value={value || ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {OPTIONS[field.options].map((o) => <option key={o.v} value={o.v}>{o[lang]}</option>)}
        </select>
      </label>
    )
  }
  if (field.type === 'bool') {
    return (
      <label className="check field--full">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
    )
  }
  if (field.type === 'tags') {
    if (field.localized) {
      const v = value && !Array.isArray(value) ? value : { nl: tagList(value, 'nl'), uk: [] }
      return (
        <>
          <TagsField label={`${label} (NL)`} hint={tr(field.hint)} value={v.nl || []} onChange={(nl) => onChange({ ...v, nl })} />
          <TagsField label={`${label} (UA)`} hint={tr(field.hint)} value={v.uk || []} onChange={(uk) => onChange({ ...v, uk })} />
        </>
      )
    }
    return <TagsField label={label} hint={tr(field.hint)} value={tagList(value, 'nl')} onChange={onChange} />
  }
  return (
    <label className="field">
      <span>{label}{unit ? <small className="muted"> ({unit})</small> : null}</span>
      <input
        type={field.type === 'number' ? 'number' : field.type === 'month' ? 'month' : 'text'}
        inputMode={field.type === 'number' ? 'numeric' : undefined}
        min={field.min}
        max={field.max}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

// Comma-separated text field that stores a clean list.
function TagsField({ label, hint, value, onChange }) {
  const [text, setText] = useState(value.join(', '))
  const last = useRef(value.join(', '))
  useEffect(() => {
    const joined = value.join(', ')
    if (joined !== last.current) {
      last.current = joined
      setText(joined)
    }
  }, [value])
  return (
    <label className="field field--full">
      <span>{label}</span>
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          const tags = parseTags(e.target.value)
          last.current = tags.join(', ')
          onChange(tags)
        }}
      />
      {hint && <small className="muted">{hint}</small>}
    </label>
  )
}
