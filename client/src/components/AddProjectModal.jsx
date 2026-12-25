import { useState } from 'react';
import { createProject, updateProject, uploadImages, errorMessage, getAdminKey, mediaUrl, types, statuses } from '../Services/Api';

const MAX_FILES = 10;
const MAX_SIZE = 8 * 1024 * 1024;

// Used for both "add" (no `project`) and "edit" (`project` prefilled).
// The admin key is read from localStorage; it is never typed or stored inside this form.
export default function AddProjectModal({ isOpen, onClose, onAddProject, onUnauthorized, project = null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!isOpen) return null;

  const isEdit = Boolean(project);
  const initial = {
    name: project?.name ?? '',
    slug: project?.slug ?? '',
    city: project?.city ?? '',
    priceFrom: project?.priceFrom ?? '',
    totalUnits: project?.totalUnits ?? '',
    image: project?.image?.startsWith('http') ? project.image : '',
    address: project?.location?.address ?? '',
    latitude: project?.location?.latitude ?? '',
    longitude: project?.location?.longitude ?? '',
  };

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    const files = form.elements.images.files;
    const key = getAdminKey();
    if (!key) { onUnauthorized?.(); return; }

    const body = {
      name: f.name,
      slug: f.slug,
      city: f.city,
      type: f.type,
      status: f.status,
      description: f.description,
      priceFrom: Number(f.priceFrom),
      totalUnits: Number(f.totalUnits),
      features: f.features.split(',').map((x) => x.trim()).filter(Boolean),
      location: { address: f.address, latitude: Number(f.latitude), longitude: Number(f.longitude) },
    };
    const tour = (f.tourUrl || '').trim();
    if (tour) body.tourUrl = tour;
    else if (isEdit && project.tourUrl) body.tourUrl = null; // cleared by the admin

    setBusy(true);
    setError('');
    try {
      const url = (f.image || '').trim();
      if (files.length) {
        if (files.length > MAX_FILES || [...files].some((file) => file.size > MAX_SIZE)) {
          setError('الحد الأقصى 10 صور، وحجم الصورة 8 ميجابايت.');
          return;
        }
        const uploaded = await uploadImages(files, key);
        body.image = uploaded[0];
        body.gallery = uploaded;
      } else if (url && url !== project?.image) {
        body.image = url;
      }
      // When editing without choosing new images, image/gallery are not sent, so the old ones stay.
      if (!isEdit && !body.image) {
        setError('اختر صورة من جهازك أو أدخل رابط صورة.');
        return;
      }
      const saved = isEdit ? await updateProject(project._id, body, key) : await createProject(body, key);
      onAddProject?.(saved);
      onClose();
    } catch (err) {
      if (err.response?.status === 401) onUnauthorized?.();
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const fields = [
    ['name', 'اسم المشروع', 'text'],
    ['slug', 'الرابط المختصر بالإنجليزية', 'text'],
    ['city', 'المدينة', 'text'],
    ['priceFrom', 'السعر يبدأ من (ر.س)', 'number'],
    ['totalUnits', 'إجمالي الوحدات', 'number'],
    ['image', 'رابط الصورة', 'url'],
    ['address', 'العنوان', 'text'],
    ['latitude', 'خط العرض', 'number'],
    ['longitude', 'خط الطول', 'number'],
  ];

  return (
    <div className="overlay" dir="rtl">
      <section role="dialog" aria-modal="true" aria-label={isEdit ? 'تعديل مشروع' : 'إضافة مشروع'} className="dialog">
        <button className="action float-left" disabled={busy} onClick={onClose}>إغلاق</button>
        <h2 className="text-2xl font-bold mb-6">{isEdit ? 'تعديل مشروع' : 'إضافة مشروع جديد'}</h2>
        <form onSubmit={submit} className="grid gap-4">
          {fields.map(([name, label, type]) => (
            <label key={name}>{label}
              <input
                className="field"
                name={name}
                type={type}
                defaultValue={initial[name]}
                required={name !== 'image'}
                step={name === 'totalUnits' ? '1' : 'any'}
                min={['priceFrom', 'totalUnits'].includes(name) ? 0 : name === 'latitude' ? -90 : name === 'longitude' ? -180 : undefined}
                max={name === 'latitude' ? 90 : name === 'longitude' ? 180 : undefined}
                pattern={name === 'slug' ? '[a-z0-9]+(-[a-z0-9]+)*' : undefined}
              />
            </label>
          ))}
          {isEdit && (
            <div className="adm-current">
              <img src={mediaUrl(project.image)} alt="الصورة الحالية للمشروع" />
              <small>هذه هي الصورة الحالية. ستبقى كما هي (مع المعرض) ما لم ترفع صوراً جديدة أو تغيّر رابط الصورة.</small>
            </div>
          )}
          <label className="upload-zone">صور المشروع من جهازك
            <input className="field" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple />
            <small>حتى 10 صور، 8 ميجابايت للصورة. أول صورة هي الغلاف. {isEdit ? 'اتركه فارغاً للإبقاء على الصور الحالية.' : 'رفع الصور اختياري عند إدخال رابط.'}</small>
          </label>
          <label>نوع المشروع
            <select className="field" name="type" defaultValue={project?.type ?? 'villa'}>{Object.entries(types).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
          </label>
          <label>الحالة
            <select className="field" name="status" defaultValue={project?.status ?? 'upcoming'}>{Object.entries(statuses).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
          </label>
          <label>الوصف<textarea className="field" name="description" required maxLength={10000} rows={5} defaultValue={project?.description ?? ''} /></label>
          <label>المميزات (افصل بفاصلة إنجليزية)<input className="field" name="features" defaultValue={project?.features?.join(', ') ?? ''} /></label>
          <label>رابط الجولة الافتراضية 3D (اختياري)<input className="field" name="tourUrl" type="url" dir="ltr" placeholder="https://my.matterport.com/show/?m=..." defaultValue={project?.tourUrl ?? ''} /></label>
          {error && <p role="alert">{error}</p>}
          <button className="action" disabled={busy}>{busy ? 'جاري الحفظ…' : isEdit ? 'حفظ التعديلات' : 'حفظ المشروع'}</button>
        </form>
      </section>
    </div>
  );
}
