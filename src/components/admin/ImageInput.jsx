import { useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../services/supabaseClient';

/**
 * Input gambar yang mengunggah file ke Supabase Storage atau menerima URL eksternal.
 */
export default function ImageInput({
  label = 'Foto / Gambar',
  value,
  onChange,
  helperText = 'Unggah gambar (PNG/JPG/WebP) atau tempel URL gambar.',
}) {
  const fileRef = useRef(null);
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!isSupabaseConfigured || !supabase) {
      setUploadError('Supabase belum dikonfigurasi.');
      event.target.value = '';
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('File harus berupa gambar JPG, PNG, atau WebP.');
      event.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Ukuran gambar maksimal 2 MB.');
      event.target.value = '';
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const filePath = `${crypto.randomUUID()}-${safeName}`;
    setIsUploading(true);
    try {
      const { error } = await supabase.storage
        .from('school-images')
        .upload(filePath, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from('school-images').getPublicUrl(filePath);
      if (!data?.publicUrl) throw new Error('URL publik gambar tidak tersedia.');
      onChange(data.publicUrl);
    } catch (error) {
      setUploadError(error?.message || 'Gambar gagal diunggah.');
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="text-sm font-bold text-primary-dark">{label}</label>
      <div className="mt-2 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-surface/70 p-4 sm:flex-row sm:items-center">
        <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white border border-primary/15">
          {value ? (
            <img src={value} alt="Pratinjau" className="h-full w-full object-contain" />
          ) : (
            <ImageIcon className="h-7 w-7 text-primary/50" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={isUploading}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-primary-dark cursor-pointer"
            >
              {isUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {isUploading ? 'Mengunggah...' : 'Pilih File'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  if (fileRef.current) fileRef.current.value = '';
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-white px-3.5 py-1.5 text-xs font-bold text-primary-dark hover:bg-accent/25 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            disabled={isUploading}
          />

          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value || null)}
            placeholder="Atau tempel URL gambar https://..."
            className="w-full rounded-xl border border-primary/20 bg-white px-3 py-1.5 text-xs text-ink placeholder:text-ink/45 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />

          {uploadError && (
            <p className="text-xs font-semibold text-primary-dark">⚠ {uploadError}</p>
          )}
          <p className="text-[11px] text-ink/60">
            {helperText || 'Unggah gambar JPG/PNG/WebP, maksimal 2 MB, atau tempel URL gambar.'}
          </p>
        </div>
      </div>
    </div>
  );
}
