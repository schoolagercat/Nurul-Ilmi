import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../ui/StatusState';
import ConfirmModal from './ConfirmModal';
import ImageInput from './ImageInput';
import Toast from './Toast';

const inputClass =
  'mt-1.5 w-full rounded-2xl border border-primary/20 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink/45 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15';

/**
 * Komponen CRUD generik yang rapi untuk semua halaman daftar di panel admin.
 */
export default function CrudManager({
  title,
  subtitle,
  itemLabel = 'Data',
  fields,
  loadItems,
  createItem,
  updateItem,
  deleteItem,
  renderItemSummary,
  getDefaultValues,
  transformBeforeSave,
  transformForEdit,
  allowCreate = true,
}) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [values, setValues] = useState(() => getDefaultValues());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchList = useCallback(async () => {
    setStatus('loading');
    setLoadError('');
    try {
      const data = await loadItems();
      setItems(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch (error) {
      setLoadError(error?.message || `Gagal memuat ${itemLabel.toLowerCase()}.`);
      setStatus('error');
    }
  }, [itemLabel, loadItems]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const openCreate = () => {
    setEditingId(null);
    setValues(getDefaultValues());
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setValues(transformForEdit ? transformForEdit(item) : { ...getDefaultValues(), ...item });
    setFormError('');
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChange = (name, nextValue) => {
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    if (formError) setFormError('');
  };

  const handleSave = async (event) => {
    event.preventDefault();
    for (const field of fields) {
      if (field.required) {
        const val = values[field.name];
        if (val === undefined || val === null || String(val).trim() === '') {
          setFormError(`"${field.label}" wajib diisi.`);
          return;
        }
      }
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = transformBeforeSave ? transformBeforeSave(values) : values;
      if (editingId) {
        await updateItem(editingId, payload);
        showToast(`${itemLabel} berhasil diperbarui.`);
      } else {
        await createItem(payload);
        showToast(`${itemLabel} berhasil ditambahkan.`);
      }
      setFormOpen(false);
      setEditingId(null);
      setValues(getDefaultValues());
      await fetchList();
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan data.');
      showToast(err?.message || 'Gagal menyimpan data.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteItem(deleteTarget.id);
      showToast(`${itemLabel} berhasil dihapus.`);
      setDeleteTarget(null);
      await fetchList();
    } catch (err) {
      showToast(err?.message || 'Gagal menghapus data.', 'error');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-primary-dark">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-ink/75">{subtitle}</p>}
        </div>
        {!formOpen && allowCreate && (
          <Button variant="primary" size="md" onClick={openCreate} className="self-start sm:self-auto">
            <Plus className="h-4 w-4" />
            Tambah {itemLabel}
          </Button>
        )}
      </div>

      {/* Form Create / Edit */}
      {formOpen && (
        <Card className="p-6">
          <div className="flex items-center justify-between gap-3 border-b border-primary/10 pb-4">
            <h2 className="text-lg font-extrabold text-primary-dark">
              {editingId ? `Ubah ${itemLabel}` : `Tambah ${itemLabel} Baru`}
            </h2>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
              aria-label="Tutup form"
              className="rounded-full p-1.5 text-primary hover:bg-soft-green/60 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-2xl border border-accent bg-accent/20 px-4 py-3 text-xs font-bold text-primary-dark"
            >
              ⚠ {formError}
            </p>
          )}

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {fields.map((field) => {
                const isWide =
                  field.fullWidth ||
                  field.type === 'textarea' ||
                  field.type === 'image';

                return (
                  <div key={field.name} className={isWide ? 'md:col-span-2' : ''}>
                    {field.type === 'image' ? (
                      <ImageInput
                        label={field.label}
                        value={values[field.name]}
                        onChange={(val) => handleChange(field.name, val)}
                      />
                    ) : field.type === 'checkbox' ? (
                      <label className="mt-2 inline-flex items-center gap-2.5 text-sm font-bold text-primary-dark cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(values[field.name])}
                          onChange={(e) => handleChange(field.name, e.target.checked)}
                          className="h-4 w-4 rounded accent-primary"
                        />
                        <span>{field.label}</span>
                      </label>
                    ) : field.type === 'select' ? (
                      <>
                        <label htmlFor={`field-${field.name}`} className="text-sm font-bold text-primary-dark">
                          {field.label} {field.required && <span className="text-primary">*</span>}
                        </label>
                        <select
                          id={`field-${field.name}`}
                          value={values[field.name] ?? ''}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          className={inputClass}
                        >
                          {field.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </>
                    ) : field.type === 'textarea' ? (
                      <>
                        <label htmlFor={`field-${field.name}`} className="text-sm font-bold text-primary-dark">
                          {field.label} {field.required && <span className="text-primary">*</span>}
                        </label>
                        <textarea
                          id={`field-${field.name}`}
                          rows={field.rows || 3}
                          value={values[field.name] ?? ''}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          placeholder={field.placeholder}
                          className={inputClass}
                        />
                        {field.helper && (
                          <p className="mt-1 text-[11px] text-ink/60">{field.helper}</p>
                        )}
                      </>
                    ) : (
                      <>
                        <label htmlFor={`field-${field.name}`} className="text-sm font-bold text-primary-dark">
                          {field.label} {field.required && <span className="text-primary">*</span>}
                        </label>
                        <input
                          id={`field-${field.name}`}
                          type={field.type || 'text'}
                          value={values[field.name] ?? ''}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          placeholder={field.placeholder}
                          className={inputClass}
                        />
                        {field.helper && (
                          <p className="mt-1 text-[11px] text-ink/60">{field.helper}</p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Button type="submit" variant="primary" size="md" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Menyimpan...' : 'Simpan'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
              >
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* List */}
      {status === 'loading' && <LoadingState message={`Memuat daftar ${itemLabel.toLowerCase()}...`} />}
      {status === 'error' && (
        <ErrorState message={loadError} onRetry={fetchList} />
      )}
      {status === 'success' && items.length === 0 && (
        <EmptyState
          title={`Belum ada ${itemLabel.toLowerCase()}`}
          message={allowCreate ? `Klik tombol "Tambah ${itemLabel}" untuk mulai mengisi data.` : 'Belum ada data.'}
          actionLabel={allowCreate ? `Tambah ${itemLabel}` : undefined}
          onAction={allowCreate ? openCreate : undefined}
        />
      )}

      {status === 'success' && items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">{renderItemSummary(item)}</div>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="soft" size="sm" onClick={() => openEdit(item)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Ubah
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus ${itemLabel}?`}
        message={`Data "${deleteTarget?.judul || deleteTarget?.nama || itemLabel}" akan dihapus permanen dari penyimpanan lokal.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}
