// @vitest-environment jsdom
import { test, expect, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { API } from './Services/Api';

afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });

const project = { _id: 'aaaaaaaaaaaaaaaaaaaaaaaa', name: 'مشروع الاختبار', slug: 'test', city: 'جدة', type: 'villa', status: 'ready', priceFrom: 1500000, totalUnits: 1, image: 'https://example.com/image.jpg', description: 'وصف المشروع', location: { address: 'جدة', latitude: 21, longitude: 39 }, features: ['حدائق'] };
const renderAt = (path = '/') => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const reply = (config, data, status = 200) => ({ data, status, statusText: 'OK', headers: {}, config });
const httpError = (status, data = {}) => Object.assign(new Error(`HTTP ${status}`), { response: { status, data } });

test('Public site: loads projects, filters, opens the project page, sends an inquiry, has no admin controls', async () => {
  const calls = [];
  API.defaults.adapter = async (config) => {
    calls.push(config);
    let data;
    if (config.url === '/projects' && config.method === 'get') data = { data: [project], pagination: { page: 1, pages: 1, total: 1 } };
    else if (config.url === '/projects/test') data = { data: project };
    else if (config.url.endsWith('/units')) data = { data: [{ _id: 'u1', unitNumber: 'A1', type: 'villa', area: 250, price: 1500000, bedrooms: 4, bathrooms: 3, status: 'available' }], pagination: { pages: 1 } };
    else if (config.url === '/inquiries') data = { success: true };
    else throw Error('Unexpected route ' + config.url);
    return reply(config, data);
  };
  const user = userEvent.setup();
  renderAt('/');
  await screen.findByRole('heading', { name: project.name });
  expect(screen.queryByRole('button', { name: /رفع مشروع|إضافة مشروع|تعديل|حذف/ })).toBeNull();

  await user.type(screen.getByLabelText('بحث بالاسم'), 'نساج');
  await waitFor(() => expect(calls.some((c) => c.params?.name === 'نساج')).toBe(true));
  await user.type(screen.getByLabelText('السعر من (ر.س)'), '1000000');
  await waitFor(() => expect(calls.some((c) => String(c.params?.minPrice) === '1000000')).toBe(true));
  await user.click(screen.getByRole('button', { name: 'فلل', exact: true }));
  await waitFor(() => expect(calls.some((c) => c.params?.type === 'villa')).toBe(true));

  await user.click(screen.getByRole('button', { name: /عرض التفاصيل/ }));
  await screen.findByText('A1');
  await user.type(screen.getByLabelText('الاسم', { exact: true }), 'مصطفى');
  await user.type(screen.getByLabelText('رقم الجوال'), '+966500000000');
  await user.type(screen.getByLabelText('رسالتك'), 'أرغب في التفاصيل');
  await user.click(screen.getByRole('button', { name: 'إرسال الاستفسار' }));
  await screen.findByText('تم إرسال استفسارك بنجاح، وسيتواصل معك الفريق.');
  const inquiry = JSON.parse(calls.find((c) => c.url === '/inquiries').data);
  expect(inquiry.projectId).toBe(project._id);
  expect(inquiry.email).toBeUndefined();

  await user.click(screen.getByRole('button', { name: 'إغلاق', exact: true }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
}, 20000);

test('A project link opens its page directly', async () => {
  API.defaults.adapter = async (config) => {
    if (config.url === '/projects/test') return reply(config, { data: project });
    if (config.url.endsWith('/units')) return reply(config, { data: [], pagination: { pages: 0 } });
    return reply(config, { data: [], pagination: { page: 1, pages: 0, total: 0 } });
  };
  renderAt('/projects/test');
  const dialog = await screen.findByRole('dialog');
  await within(dialog).findByText('وصف المشروع');
});

test('Network errors are visible and retry recovers without mock fallback', async () => {
  let fail = true;
  API.defaults.adapter = async (config) => {
    if (fail) throw Error('Network');
    return reply(config, { data: [], pagination: { page: 1, pages: 0, total: 0 } });
  };
  renderAt('/');
  await screen.findByRole('alert');
  expect(screen.queryByText(project.name)).toBeNull();
  fail = false;
  await userEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
  await screen.findByText('لا توجد مشاريع تطابق البحث.');
});

test('/admin without a key redirects to the login page', async () => {
  const calls = [];
  API.defaults.adapter = async (config) => { calls.push(config); return reply(config, {}); };
  renderAt('/admin');
  await screen.findByRole('button', { name: 'دخول' });
  expect(screen.getByLabelText('مفتاح الإدارة')).toBeTruthy();
  expect(calls.filter((c) => c.url === '/projects')).toHaveLength(0);
});

test('Login rejects a wrong key and accepts a valid one (stored in localStorage)', async () => {
  API.defaults.adapter = async (config) => {
    if (config.url === '/admin/verify') {
      if (config.headers.Authorization !== 'Bearer good-key') throw httpError(401);
      return reply(config, '', 204);
    }
    return reply(config, { data: [], pagination: { page: 1, pages: 0, total: 0 } });
  };
  const user = userEvent.setup();
  renderAt('/admin/login');
  await user.type(screen.getByLabelText('مفتاح الإدارة'), 'bad-key');
  await user.click(screen.getByRole('button', { name: 'دخول' }));
  await screen.findByText('مفتاح الإدارة غير صحيح.');
  expect(localStorage.getItem('adminKey')).toBeNull();

  await user.clear(screen.getByLabelText('مفتاح الإدارة'));
  await user.type(screen.getByLabelText('مفتاح الإدارة'), 'good-key');
  await user.click(screen.getByRole('button', { name: 'دخول' }));
  await screen.findByText('لوحة التحكم');
  expect(localStorage.getItem('adminKey')).toBe('good-key');
});

function adminAdapter(state) {
  return async (config) => {
    state.calls.push(config);
    const { url, method } = config;
    if (url === '/projects' && method === 'get') return reply(config, { data: state.items, pagination: { page: 1, pages: 1, total: state.items.length } });
    if (url === '/projects' && method === 'post') { const created = { ...JSON.parse(config.data), _id: 'bbbbbbbbbbbbbbbbbbbbbbbb' }; state.items = [created, ...state.items]; return reply(config, { data: created }, 201); }
    if (url === `/projects/${project._id}` && method === 'put') { const body = JSON.parse(config.data); state.items = state.items.map((p) => (p._id === project._id ? { ...p, ...body } : p)); return reply(config, { data: state.items[0] }); }
    if (url === `/projects/${project._id}` && method === 'delete') {
      if (state.unitsBlock && config.params?.withUnits !== 'true') throw httpError(409, { code: 'HAS_UNITS' });
      state.items = state.items.filter((p) => p._id !== project._id); return reply(config, '', 204);
    }
    throw Error(`Unexpected route ${method} ${url}`);
  };
}

test('Admin: list, add, edit (keeps old images) and delete — the list refreshes and every write sends the stored key', async () => {
  localStorage.setItem('adminKey', 'secret-from-storage');
  const state = { items: [project], calls: [] };
  API.defaults.adapter = adminAdapter(state);
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  const user = userEvent.setup();
  renderAt('/admin');
  await screen.findByRole('link', { name: project.name });

  // add
  await user.click(screen.getByRole('button', { name: '+ إضافة مشروع جديد' }));
  let dialog = within(screen.getByRole('dialog'));
  expect(dialog.queryByLabelText('مفتاح الإدارة')).toBeNull();
  for (const [label, value] of [['اسم المشروع', 'مشروع جديد'], ['الرابط المختصر بالإنجليزية', 'new-project'], ['المدينة', 'الرياض'], ['السعر يبدأ من (ر.س)', '1000000'], ['إجمالي الوحدات', '20'], ['رابط الصورة', 'https://example.com/test.jpg'], ['العنوان', 'الرياض'], ['خط العرض', '24'], ['خط الطول', '46'], ['الوصف', 'وصف جديد']]) {
    await user.type(dialog.getByLabelText(label, { exact: true }), value);
  }
  await user.click(screen.getByRole('button', { name: 'حفظ المشروع' }));
  await screen.findByRole('link', { name: 'مشروع جديد' });
  const created = state.calls.find((c) => c.method === 'post' && c.url === '/projects');
  expect(created.headers.Authorization).toBe('Bearer secret-from-storage');
  expect(JSON.parse(created.data).adminKey).toBeUndefined();

  // edit (no new images)
  await user.click(screen.getByRole('button', { name: `تعديل ${project.name}` }));
  dialog = within(screen.getByRole('dialog'));
  const nameInput = dialog.getByLabelText('اسم المشروع', { exact: true });
  expect(nameInput.value).toBe(project.name);
  await user.clear(nameInput);
  await user.type(nameInput, 'اسم معدّل');
  await user.click(screen.getByRole('button', { name: 'حفظ التعديلات' }));
  await screen.findByRole('link', { name: 'اسم معدّل' });
  const edited = state.calls.find((c) => c.method === 'put');
  expect(edited.headers.Authorization).toBe('Bearer secret-from-storage');
  const editedBody = JSON.parse(edited.data);
  expect(editedBody.name).toBe('اسم معدّل');
  expect(editedBody.image).toBeUndefined();
  expect(editedBody.gallery).toBeUndefined();

  // delete
  await user.click(screen.getByRole('button', { name: 'حذف اسم معدّل' }));
  await waitFor(() => expect(screen.queryByRole('link', { name: 'اسم معدّل' })).toBeNull());
  const deleted = state.calls.find((c) => c.method === 'delete');
  expect(deleted.headers.Authorization).toBe('Bearer secret-from-storage');
  expect(window.confirm).toHaveBeenCalled();
}, 30000);

test('Admin: deleting a project that has units asks again and then deletes with its units', async () => {
  localStorage.setItem('adminKey', 'k'.repeat(40));
  const state = { items: [project], calls: [], unitsBlock: true };
  API.defaults.adapter = adminAdapter(state);
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  renderAt('/admin');
  await userEvent.click(await screen.findByRole('button', { name: `حذف ${project.name}` }));
  await waitFor(() => expect(screen.queryByRole('link', { name: project.name })).toBeNull());
  const deletes = state.calls.filter((c) => c.method === 'delete');
  expect(deletes).toHaveLength(2);
  expect(deletes[1].params.withUnits).toBe('true');
  expect(window.confirm).toHaveBeenCalledTimes(2);
});

test('Admin: logout clears the key and returns to login; a 401 also signs out', async () => {
  localStorage.setItem('adminKey', 'secret-from-storage');
  const state = { items: [project], calls: [] };
  API.defaults.adapter = adminAdapter(state);
  const user = userEvent.setup();
  renderAt('/admin');
  await screen.findByRole('link', { name: project.name });
  await user.click(screen.getByRole('button', { name: 'تسجيل الخروج' }));
  await screen.findByRole('button', { name: 'دخول' });
  expect(localStorage.getItem('adminKey')).toBeNull();

  cleanup();
  localStorage.setItem('adminKey', 'stale-key');
  API.defaults.adapter = async () => { throw httpError(401); };
  renderAt('/admin');
  await screen.findByText(/انتهت الجلسة/);
  expect(localStorage.getItem('adminKey')).toBeNull();
});

test('Project gallery uploads files before saving and uses returned cover URL', async () => {
  localStorage.setItem('adminKey', 'upload-key');
  const { default: AddProjectModal } = await import('./components/AddProjectModal');
  let saved = null; let count = 0;
  API.defaults.adapter = async (config) => {
    if (config.url === '/uploads') { expect(config.headers.Authorization).toBe('Bearer upload-key'); expect(config.data.getAll('images')).toHaveLength(1); count++; return reply(config, { data: ['/uploads/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.webp'] }, 201); }
    if (config.url === '/projects') { saved = JSON.parse(config.data); return reply(config, { data: project }, 201); }
    throw Error('Unexpected route');
  };
  const user = userEvent.setup();
  render(<AddProjectModal isOpen onClose={() => {}} onAddProject={() => {}} />);
  for (const [label, value] of [['اسم المشروع', 'معرض جديد'], ['الرابط المختصر بالإنجليزية', 'gallery-test'], ['المدينة', 'جدة'], ['السعر يبدأ من (ر.س)', '0'], ['إجمالي الوحدات', '0'], ['العنوان', 'جدة'], ['خط العرض', '21'], ['خط الطول', '39'], ['الوصف', 'تفاصيل المشروع']]) await user.type(screen.getByLabelText(label, { exact: true }), value);
  await user.upload(screen.getByLabelText(/صور المشروع من جهازك/), new File(['test-image'], 'villa.jpg', { type: 'image/jpeg' }));
  await user.click(screen.getByRole('button', { name: 'حفظ المشروع' }));
  await waitFor(() => expect(saved?.image).toBe('/uploads/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.webp'));
  expect(saved.gallery).toHaveLength(1); expect(count).toBe(1); expect(saved.images).toBeUndefined();
});
