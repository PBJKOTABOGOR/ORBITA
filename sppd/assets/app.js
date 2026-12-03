(() => {
    'use strict';
    const $ = s => document.querySelector(s);
    const main = $('#main');
    const cfg = window.SPPD_CONFIG;
    const session = window.SPPD_SESSION;
    const token = session.token;
    const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const e = escape;
    const moneyText = n => String(n ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const moneyValue = n => String(n ?? '').replace(/\./g, '') || '0';
    const rup = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
    const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(new Date());
    const date = s => s ? new Date(s.slice(0, 10) + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
    const historyDate = value => {
        if (!value) return '—';
        const raw = String(value).trim();
        const normalized = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(raw) && !/(Z|[+-]\d{2}:?\d{2})$/i.test(raw)
            ? raw.replace(' ', 'T') + '+07:00' : raw;
        const d = new Date(normalized);
        if (Number.isNaN(d.getTime())) return 'Waktu tidak tercatat';
        const options = { timeZone: 'Asia/Jakarta' };
        return d.toLocaleDateString('id-ID', { ...options, day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('id-ID', { ...options, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) + ' WIB';
    };
    const registerDate = value => {
        const formatted = historyDate(value);
        if (!value || formatted === 'Waktu tidak tercatat') return formatted;
        const raw = String(value).trim();
        const normalized = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(raw) && !/(Z|[+-]\d{2}:?\d{2})$/i.test(raw)
            ? raw.replace(' ', 'T') + '+07:00' : raw;
        const d = new Date(normalized);
        const tz = { timeZone: 'Asia/Jakarta' };
        return d.toLocaleDateString('id-ID', { ...tz, day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-GB', { ...tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    };
    const displayActor = value => String(value || '—').replace(/\s*\(USR-[^)]+\)\s*$/i, '').trim() || '—';
    const status = {
        DRAFT: 'Draft',
        SIAP_CETAK: 'SPD terbit',
        SPJ: 'Biaya & berkas',
        PERIKSA: 'Diperiksa bendahara',
        PERBAIKAN: 'Perlu perbaikan',
        SIAP_BAYAR: 'Siap dibayarkan',
        DIBAYAR: 'Sudah dibayar',
        ARSIP: 'Selesai',
        BATAL: 'Dibatalkan'
    };
    const stages = ['DRAFT', 'SIAP_CETAK', 'SPJ', 'ARSIP'];
    const stageLabels = ['Buat SPD', 'SPD terbit', 'Biaya & berkas', 'Selesai'];
    const roles = ['OPERATOR', 'ADMIN_OPD', 'ADMIN_SHS'];
    const roleLabels = {
        OPERATOR: 'Operator',
        BENDAHARA: 'Bendahara',
        ADMIN_OPD: 'Admin PBJ',
        ADMIN_SHS: 'Admin SBU',
        SUPERADMIN: 'Superadmin',
        PEMERIKSA: 'Pemeriksa'
    };
    const unitName = 'Bagian Pengadaan Barang dan Jasa';
    const kopAddress = 'Jl. Ir.H.Juanda No.10 Telp. (0251)8321075 Fax. 8326530';
    let user;
    let opd = '';
    let offices = [];
    let directory = null;
    let directoryError = '';
    let directoryLoad = null;
    let registerRows = [];
    let boot = { trips: [], masters: { employees: [], office: null, number: [] }, rates: [] };
    let view = 'home';
    let current = null;
    let draft = null;
    const detailCache = new Map();
    const DETAIL_CACHE_LIMIT = 40;
    let year = '2026';
    let pending = 0;
    let refreshing = false;
    let epoch = 0;
    let toastTimer;
    let rateRows = [];
    let rateVersions = [];
    let rateVersion = '';
    let rateCatalogLoaded = false;
    let rateYear = '2026';
    let rateImportForm = null;
    let accessRows = [];
    let rateQuery = '';
    let listQuery = '';
    let listStatus = '';
    let employeeQuery = '';
    const pages = {
        rates: { page: 1, size: 10, sizes: [10, 20, 50, 100] },
        list: { page: 1, size: 10, sizes: [10, 20, 50] },
        employees: { page: 1, size: 10, sizes: [10, 20, 50, 100] }
    };

    // Satu kontrol halaman untuk semua daftar; filter selalu diterapkan sebelum paging.
    function paged(key, rows, draw) {
        const p = pages[key], count = rows.length, last = Math.max(1, Math.ceil(count / p.size));
        p.page = Math.min(Math.max(1, p.page), last);
        const start = (p.page - 1) * p.size, end = Math.min(start + p.size, count);
        const controls = `<div class="paging"><label>Tampilkan <select data-page-size="${key}" aria-label="Jumlah baris ${key}">${p.sizes.map(n => `<option value="${n}" ${n === p.size ? 'selected' : ''}>${n}</option>`).join('')}</select> baris</label><span class="paging-count">${count ? start + 1 : 0}–${end} dari ${count.toLocaleString('id-ID')}</span><div class="paging-nav"><button type="button" class="ghost small" data-act="page" data-table="${key}" data-step="-1" ${p.page === 1 ? 'disabled' : ''}>‹ Sebelumnya</button><span>Halaman ${p.page} / ${last}</span><button type="button" class="ghost small" data-act="page" data-table="${key}" data-step="1" ${p.page === last ? 'disabled' : ''}>Berikutnya ›</button></div></div>`;
        return draw(rows.slice(start, end)) + controls;
    }

    function updatePage(key) {
        const target = $( { rates: '#rateList', list: '#listRows', employees: '#employeeRows' }[key] );
        if (!target) return;
        target.innerHTML = key === 'rates' ? ratePage() : key === 'list' ? listPage() : employeePage();
        if (key === 'rates' && $('#rateCount')) $('#rateCount').textContent = filteredRates().length + ' dari ' + rateRows.length + ' item';
    }

    // Dialog aplikasi menggantikan confirm/prompt browser.
    function dialogMessage(message, options = {}) {
        const { title = 'Konfirmasi', input = false, value = '', accept = 'Lanjutkan', danger = false, money = false } = options;
        const dialog = document.createElement('dialog');
        dialog.className = 'orbita-dialog';
        dialog.setAttribute('aria-labelledby', 'dialogTitle');
        dialog.innerHTML = `<form method="dialog"><div class="dialog-head"><span class="dialog-symbol" aria-hidden="true">${danger ? '!' : 'i'}</span><h2 id="dialogTitle">${e(title)}</h2><button type="submit" value="cancel" class="ghost dialog-close" aria-label="Tutup">×</button></div><p>${e(message)}</p>${input ? `<label for="dialogValue">Isian</label><input id="dialogValue" value="${e(money ? moneyText(value) : value)}" ${money ? 'inputmode="numeric" data-money="1"' : ''} autocomplete="off">` : ''}<div class="dialog-actions"><button type="submit" value="cancel" class="ghost">Batal</button><button type="submit" value="ok" class="${danger ? 'danger' : ''}">${e(accept)}</button></div></form>`;
        document.body.append(dialog);
        return new Promise(resolve => {
            dialog.addEventListener('close', () => {
                const result = dialog.returnValue === 'ok' ? (input ? (money ? moneyValue(dialog.querySelector('input').value) : dialog.querySelector('input').value) : true) : (input ? null : false);
                dialog.remove();
                resolve(result);
            }, { once: true });
            if (money) dialog.querySelector('input').addEventListener('input', ev => formatMoneyInput(ev.target));
            if (input) dialog.querySelector('input').addEventListener('keydown', event => {
                if (event.key === 'Enter') { event.preventDefault(); dialog.close('ok'); }
            });
            dialog.showModal();
            (input ? dialog.querySelector('input') : dialog.querySelector('.dialog-actions .ghost')).focus();
        });
    }
    const ask = (message, value = '', money = false) => dialogMessage(message, { title: 'Isi keterangan', input: true, value, money, accept: 'Simpan' });
    const confirmAction = message => dialogMessage(message, { danger: /hapus|pembatalan|tinggalkan/i.test(message) });
    let initialToken = session.restore();
    let openingSession = false;
    let initializing = false;
    let formDirty = false;
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('orbita-sppd-v1') : null;
    const navIcons = {
        "home": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>",
        "new": "<path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 11v7m-3.5-3.5h7\"/>",
        "list": "<path d=\"M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01\"/>",
        "register": "<path d=\"M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1 0-4h14M8 7h8M8 11h6\"/>",
        "check": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18m-7 5h4M7 3h10\"/>",
        "master": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2m2-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 4v2\"/>",
        "rates": "<rect x=\"5\" y=\"2\" width=\"14\" height=\"20\" rx=\"2\"/><path d=\"M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8\"/>",
        "access": "<path d=\"M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zM9 12l2 2 4-4\"/>",
        "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
        "done": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 12 3 3 5-6\"/>"
    };

    // Ikon menu
    function uiIcon(k) {
        return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${navIcons[k] || navIcons.home}</svg>`;
    }

    // Hak akses
    function has(...rs) {
        return !!user?.grants.some(g => (g.opd === opd || g.opd === '*' && g.roles.includes('SUPERADMIN')) && (g.roles.includes('SUPERADMIN') || rs.some(r => g.roles.includes(r))));
    }

    function globalRole(...rs) {
        return !!user?.grants.some(g => g.roles.includes('SUPERADMIN') || rs.some(r => g.roles.includes(r)));
    }

    // Notifikasi dan status koneksi
    function toast(msg, error = false) {
        const t = $('#toast');
        t.textContent = msg;
        t.className = 'show' + (error ? ' error' : '');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => t.className = '', 4500);
    }

    function sync(text, off = false) {
        $('#sync').textContent = text;
        $('#sync').classList.toggle('off', off);
    }

    function synced() {
        sync('Tersinkron ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }

    // Komunikasi dengan Apps Script
    async function api(action, p = {}) {
        if (!token() || token() !== initialToken)
            throw Error('Sesi berganti. Buka kembali dari ORBITA.');
        if (!cfg.apiUrl)
            throw Error('Layanan SPPD belum dihubungkan. Isi URL Web App pada assets/config.js.');
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), ['importRates', 'syncEmployees'].includes(action) ? 120000 : 45000);
        try {
            const res = await fetch(cfg.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ action, token: token(), opd, year, ...p }),
                signal: ctrl.signal,
                cache: 'no-store'
            });
            let j;
            try { j = await res.json(); }
            catch (_) { throw Error('Web App SPPD belum memberikan respons yang sesuai. Periksa deployment dan izin akses Apps Script.'); }
            if (!j.ok) {
                if (['recordCosts', 'reviseCosts'].includes(action) && j.error === 'Rincian biaya belum lengkap.') {
                    throw Error('Apps Script SPPD masih versi lama. Perbarui Code.gs dan deploy versi terbaru, lalu coba lagi.');
                }
                throw Error(j.error || 'Permintaan belum berhasil.');
            }
            if (token() !== initialToken)
                throw Error('Sesi berganti.');
            return j.data;
        }
        catch (err) {
            if (err.name === 'AbortError')
                throw Error('Koneksi terlalu lama. Periksa jaringan dan riwayat sebelum mencoba lagi.');
            throw err;
        }
        finally {
            clearTimeout(t);
        }
    }

    async function work(btn, label, fn) {
        if (pending)
            return;
        pending++;
        const old = btn?.textContent;
        if (btn) {
            btn.disabled = true;
            btn.textContent = label;
        }
        sync(label, true);
        try {
            await fn();
            synced();
        }
        catch (err) {
            if (session.classify(err.message) !== 'connection') sessionError(err);
            else {
                toast(err.message, true);
                sync('Belum tersinkron', true);
            }
        }
        finally {
            pending--;
            if (btn?.isConnected) {
                btn.disabled = false;
                btn.textContent = old;
            }
            if (view === 'adjust') updateCostPreview();
        }
    }

    // Komponen tampilan
    function fail(msg, type = 'connection') {
        const login = type === 'login' || type === 'expired';
        const title = login ? 'Sambungkan akun ORBITA' : type === 'access' ? 'Akses Perjalanan Dinas belum diberikan' : 'Perjalanan Dinas belum terhubung';
        const hint = login ? '<p>Sudah login di ORBITA pada tab lain? Salin alamat halaman ini, lalu tempel di tab ORBITA tersebut. Sesi browser tidak otomatis berpindah antar-tab.</p>' : '';
        const connect = login ? '<button data-act="connectSession">Sambungkan akun</button><button class="ghost" data-act="copyAddress">Salin alamat SPPD</button>' : '';
        main.innerHTML = `<div class="panel"><h2>${title}</h2><p>${e(msg)}</p>${hint}<div class="actions">${connect}<button class="ghost" data-act="retry">Coba lagi</button></div><p id="sessionHint" role="status"></p></div>`;
        $('#headOffice').textContent = login ? 'Akun belum tersambung' : type === 'access' ? 'Menunggu hak akses' : 'Periksa koneksi layanan';
        sync(login ? 'Belum masuk' : type === 'access' ? 'Akses terbatas' : 'Tidak terhubung', true);
    }

    function clearWorkspace() {
        user = null;
        opd = '';
        offices = [];
        directory = null;
        directoryError = '';
        directoryLoad = null;
        accessRows = [];
        boot = { trips: [], masters: { employees: [], office: null, number: [] }, rates: [] };
        current = null;
        detailCache.clear();
        employeeQuery = '';
        Object.values(pages).forEach(p => p.page = 1);
        draft = null;
        formDirty = false;
        epoch++;
        $('#nav').innerHTML = '';
        $('#account').textContent = '';
        $('#avatar').textContent = 'O';
        $('#office').hidden = true;
    }

    function sessionError(err) {
        const type = session.classify(err.message);
        if (type === 'expired' || type === 'access') {
            if (type === 'expired') session.clear(initialToken);
            clearWorkspace();
        }
        fail(err.message, type);
    }

    async function connectSession(button) {
        if (openingSession || initializing) return;
        openingSession = true;
        button.disabled = true;
        try {
            await session.openLogin(text => {
                $('#sessionHint').textContent = text;
                sync('Menunggu login ORBITA', true);
            });
            await init();
        } catch (err) {
            fail(err.message, 'login');
        } finally {
            openingSession = false;
            if (button.isConnected) button.disabled = false;
        }
    }

    function field(label, key, val = '', type = 'text', extra = '') {
        const monetary = type === 'number' && /\(Rp\)/i.test(label);
        return `<div class="field"><label for="f-${key}">${e(label)}</label><input id="f-${key}" name="${key}" type="${monetary ? 'text' : type}" value="${e(monetary ? moneyText(val) : val)}" ${monetary ? 'inputmode="numeric" data-money="1" autocomplete="off"' : extra}></div>`;
    }

    function formatMoneyInput(el) {
        const digitsRight = el.value.slice(el.selectionStart ?? el.value.length).replace(/\D/g, '').length;
        // Nominal rupiah bulat; jangan ubah input negatif atau desimal menjadi nilai lain.
        if (!/^[\d.]*$/.test(el.value)) { el.value = el.dataset.lastMoney ?? ''; return; }
        el.value = moneyText(el.value);
        el.dataset.lastMoney = el.value;
        let cursor = el.value.length, remaining = digitsRight;
        while (cursor > 0 && remaining > 0) { if (/\d/.test(el.value[--cursor])) remaining--; }
        el.setSelectionRange(cursor, cursor);
    }

    function select(label, key, vals, val) {
        return `<div class="field"><label for="f-${key}">${e(label)}</label><select id="f-${key}" name="${key}"><option value="">Pilih ${e(label.toLowerCase())}</option>${vals.map(x => {
            let o = typeof x === 'object' ? x : { v: x, l: x };
            return `<option value="${e(o.v)}" ${String(o.v) === String(val) ? 'selected' : ''}>${e(o.l)}</option>`;
        }).join('')}</select></div>`;
    }

    function searchSelect(label, key, values, value, placeholder = 'Cari nama…') {
        const options = values.map(x => typeof x === 'object' ? x : { v: x, l: x });
        return `<div class="field picker"><label for="f-${key}">${e(label)}</label>
            <input type="search" data-search-select="f-${key}" placeholder="${e(placeholder)}" aria-label="Cari ${e(label)}" autocomplete="off">
            <select id="f-${key}" name="${key}"><option value="">Pilih ${e(label.toLowerCase())}</option>${options.map(o => `<option value="${e(o.v)}" ${String(o.v) === String(value) ? 'selected' : ''}>${e(o.l)}</option>`).join('')}</select></div>`;
    }

    function officeChoices() {
        return [...new Set([...offices, ...(directory?.opds || [])])].sort((a, b) => a.localeCompare(b, 'id'));
    }

    async function loadDirectory(force = false) {
        if (!globalRole('SUPERADMIN')) return;
        if (directory && !force) return;
        if (directoryLoad) return directoryLoad;
        const account = user?.id, sessionToken = token();
        directoryError = '';
        directoryLoad = api('directory').then(data => {
            if (user?.id !== account || token() !== sessionToken) return;
            directory = data;
            accessRows = data.access || [];
        }).catch(err => { directoryError = err.message; }).finally(() => { directoryLoad = null; });
        return directoryLoad;
    }

    function btn(text, act, extra = '', cls = '') {
        return `<button class="${cls}" data-act="${act}" ${extra}>${text}</button>`;
    }

    function pill(s) {
        return `<span class="pill ${['DIBAYAR', 'ARSIP', 'SIAP_BAYAR'].includes(s) ? 'ok' : ['PERBAIKAN', 'BATAL'].includes(s) ? 'err' : ['PERIKSA', 'SPJ'].includes(s) ? 'warn' : ''}">${e(status[s] || s)}</span>`;
    }

    function pipe(s) {
        if (s === 'BATAL') return '<div class="notice">Perjalanan dibatalkan. Alokasi pagu dilepas, nomor SPD tetap tercatat.</div>';
        const n = s === 'PERBAIKAN' ? 3 : stages.indexOf(s), finished = s === 'ARSIP';
        return `<div class="pipeline" data-status="${e(s)}" aria-label="Progres perjalanan dinas">${stageLabels.map((l, i) => {
            const done = finished || i < n, active = !finished && i === n;
            return `<div class="step ${done ? 'done' : active ? 'active' : ''}" ${active ? 'aria-current="step"' : ''}><b>${done ? '✓' : i + 1}</b><span>${e(l)}</span><small>${done ? 'Selesai' : active ? (s === 'PERBAIKAN' ? 'Perlu perbaikan' : 'Tahap saat ini') : (s ? 'Belum dimulai' : '')}</small></div>`;
        }).join('')}</div>`;
    }

    function top(title, sub, actions = '') {
        return `<div class="top"><div><h1>${e(title)}</h1><p>${e(sub)}</p></div><div class="actions">${actions}</div></div>`;
    }

    // Navigasi
    function nav() {
        const navView = ({ detail: 'list', adjust: 'list', addRate: 'rates' })[view] || view;
        const menu = [
            ['home', '⌂', 'Ringkasan'], ['new', '＋', 'Buat SPPD'],
            ['list', '▤', 'Riwayat SPPD'], ['budget', '▦', 'Monitoring pagu'],
            ['register', '≡', 'Register SPD'],
            ...(has('ADMIN_OPD') ? [['master', '♙', 'Pegawai & pejabat']] : []),
            ...(globalRole('ADMIN_SHS') ? [['rates', '▦', 'Standar biaya (SBU)']] : []),
            ...(globalRole('SUPERADMIN') ? [['access', '⚿', 'Hak akses']] : [])
        ];
        $('#nav').innerHTML = menu.map(([k, i, t]) => `<button class="nav-item ${navView === k ? 'on' : ''}" data-nav="${k}" ${navView === k ? 'aria-current="page"' : ''}><b class="nav-icon">${uiIcon(k)}</b><span>${e(t)}</span></button>`).join('');
        $('#headTitle').textContent = ({
            home: 'Ringkasan',
            new: 'Buat SPPD',
            budget: 'Monitoring pagu',
            list: 'Riwayat perjalanan',
            detail: 'Detail perjalanan',
            adjust: 'Penyesuaian biaya',
            register: 'Register SPD',
            check: 'Ruang bendahara',
            master: 'Pegawai & pejabat',
            rates: 'Standar biaya (SBU)',
            addRate: 'Tambah standar biaya',
            access: 'Hak akses'
        })[view] || 'Perjalanan Dinas';
        $('#headOffice').textContent = unitName;
        $('#account').textContent = user?.name || '';
        $('#avatar').textContent = (user?.name || 'O').slice(0, 1).toUpperCase();
        const sel = $('#office');
        sel.hidden = true;
        sel.innerHTML = offices.map(x => `<option ${x === opd ? 'selected' : ''}>${e(x)}</option>`).join('');
    }

    // Sesi dan ruang kerja OPD
    async function init() {
        if (initializing) return;
        const nextToken = session.restore();
        if (nextToken !== initialToken) detailCache.clear();
        initialToken = nextToken;
        if (!initialToken) {
            clearWorkspace();
            return fail('Belum ada sesi akun PBJ di tab ini.', 'login');
        }
        initializing = true;
        $('#headOffice').textContent = 'Memeriksa akun dan hak akses…';
        sync('Menyiapkan data…', true);
        try {
            const d = await api('init', { opd: sessionStorage.getItem('orbita_sppd_opd') || '' });
            user = d.user;
            offices = d.offices;
            opd = d.selected || '';
            boot = d.boot || { trips: [], masters: { employees: [], office: null, number: [] }, rates: [] };
            view = 'home';
            nav();
            render();
            synced();
        } catch (err) {
            sessionError(err);
        } finally {
            initializing = false;
        }
    }

    async function switchOffice(x, targetView = 'home') {
        opd = x;
        epoch++;
        sessionStorage.setItem('orbita_sppd_opd', x);
        view = targetView;
        current = null;
        detailCache.clear();
        draft = null;
        boot = { trips: [], masters: { employees: [], office: null, number: [] }, rates: [] };
        nav();
        main.innerHTML = '<div class="panel"><p>Membuka ruang kerja OPD…</p><div class="loading-line"><i></i></div></div>';
        try {
            boot = await api('boot');
            render();
            synced();
        }
        catch (err) {
            sessionError(err);
        }
    }

    // Ringkasan dan daftar perjalanan
    function tableRows(rows) {
        return rows.length ? `<div class="table-wrap"><table><thead><tr><th>Perjalanan dinas</th><th>Peserta</th><th>Jumlah</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${e(r.purpose)}</b><small>${e(r.destination)} · ${date(r.start)} — ${date(r.end)}</small><small>Input: ${e(r.createdBy || '—')}</small></td><td>${r.people} orang</td><td><b>${r.costsRecorded === false ? 'Belum diisi' : rup(r.total)}</b></td><td>${pill(r.status)}</td><td>${btn('Buka', 'detail', `data-id="${e(r.id)}"`, 'ghost small')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Belum ada perjalanan dinas pada daftar ini.</div>';
    }

    // Ringkasan pagu berasal dari KODE_REK dan transaksi yang sudah diterbitkan.
    function budgetRows() {
        return boot.budget?.accounts || [];
    }

    function budgetTable() {
        const rows = budgetRows();
        if (!rows.length) return '<div class="empty">Belum ada rekening perjalanan dinas untuk tahun ini. Sumber SIPD saat ini adalah tahun 2026.</div>';
        return `<div class="table-wrap"><table><thead><tr><th>Subkegiatan / rekening</th><th>Pagu</th><th>Terpakai sebelum aplikasi</th><th>Biaya tercatat</th><th>SPD belum ada biaya</th><th>Sisa pagu internal</th>${has('ADMIN_OPD') ? '<th></th>' : ''}</tr></thead><tbody>${rows.map(r => `<tr><td><b>${e(r.activity)}</b><small>${e(r.sub)} · ${e(r.account)} · ${e(r.fundName)}</small></td><td>${rup(r.pagu)}</td><td>${r.confirmed ? rup(r.opening) : '<span class="pill warn">Belum diatur</span>'}</td><td>${rup(r.used)}</td><td>${r.pendingCosts || 0} SPD</td><td><b>${r.confirmed && !boot.budget.unmatched ? rup(r.remaining) : 'Belum pasti'}</b>${r.confirmed ? `<div class="budget-meter"><i style="width:${Math.min(100, Math.max(0, (r.opening + r.used) / Math.max(1, r.pagu) * 100))}%"></i></div>` : ''}</td>${has('ADMIN_OPD') ? `<td>${btn('Atur pemakaian awal', 'openingBudget', `data-id="${e(r.key)}"`, 'ghost small')}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
    }

    function budgetWarning() {
        const messages = [];
        if (boot.budget?.unmatched) messages.push(`Ada SPD lama senilai ${rup(boot.budget.unmatched)} yang belum terhubung ke rekening. Pencatatan biaya ditahan.`);
        if (boot.budget?.pendingCosts) messages.push(`${boot.budget.pendingCosts} SPD sudah terbit tetapi biayanya belum dicatat. Sisa pagu belum memperhitungkan SPD tersebut.`);
        return messages.map(text => `<div class="notice">${e(text)}</div>`).join('');
    }

    function budgetPage() {
        return top('Monitoring pagu perjalanan dinas', 'Tahun ' + year + ' · ' + unitName, btn('Perbarui', 'refreshBudget', '', 'ghost')) + `<div class="panel"><div class="section-title"><h2>Anggaran per subkegiatan</h2><label>Tahun <select id="budgetYear" aria-label="Tahun anggaran">${[...new Set([year,today().slice(0,4),...boot.trips.map(t=>String(t.year||'')).filter(y=>/^\d{4}$/.test(y)),'2026'])].sort().reverse().map(y=>`<option value="${e(y)}" ${y===year?'selected':''}>${e(y)}</option>`).join('')}</select></label></div><p>Saldo internal dihitung dari pagu KODE_REK, pemakaian awal dan biaya SPD yang sudah dicatat. SPD tanpa biaya dan draft belum mengurangi pagu. Ini bukan data pencairan SIPD.</p>${budgetWarning()}${budgetTable()}</div>`;
    }

    function home() {
        const t = boot.trips.filter(x => String(x.year) === year), accounts = budgetRows();
        const ready = accounts.length > 0 && accounts.every(x => x.confirmed) && !boot.budget?.unmatched;
        const sum = k => accounts.reduce((n, x) => n + x[k], 0);
        const cards = [['Pagu perjalanan dinas', accounts.length ? rup(sum('pagu')) : 'Belum tersedia', 'blue'], ['Terpakai / teralokasi', ready ? rup(sum('opening') + sum('used')) : 'Belum pasti', 'amber'], ['Sisa pagu internal', ready ? rup(sum('remaining')) : 'Belum pasti', 'green'], ['SPD tercatat', t.filter(x => x.status !== 'BATAL').length, 'blue']];
        return `<div class="welcome"><div class="eyebrow">${e(unitName)} · ${year}</div><div class="top"><div><h1>Perjalanan Dinas</h1><p>Siapkan SPD, kuitansi dan rincian biaya. Pantau sisa pagu di sini.</p></div>${btn('+ Buat SPPD', 'new')}</div></div><div class="cards">${cards.map(([l,n,c],i) => `<div class="card kpi kpi-${i}"><div class="kpi-head"><small>${l}</small><span class="kpi-icon">${uiIcon(['list','clock','check','done'][i])}</span></div><strong class="${c} budget-kpi">${n}</strong><span class="kpi-caption">${['KODE_REK · SIPD','Pemakaian awal + biaya tercatat','Belum termasuk SPD tanpa biaya','Termasuk draft'][i]}</span></div>`).join('')}</div><div class="panel"><div class="section-title"><h2>Anggaran per subkegiatan</h2>${btn('Lihat pagu', 'budget', '', 'ghost small')}</div>${budgetWarning()}${budgetTable()}</div><div class="panel"><div class="section-title"><h2>Perjalanan terbaru</h2>${btn('Lihat semua', 'list', '', 'ghost small')}</div>${tableRows(t.slice(0,8))}</div>`;
    }

    function filteredTrips() {
        return boot.trips.filter(r => (view !== 'check' || ['PERIKSA', 'SIAP_BAYAR', 'PERBAIKAN', 'DIBAYAR', 'ARSIP'].includes(r.status)) && (!listStatus || r.status === listStatus) && (!listQuery || (r.purpose + ' ' + r.destination).toLowerCase().includes(listQuery.toLowerCase())));
    }

    function listPage() {
        return paged('list', filteredTrips(), tableRows);
    }

    function list() {
        return top(view === 'check' ? 'Ruang bendahara' : 'Riwayat perjalanan', view === 'check' ? 'Periksa kelengkapan, beri catatan, dan pantau pembayaran.' : 'Lihat perkembangan setiap pengajuan.', has('OPERATOR', 'ADMIN_OPD') ? btn('+ Buat baru', 'new') : '') + `<div class="panel"><div class="toolbar"><input id="listQuery" placeholder="Cari kegiatan atau tujuan…" value="${e(listQuery)}"><select id="listStatus" style="max-width:220px"><option value="">Semua status</option>${Object.entries(status).filter(([k]) => stages.includes(k) || k === 'BATAL' || boot.trips.some(t => t.status === k)).map(([k, v]) => `<option value="${k}" ${listStatus === k ? 'selected' : ''}>${v}</option>`).join('')}</select>${btn('Perbarui', 'refresh', '', 'ghost small')}</div><div id="listRows">${listPage()}</div></div>`;
    }

    // Formulir perjalanan dan perhitungan biaya
    function ratesFor(d) {
        return boot.rates.filter(r => String(r.year) === d.start.slice(0, 4) && String(r.validFrom) <= d.start && r.name === 'Uang Harian Perjalanan Dinas Luar Daerah ' + d.province && r.spec === d.category).sort((a, b) => String(b.validFrom).localeCompare(String(a.validFrom)));
    }
    function dailyRateStatus(d, province, category) {
        const exact = boot.rates.filter(r => String(r.year) === String(d.year) && r.name === 'Uang Harian Perjalanan Dinas Luar Daerah ' + province && r.spec === category);
        const rate = ratesFor({ ...d, province, category })[0];
        const future = exact.filter(r => String(r.validFrom) > d.start).sort((a, b) => String(a.validFrom).localeCompare(String(b.validFrom)))[0];
        if (rate) return { rate, message: `Uang harian: ${rup(rate.rate)} / orang / hari · ${d.days} hari = ${rup(rate.rate * d.days)} per pegawai. SBU berlaku sejak ${date(rate.validFrom)}.` };
        if (future) return { rate: null, message: `Tarif ${province} tersedia (${rup(future.rate)}/hari), tetapi baru berlaku ${date(future.validFrom)}. Perjalanan tanggal ${date(d.start)} belum tercakup. Periksa tanggal berlaku di menu SBU.` };
        return { rate: null, message: province ? `Belum ada tarif aktif ${province} untuk ${category || 'jenis perjalanan ini'} pada ${date(d.start)}.` : 'Pilih provinsi tujuan untuk melihat tarif SBU.' };
    }

    // Daftar kota/kabupaten yang sering dipakai. Tarif tetap mengikuti provinsi pada SBU.
    const destinationRegions = {
        "DKI Jakarta": [
            "Jakarta",
            "Jakarta Pusat",
            "Jakarta Utara",
            "Jakarta Barat",
            "Jakarta Selatan",
            "Jakarta Timur",
            "Kabupaten Kepulauan Seribu"
        ],
        "Jawa Barat": [
            "Kota Bandung",
            "Kota Banjar",
            "Kota Bekasi",
            "Kota Bogor",
            "Kota Cimahi",
            "Kota Cirebon",
            "Kota Depok",
            "Kota Sukabumi",
            "Kota Tasikmalaya",
            "Kabupaten Bandung",
            "Kabupaten Bandung Barat",
            "Kabupaten Bekasi",
            "Kabupaten Bogor",
            "Kabupaten Ciamis",
            "Kabupaten Cianjur",
            "Kabupaten Cirebon",
            "Kabupaten Garut",
            "Kabupaten Indramayu",
            "Kabupaten Karawang",
            "Kabupaten Kuningan",
            "Kabupaten Majalengka",
            "Kabupaten Pangandaran",
            "Kabupaten Purwakarta",
            "Kabupaten Subang",
            "Kabupaten Sukabumi",
            "Kabupaten Sumedang",
            "Kabupaten Tasikmalaya"
        ],
        "Banten": [
            "Kota Cilegon",
            "Kota Serang",
            "Kota Tangerang",
            "Kota Tangerang Selatan",
            "Kabupaten Lebak",
            "Kabupaten Pandeglang",
            "Kabupaten Serang",
            "Kabupaten Tangerang"
        ],
        "D.I Yogyakarta": [
            "Kota Yogyakarta",
            "Kabupaten Bantul",
            "Kabupaten Gunungkidul",
            "Kabupaten Kulon Progo",
            "Kabupaten Sleman"
        ],
        "Jawa Tengah": [
            "Kota Magelang",
            "Kota Pekalongan",
            "Kota Salatiga",
            "Kota Semarang",
            "Kota Surakarta",
            "Kota Tegal",
            "Kabupaten Banjarnegara",
            "Kabupaten Banyumas",
            "Kabupaten Batang",
            "Kabupaten Blora",
            "Kabupaten Boyolali",
            "Kabupaten Brebes",
            "Kabupaten Cilacap",
            "Kabupaten Demak",
            "Kabupaten Grobogan",
            "Kabupaten Jepara",
            "Kabupaten Karanganyar",
            "Kabupaten Kebumen",
            "Kabupaten Kendal",
            "Kabupaten Klaten",
            "Kabupaten Kudus",
            "Kabupaten Magelang",
            "Kabupaten Pati",
            "Kabupaten Pekalongan",
            "Kabupaten Pemalang",
            "Kabupaten Purbalingga",
            "Kabupaten Purworejo",
            "Kabupaten Rembang",
            "Kabupaten Semarang",
            "Kabupaten Sragen",
            "Kabupaten Sukoharjo",
            "Kabupaten Tegal",
            "Kabupaten Temanggung",
            "Kabupaten Wonogiri",
            "Kabupaten Wonosobo"
        ],
        "Jawa Timur": [
            "Kota Batu",
            "Kota Blitar",
            "Kota Kediri",
            "Kota Madiun",
            "Kota Malang",
            "Kota Mojokerto",
            "Kota Pasuruan",
            "Kota Probolinggo",
            "Kota Surabaya",
            "Kabupaten Bangkalan",
            "Kabupaten Banyuwangi",
            "Kabupaten Blitar",
            "Kabupaten Bojonegoro",
            "Kabupaten Bondowoso",
            "Kabupaten Gresik",
            "Kabupaten Jember",
            "Kabupaten Jombang",
            "Kabupaten Kediri",
            "Kabupaten Lamongan",
            "Kabupaten Lumajang",
            "Kabupaten Madiun",
            "Kabupaten Magetan",
            "Kabupaten Malang",
            "Kabupaten Mojokerto",
            "Kabupaten Nganjuk",
            "Kabupaten Ngawi",
            "Kabupaten Pacitan",
            "Kabupaten Pamekasan",
            "Kabupaten Pasuruan",
            "Kabupaten Ponorogo",
            "Kabupaten Probolinggo",
            "Kabupaten Sampang",
            "Kabupaten Sidoarjo",
            "Kabupaten Situbondo",
            "Kabupaten Sumenep",
            "Kabupaten Trenggalek",
            "Kabupaten Tuban",
            "Kabupaten Tulungagung"
        ],
        "Bali": [
            "Kota Denpasar",
            "Kabupaten Badung",
            "Kabupaten Bangli",
            "Kabupaten Buleleng",
            "Kabupaten Gianyar",
            "Kabupaten Jembrana",
            "Kabupaten Karangasem",
            "Kabupaten Klungkung",
            "Kabupaten Tabanan"
        ]
    };
    function normalizePlace(value) {
        return String(value || '').trim().toLocaleLowerCase('id').replace(/\s+/g, ' ');
    }
    function knownProvince(value) {
        const name = normalizePlace(value);
        if (/^(dki jakarta|jakarta|kota jakarta)( |$)/.test(name)) return 'DKI Jakarta';
        const exact = Object.entries(destinationRegions).filter(([p, cities]) => cities.some(city => normalizePlace(city) === name || normalizePlace(city).replace(/^(kota|kabupaten) /, '') === name));
        return exact.length === 1 ? exact[0][0] : '';
    }
    function initialProvince(d, provinces) {
        if (provinces.includes(d.province)) return d.province;
        const inferred = knownProvince(d.destination);
        return provinces.find(p => normalizePlace(p) === normalizePlace(d.destination)) || (provinces.includes(inferred) ? inferred : '');
    }
    function cityOptions(province) {
        return destinationRegions[province] || [];
    }
    function initialCity(d, province) {
        const name = normalizePlace(d.costCity || d.destination);
        const cities = cityOptions(province);
        if (!province) return '';
        if (!cities.length) return d.costCity || d.destination || '';
        const exact = cities.find(city => normalizePlace(city) === name);
        if (exact) return exact;
        const matches = cities.filter(city => normalizePlace(city).replace(/^(kota|kabupaten) /, '') === name);
        return matches.length === 1 ? matches[0] : '';
    }
    function cityField(province, value) {
        if (!province) return field('Kota / kabupaten tujuan', 'costCity', '', 'text', 'disabled placeholder="Pilih provinsi dahulu"');
        const cities = cityOptions(province);
        if (cities.length) return select('Kota / kabupaten tujuan', 'costCity', cities, value);
        return field('Kota / kabupaten tujuan', 'costCity', value, 'text', 'placeholder="Isi kota atau kabupaten sesuai SPD"');
    }
    function costSelection(d, x) {
        if (!x.costProvince || !x.costCity?.trim() || !x.costCategory) return { rate: null, message: 'Pilih provinsi, kota/kabupaten dan jenis perjalanan.' };
        const known = knownProvince(d.destination);
        const selected = knownProvince(x.costCity);
        if ((known && known !== x.costProvince) || (selected && selected !== x.costProvince)) return { rate: null, message: 'Provinsi tujuan harus sesuai dengan kota/kabupaten pada SPD. Periksa kembali tujuan perjalanan.' };
        const exactCity = (cityOptions(x.costProvince)).find(c => normalizePlace(c) === normalizePlace(d.destination));
        if (exactCity && x.costProvince !== 'DKI Jakarta' && normalizePlace(exactCity) !== normalizePlace(x.costCity)) return { rate: null, message: 'Kota/kabupaten tarif harus sesuai tujuan SPD.' };
        return dailyRateStatus(d, x.costProvince, x.costCategory);
    }

    const costLabels = ['Bensin', 'Tol dan parkir', 'Sewa kendaraan', 'Tiket pesawat', 'Penginapan', 'Lainnya'];

    function newDraft() {
        return {
            requestId: crypto.randomUUID(),
            spdOnly: true,
            costsRecorded: false,
            origin: 'Kota Bogor',
            destination: '',
            province: '',
            category: 'Luar Kota',
            purpose: '',
            activity: '',
            account: '',
            budgetKey: '',
            transport: '',
            start: today(),
            end: today(),
            issued: today(),
            mode: 'manual',
            participants: []
        };
    }

    function makeDraft(d) {
        return { ...d, mode: 'manual', participants: d.participants.map(p => ({
                employeeId: p.employeeId,
                number: p.number || '',
                rateKey: p.rateKey,
                costs: (p.costs || []).map(c => ({ ...c })),
                advance: p.advance || 0
            })) };
    }

    function officeReady() {
        const office = boot.masters.office;
        const sub = ((view === 'new' ? draft?.budgetKey : current?.budgetKey) || '').split('|')[1];
        const pptk = office?.pptkBySub?.[sub];
        const d = view === 'new' ? draft : current;
        if (d?.spdOnly && d.costsRecorded === false) return !!office && ['name', 'kpaName', 'kpaNip'].every(key => String(office[key] || '').trim());
        return !!office && ['name', 'kpaName', 'bendName'].every(key => String(office[key] || '').trim()) && (!sub || !!(pptk?.name && pptk?.nip));
    }

    function preparationNotice() {
        const items = [];
        const masterLink = has('ADMIN_OPD') ? btn('Buka Pegawai & pejabat', 'master', '', 'ghost small') : '';
        if (!officeReady()) items.push(`<div>Nama pejabat belum lengkap. Draft boleh disimpan. Lengkapi PA/KPA sebelum menerbitkan SPD baru.</div>${masterLink}`);
        if (!boot.masters.employees.length) items.push(`<div>Belum ada pegawai. Tambahkan pegawai terlebih dahulu untuk memilih peserta.</div>${masterLink}`);

        return items.length ? `<div class="notice setup-notice">${items.map(item => `<div class="setup-item">${item}</div>`).join('')}</div>` : '';
    }

    function form() {
        const d = draft;
        const legacy = !d.spdOnly;
        const oldNotice = legacy ? '<div class="notice info">Draft lama sudah memiliki data biaya. Data tersebut tetap disimpan; perubahan biaya dilakukan melalui detail setelah terbit.</div>' : '';
        return top(d.id ? 'Ubah draft SPD' : 'Buat perjalanan dinas', 'Isi data perjalanan dan peserta. Setelah SPD terbit, kuitansi dapat dibuat dari riwayat.', btn('Kembali', 'list', '', 'ghost')) + preparationNotice() + oldNotice +
            `<div class="panel"><h2>1. Informasi perjalanan</h2><div class="grid">
                ${field('Tempat berangkat', 'origin', d.origin)}${field('Kota / kabupaten tujuan', 'destination', d.destination)}
                ${field('Tanggal berangkat', 'start', d.start, 'date')}${field('Tanggal kembali', 'end', d.end, 'date')}
                ${field('Tanggal SPD', 'issued', d.issued, 'date')}${field('Alat angkutan', 'transport', d.transport)}
                <div class="wide"><label>Maksud dan tujuan perjalanan</label><textarea name="purpose">${e(d.purpose)}</textarea></div>
                <div class="wide">${searchSelect('Rekening perjalanan dinas / subkegiatan', 'budgetKey', budgetRows().map(b => ({v:b.key,l:b.activity + ' · ' + b.account + ' · ' + b.fundName})), d.budgetKey || '', 'Cari subkegiatan atau kode rekening…')}<div class="notice info" id="budgetHint"></div></div>
            </div></div>
            <div class="panel"><div class="section-title"><h2>2. Peserta perjalanan dinas</h2>${legacy ? '' : btn('+ Tambah pegawai', 'addPerson', '', 'ghost')}</div><p>Pilih pegawai yang akan dibuatkan SPD.</p><div id="people"></div><div class="total"><div><small>Durasi dan peserta</small><div id="daysText"></div></div></div></div>
            <div class="panel"><h2>3. Penomoran SPD</h2><div class="notice info">Nomor SPD diisi manual sesuai nomor Surat Perintah (Sprint). Isi nomor pada masing-masing peserta sebelum menerbitkan SPD. Peserta dari Sprint yang sama boleh menggunakan nomor yang sama dalam satu perjalanan.</div></div>
            <div class="panel"><h2>4. Surat perintah (opsional)</h2><p>Unggah PDF jika sudah ada. Jika belum, bisa menyusul dari riwayat SPPD.</p><input type="file" id="draftLetter" accept="application/pdf"></div>
            <div class="actions">${btn('Simpan draft SPD', 'saveDraft')}${btn('Batal', 'list', '', 'ghost')}</div>`;
    }

    function people() {
        const d = draft;
        $('#people').innerHTML = d.participants.length ? d.participants.map((p, i) =>
            `<div class="person"><div class="section-title"><h3>Peserta ${i + 1}</h3>${d.spdOnly ? btn('Hapus', 'removePerson', `data-i="${i}"`, 'danger small') : ''}</div><div class="grid">
                ${d.spdOnly ? searchSelect('Pegawai', `employee-${i}`, boot.masters.employees.map(x => ({ v: x.id, l: x.name + ' · ' + x.nip })), p.employeeId, 'Cari nama atau NIP…') : field('Pegawai', `legacy-${i}`, boot.masters.employees.find(x => x.id === p.employeeId)?.name || p.employeeId, 'text', 'readonly')}
                ${field('Nomor SPD sesuai Sprint (dapat diisi nanti)', `number-${i}`, p.number)}
            </div></div>`).join('') : '<div class="empty">Belum ada peserta. Klik Tambah pegawai.</div>';
        totals();
    }

    function totals() {
        const d = draft, days = Math.round((Date.parse(d.end) - Date.parse(d.start)) / 86400000) + 1;
        const n = Number.isFinite(days) && days > 0 ? days : 0;
        const b = budgetRows().find(x => x.key === d.budgetKey), hint = $('#budgetHint');
        if (hint) {
            if (!b) hint.textContent = 'Pilih rekening perjalanan dinas sesuai kegiatan.';
            else {
                hint.textContent = 'Pagu: ' + rup(b.pagu) + ' · Sisa tercatat: ' + (b.confirmed && !boot.budget?.unmatched ? rup(b.remaining) : 'belum dipastikan admin');
                if (b.pendingCosts) hint.textContent += ' · ' + b.pendingCosts + ' SPD belum ada biaya';
                hint.textContent += ' · Biaya SPD ini dicatat setelah terbit.';
            }
        }
        if ($('#daysText')) $('#daysText').textContent = n + ' hari · ' + d.participants.length + ' pegawai';
    }

    // Detail perjalanan dan penyesuaian biaya
    // Rincian bebas; kategori menentukan plafon, bukan nama yang diketik.
    function costKind(c) {
        return c.kind || (c.label === 'Tiket pesawat' ? 'flight' : c.label === 'Penginapan' ? 'lodging' : 'road');
    }
    const standardCosts = [
        { label: 'Bensin', kind: 'road' },
        { label: 'Tol dan parkir', kind: 'road' },
        { label: 'Sewa kendaraan', kind: 'road' },
        { label: 'Penginapan', kind: 'lodging' }
    ];
    function initialCosts(p, first, flightSelected) {
        const saved = (p.costs || []).map(c => ({ ...c, kind: costKind(c) }));
        const existing = saved.filter(c => c.kind !== 'flight' || flightSelected || c.amount > 0);
        if (!first) return existing;
        const defaults = standardCosts.map(c => existing.find(x => x.label === c.label && x.kind === c.kind) || { ...c, amount: 0, note: '' });
        if (flightSelected && !existing.some(c => c.kind === 'flight')) {
            defaults.push({ label: 'Tiket pesawat', kind: 'flight', amount: 0, note: '' });
        }
        return defaults.concat(existing.filter(c => !standardCosts.some(x => x.label === c.label && x.kind === c.kind) && (c.kind === 'flight' && flightSelected || c.amount > 0 || c.note)));
    }
    function costRows(i, costs, flightSelected) {
        let index = 0;
        const renderRow = c => {
            const j = index++, kind = costKind(c);
            return `<div class="cost-line" data-cost-row><input type="hidden" name="adjKind-${i}-${j}" value="${e(kind)}"><div class="grid cost-line-fields">${field('Rincian biaya', `adjLabel-${i}-${j}`, c.label, 'text', kind === 'road' ? '' : 'readonly')}${field('Nominal (Rp)', `adj-${i}-${j}`, c.amount || 0, 'number')}${field('Keterangan', `adjNote-${i}-${j}`, c.note)}</div>${btn('Hapus', 'removeCost', `data-i="${i}" data-j="${j}"`, 'danger small')}</div>`;
        };
        const road = costs.filter(c => costKind(c) === 'road');
        const flight = costs.filter(c => costKind(c) === 'flight');
        const lodging = costs.filter(c => costKind(c) === 'lodging');
        const add = (label, kind) => btn(label, 'addCost', `data-i="${i}" data-kind="${kind}"`, 'ghost small');
        return `<section class="cost-group"><div class="section-title"><h4>2. Transportasi</h4></div>${road.concat(flight).map(renderRow).join('')}<div class="actions">${add('+ Tambah rincian transportasi', 'road')}${flightSelected && !flight.length ? add('+ Tiket pesawat', 'flight') : ''}</div></section>
            <section class="cost-group"><div class="section-title"><h4>3. Penginapan</h4></div>${lodging.map(renderRow).join('')}${lodging.length ? '' : add('+ Penginapan', 'lodging')}</section>`;
    }
    function readCosts(i, x) {
        return [...$(`#costRows-${i}`).querySelectorAll('[data-cost-row]')].map((_,j) => ({
            label: x[`adjLabel-${i}-${j}`] || '', kind: x[`adjKind-${i}-${j}`] || 'road',
            amount: Number(x[`adj-${i}-${j}`]) || 0, note: x[`adjNote-${i}-${j}`] || ''
        }));
    }
    function changeCostRows(i, removeIndex, kind = 'road') {
        const x = formData('#adjustForm'), costs = readCosts(i, x);
        if (kind === 'flight' && removeIndex === undefined && !x.flightRateKey) return;
        if (removeIndex === undefined) {
            if (costs.length >= 50) return toast('Maksimal 50 rincian per peserta.', true);
            if (kind !== 'road' && costs.some(c => c.kind === kind)) return;
            costs.push({label: kind === 'flight' ? 'Tiket pesawat' : kind === 'lodging' ? 'Penginapan' : '', kind, amount:0,note:''});
        } else costs.splice(removeIndex,1);
        $(`#costRows-${i}`).innerHTML = costRows(i, costs, !!x.flightRateKey);
        updateCostPreview();
    }
    // Perubahan referensi hanya memperbarui baris tiket, tanpa mengambil data dari server.
    function changeFlightReference(el) {
        const x = formData('#adjustForm');
        const all = current.participants.map((_, i) => readCosts(i, x));
        if (!el.value && all.some(costs => costs.some(c => c.kind === 'flight' && c.amount > 0))) {
            el.value = el.dataset.previous || '';
            toast('Hapus atau kosongkan nominal tiket pesawat dahulu sebelum melepas referensi.', true);
            updateCostPreview();
            return;
        }
        const selected = !!el.value;
        el.dataset.previous = el.value;
        all.forEach((costs, i) => {
            if (!selected) costs = costs.filter(c => c.kind !== 'flight');
            else if (!costs.some(c => c.kind === 'flight')) costs.push({ label: 'Tiket pesawat', kind: 'flight', amount: 0, note: '' });
            $(`#costRows-${i}`).innerHTML = costRows(i, costs, selected);
        });
        updateCostPreview();
    }

    // Baris kosong tidak ikut dikirim. Biaya yang diisi tetap perlu nama dan keterangan.
    function costsForSave(i, x) {
        return readCosts(i, x).filter(c => c.amount !== 0 || c.note.trim());
    }

    function validateCostEntries(d, x) {
        for (let i = 0; i < d.participants.length; i++) {
            const costs = readCosts(i, x);
            for (let j = 0; j < costs.length; j++) {
                const c = costs[j], name = d.participants[i].name;
                let message = '', fieldName = '';
                if ((c.amount || c.note.trim()) && !c.label.trim()) {
                    message = `${name}: isi nama rincian biaya.`;
                    fieldName = `adjLabel-${i}-${j}`;
                } else if (c.amount > 0 && !c.note.trim()) {
                    message = `${name}: isi keterangan ${c.label}.`;
                    fieldName = `adjNote-${i}-${j}`;
                } else if (!Number.isSafeInteger(c.amount) || c.amount < 0 || c.amount > 1e12) {
                    message = `${name}: periksa nominal ${c.label}.`;
                    fieldName = `adj-${i}-${j}`;
                }
                if (message) return { message, fieldName };
            }
        }
        return null;
    }

    const roadPrefix = 'biaya transportasi dari kota bogor dengan kendaraan ke ';
    const flightPrefix = 'Satuan Biaya Tiket Pesawat Perjalanan Dinas Dalam Negeri PP';
    function eligibleRates(d) {
        return boot.rates.filter(r => String(r.year) === String(d.year) && r.validFrom && String(r.validFrom).slice(0, 10) <= d.start);
    }
    function roadLimit(d, x) {
        if (d.costsRecorded !== false && d.transportRates?.road) return d.transportRates.road;
        if (!['bogor', 'kota bogor'].includes(normalizePlace(d.origin))) return null;
        const city = normalizePlace(x.costCity || d.costCity || d.destination);
        const province = x.costProvince || d.province || knownProvince(city);
        const dest = province === 'DKI Jakarta' ? 'dki jakarta' : province === 'Banten' ? 'banten' : city;
        const r = eligibleRates(d).filter(r => normalizePlace(r.name).startsWith(roadPrefix) && normalizePlace(r.unit) === 'kendaraan' && normalizePlace(r.spec) === dest).sort((a,b) => String(b.validFrom).localeCompare(String(a.validFrom)))[0];
        return r ? { key:r.key, name:r.name, amount:Number(r.rate), unit:r.unit } : null;
    }
    function flightOptions(d) {
        const newest = new Map();
        for (const r of eligibleRates(d).filter(r => r.name.startsWith(flightPrefix) && /orang\s*\/\s*pp/i.test(r.unit)).sort((a,b) => String(b.validFrom).localeCompare(String(a.validFrom)))) {
            const k = r.name + '|' + r.spec;
            if (!newest.has(k)) newest.set(k,r);
        }
        const previous = d.transportRates?.flight;
        const items = [...newest.values()].map(r => ({v:r.key,l:r.name.replace(flightPrefix,'').trim()+' · '+r.spec+' · '+rup(r.rate)}));
        if (previous && !items.some(o=>o.v===previous.key)) items.unshift({v:previous.key,l:previous.name.replace(flightPrefix,'').trim()+' · '+previous.spec+' · '+rup(previous.amount)+' (tersimpan)'});
        return items;
    }
    function flightLimit(d,key) {
        if (d.transportRates?.flight && d.transportRates.flight.key === key) return d.transportRates.flight.amount;
        const rate = eligibleRates(d).find(r => r.key === key && r.name.startsWith(flightPrefix) && /orang\s*\/\s*pp/i.test(r.unit));
        return rate ? Number(rate.rate) : null;
    }
    function transportPreview(d,x) {
        const ref = roadLimit(d,x), flight = flightLimit(d,x.flightRateKey), participants = d.participants.map((p,i) => {
            const costs = readCosts(i,x);
            const road = costs.filter(c=>c.kind==='road').reduce((n,c)=>n+c.amount,0);
            const ticket = costs.filter(c=>c.kind==='flight').reduce((n,c)=>n+c.amount,0);
            return {road,ticket,flightBad:ticket>0&&(flight===null||ticket>flight)};
        });
        const used = participants.reduce((n,p)=>n+p.road,0), roadBad = used>0&&(!ref||used>ref.amount);
        return {ref,used,roadBad,flight,participants,bad:roadBad||participants.some(p=>p.flightBad)};
    }

    function adjustment() {
        const d = current, first = d.costsRecorded === false;
        const provs = [...new Set(boot.rates.filter(r => String(r.year) === String(d.year) && r.name.startsWith('Uang Harian Perjalanan Dinas Luar Daerah ')).map(r => r.name.replace('Uang Harian Perjalanan Dinas Luar Daerah ', '')))].sort();
        const province = initialProvince(d, provs);
        const category = d.category || 'Luar Kota';
        const options = provs;
        const city = initialCity(d, province);
        const flightKey = d.transportRates?.flight?.key || '';
        const rateFields = first ? `<div class="grid">${select('Provinsi tujuan', 'costProvince', options, province)}<div id="costCityField">${cityField(province, city)}</div>${select('Jenis perjalanan', 'costCategory', ['Luar Kota', 'Diklat'], category)}</div><div id="costRateHint" class="notice info"></div>${globalRole('ADMIN_SHS') ? btn('Periksa Standar biaya (SBU)', 'rates', '', 'ghost small') : ''}` : '';
        return top(first ? 'Buat kuitansi & rincian biaya' : 'Sesuaikan biaya riil', first ? 'SPD sudah terbit. Isi biaya perjalanan untuk setiap peserta.' : 'Nomor SPD dan tarif uang harian tetap. Catat alasan perubahan.', btn('Kembali', 'backDetail', '', 'ghost')) +
            `<div class="panel" id="adjustForm"><h2>${e(d.destination)} · ${d.days} hari</h2>${rateFields}<div id="transportSummary" class="notice info"></div><details class="flight-reference" id="flightReference"><summary><span>Referensi tiket pesawat <small>(opsional)</small></span><span id="flightState" class="hint"></span></summary><div class="flight-body"><div class="grid">${searchSelect('Rute dan kelas tiket pesawat', 'flightRateKey', flightOptions(d), flightKey, 'Cari rute atau kelas tiket…')}</div><p id="flightSummary" class="hint"></p></div></details><p class="hint">Uang transport adalah saldo bersama satu kendaraan. Tambah, ubah atau hapus rincian sesuai kebutuhan. Tiket pesawat dan penginapan dicatat terpisah; uang harian otomatis dari SBU.</p>
            ${d.participants.map((p, i) => `<div class="person"><div class="section-title"><h3>${e(p.name)} · SPD ${e(p.number)}</h3></div><div class="cost-daily"><span>1. Uang harian · ${d.days} hari (otomatis dari SBU)</span><b id="daily-${i}">${first ? 'Pilih tarif' : rup(p.daily)}</b></div><p class="transport-balance">Uang transport (sisa bersama): <b id="road-${i}">—</b></p><div id="costRows-${i}">${costRows(i, initialCosts(p, first, !!flightKey), !!flightKey)}</div><p id="costWarning-${i}" class="hint"></p><p>Subtotal: <b id="costSub-${i}">${rup(p.total)}</b></p></div>`).join('')}
            ${first ? '' : field('Alasan perubahan', 'reason')}<div class="total"><span>Total biaya perjalanan</span><strong id="costTotal">${rup(d.total)}</strong></div><p id="costBudget" class="hint"></p><div id="costBudgetAction" class="actions" hidden>${has('ADMIN_OPD') ? btn('Atur pemakaian awal', 'openingBudget', `data-id="${e(d.budgetKey)}"`, 'ghost small') : ''}</div><p id="costEntryHint" class="hint" role="status"></p>${btn(first ? 'Simpan biaya & siapkan kuitansi' : 'Simpan biaya riil', 'saveAdjustment')}</div>`;
    }

    function updateCostPreview() {
        if (view !== 'adjust' || !$('#adjustForm')) return;
        const d = current, x = formData('#adjustForm'), first = d.costsRecorded === false;
        const result = first ? costSelection(d, x) : null;
        const rt = result?.rate;
        if (first) {
            $('#costRateHint').textContent = result.message;
        }
        const limits = transportPreview(d,x);
        const box = $('#transportSummary');
        box.textContent = limits.ref ? `Uang transport per kendaraan: ${rup(limits.ref.amount)} · Terpakai: ${rup(limits.used)} · ${limits.roadBad ? 'Melebihi batas: '+rup(limits.used-limits.ref.amount) : 'Sisa uang transport: '+rup(limits.ref.amount-limits.used)}` : 'Batas transportasi kendaraan belum ditemukan untuk tujuan ini. Biaya kendaraan tidak dapat disimpan tanpa tarif yang sesuai.';
        box.classList.toggle('budget-alert',limits.roadBad);
        $('#flightState').textContent = x.flightRateKey ? 'Referensi dipilih' : 'Tidak digunakan';
        $('#flightSummary').textContent = limits.flight === null ? 'Pilih rute dan kelas hanya jika menggunakan tiket pesawat.' : 'Batas tiket pesawat: ' + rup(limits.flight) + ' per orang/PP. Tidak mengurangi batas kendaraan.';
        let total = 0;
        d.participants.forEach((p, i) => {
            const daily = first ? d.days * (rt?.rate || 0) : p.daily;
            const subtotal = daily + readCosts(i,x).reduce((n,c)=>n+c.amount,0);
            const road = $(`#road-${i}`);
            road.textContent = limits.ref ? rup(limits.ref.amount - limits.used) : 'Tarif belum tersedia';
            road.classList.toggle('money-over',limits.roadBad);
            $(`#daily-${i}`).textContent = first && !rt ? 'Tarif belum tersedia' : rup(daily);
            const bad = (limits.roadBad && limits.participants[i].road>0) || limits.participants[i].flightBad;
            $(`#costSub-${i}`).textContent = rup(subtotal);
            $(`#costSub-${i}`).classList.toggle('money-over', bad);
            const warning = $(`#costWarning-${i}`);
            warning.textContent = limits.participants[i].flightBad ? 'Tiket pesawat melebihi tarif atau referensi belum dipilih.' : bad ? 'Biaya kendaraan melebihi batas SBU atau tarif belum tersedia.' : '';
            warning.classList.toggle('money-over',bad);
            total += subtotal;
        });
        $('#costTotal').textContent = first && !rt ? 'Belum lengkap' : rup(total);
        $('#costTotal').classList.toggle('money-over',limits.bad);
        const b = budgetRows().find(b => b.key === d.budgetKey);
        const before = b ? b.remaining + (first ? 0 : Number(d.total || 0)) : 0;
        const budgetMessage = !b ? 'Rekening SPD tidak ditemukan di KODE_REK. Periksa rekening sebelum menyimpan.'
            : boot.budget?.unmatched ? 'Ada SPD lama yang belum terhubung ke rekening. Hubungi admin.'
            : !b.confirmed ? 'Pemakaian awal rekening belum dikonfirmasi. Atur nominal pemakaian awal terlebih dahulu, termasuk jika nol.' : '';
        $('#costBudget').textContent = budgetMessage || `Sisa sebelum biaya ini: ${rup(before)}${first && !rt ? '' : ' · Sisa setelah biaya disimpan: ' + rup(before - total)}`;
        const budgetAction = $('#costBudgetAction');
        budgetAction.hidden = !(b && !b.confirmed && has('ADMIN_OPD'));
        budgetAction.style.display = budgetAction.hidden ? 'none' : '';
        const invalid = validateCostEntries(d, x);
        $('#costEntryHint').textContent = invalid?.message || '';
        $('#costEntryHint').classList.toggle('money-over', !!invalid);
        const overBudget = !!b?.confirmed && (!first || !!rt) && total > before;
        $('#costBudget').classList.toggle('budget-alert', overBudget || !!budgetMessage);
        $('#costTotal').classList.toggle('money-over',limits.bad || overBudget);
        const save = $('#adjustForm [data-act="saveAdjustment"]');
        if (save) save.disabled = limits.bad || overBudget || !!budgetMessage || (first && !rt);
    }

    function detail() {
        const d = current, op = has('OPERATOR', 'ADMIN_OPD');
        let action = '';
        const tr = (l, to, cls = '') => btn(l, 'transition', `data-to="${to}"`, cls);
        if (d.status === 'DRAFT' && op) action = btn('Ubah draft', 'edit', '', 'ghost') + btn('Terbitkan SPD', 'issue');
        if (d.status === 'SIAP_CETAK' && op && d.costsRecorded !== false) action = tr('Lanjut lengkapi berkas', 'SPJ');
        if (d.status === 'SPJ' && op && d.costsRecorded !== false) action = tr('Tandai selesai', 'ARSIP');
        if (['DRAFT', 'SIAP_CETAK', 'SPJ'].includes(d.status) && has('ADMIN_OPD')) action += tr('Batalkan SPD', 'BATAL', 'danger');
        return top(d.purpose, `${d.destination} · ${date(d.start)} — ${date(d.end)}`, btn('Kembali', 'list', '', 'ghost')) + `<div class="panel"><div class="section-title"><h2>Progres perjalanan</h2>${pill(d.status)}</div>${pipe(d.status)}${d.status === 'DRAFT' && !officeReady() ? preparationNotice() : ''}<p class="hint">${e(d.activity)} · ${e(d.account)} · Dibuat oleh ${e(d.createdBy || '—')}</p><div class="actions">${action}${['SIAP_CETAK', 'SPJ'].includes(d.status) && op ? btn(d.costsRecorded === false ? 'Buat kuitansi & rincian biaya' : 'Sesuaikan biaya riil', 'adjustCosts', '', d.costsRecorded === false ? '' : 'ghost') : ''}</div></div><div class="panel"><div class="section-title"><h2>Dokumen perjalanan</h2>${d.status !== 'BATAL' ? btn(d.costsRecorded === false || d.status === 'DRAFT' ? 'Cetak SPD / Simpan PDF' : 'Cetak semua / Simpan PDF', 'print', `data-kind="${d.costsRecorded === false || d.status === 'DRAFT' ? 'spd' : 'all'}"`) : ''}</div><p>${d.status === 'DRAFT' ? 'Pratinjau draft. Terbitkan nomor SPD sebelum menandatangani.' : 'Cetak dokumen, lalu lengkapi tanda tangan dan cap sesuai ketentuan.'}</p><div class="table-wrap"><table><thead><tr><th>Pegawai</th><th>Nomor SPD</th><th>Biaya</th><th>Dokumen</th></tr></thead><tbody>${d.participants.map(p => `<tr><td><b>${e(p.name)}</b><small>${e(p.nip)}</small></td><td>${e(p.number || 'Belum terbit')}</td><td>${d.costsRecorded === false ? 'Belum diisi' : rup(p.total)}</td><td><div class="actions">${(d.status === 'BATAL' ? [] : d.costsRecorded === false || d.status === 'DRAFT' ? [['SPD', 'spd']] : [['SPD', 'spd'], ['Kuitansi', 'receipt'], ['Rincian', 'detail']]).map(([l, k]) => btn(l, 'print', `data-kind="${k}" data-emp="${e(p.employeeId)}"`, 'ghost small')).join('')}</div></td></tr>`).join('')}</tbody></table></div><div class="total"><span>Total biaya perjalanan</span><strong>${d.costsRecorded === false ? 'Belum dicatat' : rup(d.total)}</strong></div>${d.paymentNote ? `<p>Catatan pembayaran: ${e(d.paymentNote)}</p>` : ''}</div><div class="panel"><h2>Surat perintah & lampiran</h2><p class="hint">Boleh diunggah menyusul. Tidak menghalangi pembuatan SPD.</p><div class="files">${(d.files || []).map(f => `<div class="file"><span>${e(f.name)}</span>${btn('Unduh', 'download', `data-id="${e(f.id)}"`, 'ghost small')}</div>`).join('') || '<p>Belum ada berkas.</p>'}</div>${['DRAFT', 'SIAP_CETAK', 'SPJ', 'ARSIP'].includes(d.status) && op ? `<div class="actions" style="margin-top:15px"><input type="file" id="upload" accept="application/pdf" style="max-width:400px">${btn('Unggah PDF', 'upload')}</div><p class="hint">Surat perintah, SPD bertanda tangan, atau bukti pendukung. PDF maksimal 4 MB per file.</p>` : ''}</div><div class="panel"><h2>Riwayat proses</h2><div class="history">${(d.history || []).slice().reverse().map(h => `<div><b>${e(status[h.action] || h.action)}</b><small>${e(displayActor(h.actor))} · ${e(historyDate(h.at))}</small>${h.note ? `<p>${e(h.note)}</p>` : ''}</div>`).join('') || '<p>Belum ada riwayat.</p>'}</div></div>`;
    }

    // Master OPD, pegawai dan SBU
    const officeFields = [['Nama resmi OPD', 'name'], ['Unit / bagian', 'unit'], ['Alamat / kontak kop surat', 'address'], ['Nama PA / KPA', 'kpaName'], ['NIP PA / KPA', 'kpaNip'], ['Pangkat PA / KPA', 'kpaRank'], ['Jabatan penandatangan', 'kpaTitle'], ['Nama PPTK', 'pptkName'], ['NIP PPTK', 'pptkNip'], ['Nama bendahara', 'bendName'], ['NIP bendahara', 'bendNip'], ['Jabatan bendahara', 'bendTitle']];

    function pptkFields(o, subs) {
        const choices = boot.masters.employees.map(p => ({ v: p.id, l: p.name + ' · ' + p.nip }));
        return `<div class="wide master-group"><h3>PPTK per subkegiatan</h3><p class="hint">Pilih pegawai atau isi manual. PPTK otomatis mengikuti rekening yang dipilih saat membuat SPD.</p>${o.pptkName ? `<p class="hint">PPTK lama: ${e(o.pptkName)}. Tetapkan pada subkegiatan yang sesuai.</p>` : ''}</div>` + subs.map(([sub, label], i) => {
            const person = o.pptkBySub?.[sub] || {};
            return `<div class="wide master-group" data-pptk-sub="${e(sub)}"><h4>${e(label)}</h4><p class="hint">${e(sub)}</p><div class="grid">${searchSelect('Pilih pegawai (opsional)', 'pptkPick-' + i, choices, '', 'Cari nama atau NIP…')}${field('Nama PPTK', 'pptkName-' + i, person.name || '')}${field('NIP PPTK', 'pptkNip-' + i, person.nip || '')}</div></div>`;
        }).join('');
    }

    function employeePage() {
        const rows = boot.masters.employees.filter(p => [p.name, p.nip, p.position].join(' ').toLowerCase().includes(employeeQuery.toLowerCase()));
        return paged('employees', rows, items => `<div class="table-wrap" style="margin-top:15px"><table id="employeeTable"><thead><tr><th>Nama</th><th>NIP</th><th>Jabatan</th><th></th></tr></thead><tbody>${items.map(p => `<tr><td>${e(p.name)}</td><td>${e(p.nip)}</td><td>${e(p.position)}</td><td>${btn('Ubah', 'editEmp', `data-id="${e(p.id)}"`, 'ghost small')}</td></tr>`).join('')}</tbody></table></div>${items.length ? '' : '<div class="empty">Pegawai tidak ditemukan.</div>'}`);
    }

    function master() {
        const o = boot.masters.office || {};
        const subs = [...new Map(budgetRows().map(b => [b.sub, b.activity])).entries()];
        const heading = top('Pegawai & pejabat', 'Isi identitas satu kali. Data dipakai kembali saat membuat dokumen. Tidak terkait akun pengguna.');
        const group = (prefix, title) => `<div class="wide master-group"><h3>${title}</h3></div>${officeFields.filter(([l,k]) => k.startsWith(prefix)).map(([l,k]) => field(l,k,o[k] || '')).join('')}`;
        return heading + `<div class="panel"><h2>Identitas Bagian PBJ dan penandatangan</h2><div class="grid" id="officeForm">${field('Nama resmi OPD', 'name', o.name || 'SEKRETARIAT DAERAH')}${field('Unit / bagian', 'unit', unitName, 'text', 'readonly')}${field('Alamat / kontak kop surat', 'address', o.address || kopAddress)}${group('kpa','PA / KPA')}${pptkFields(o, subs)}${group('bend','Bendahara (identitas penandatangan saja)')}</div><div class="actions" style="margin-top:15px">${btn('Simpan identitas & pejabat', 'saveOffice')}</div></div>${opd ? `<div class="panel"><div class="section-title"><h2>Master pegawai (${boot.masters.employees.length})</h2>${btn('Ambil pegawai dari sheet', 'syncEmployees')}</div><p class="hint">Ambil pegawai Bagian PBJ dari sheet Pegawai. Data manual dan pegawai yang sudah tersimpan tidak ditimpa.</p><div class="grid" id="empForm">${field('Nama lengkap', 'name').replaceAll('f-name', 'f-emp-name')}${field('NIP', 'nip')}${field('Pangkat / golongan', 'rank')}${field('Jabatan', 'position')}<input name="id" type="hidden"></div><div class="actions" style="margin-top:15px">${btn('Simpan pegawai', 'saveEmp')}${btn('Kosongkan', 'clearEmp', '', 'ghost')}</div><input type="search" id="employeeSearch" placeholder="Cari nama, NIP atau jabatan pegawai…" value="${e(employeeQuery)}" style="margin-top:15px"><div id="employeeRows">${employeePage()}</div></div>` : ''}`;
    }

    function rates() {
        const versions = rateVersions.map(r => ({
            v: r.validFrom,
            l: `${r.name} — ${r.validFrom} (${r.active === r.count ? 'Aktif' : r.active ? 'Sebagian aktif' : 'Belum aktif'})`
        }));
        const selected = rateVersions.find(r => r.validFrom === rateVersion);
        const importForm = rateImportForm || { year: rateYear, validFrom: rateYear + '-01-01', source: '' };
        const shown = filteredRates();
        const message = !rateCatalogLoaded ? 'Memuat daftar versi tarif…' : versions.length ? 'Pilih versi tarif untuk melihat daftar item dan pengaturannya.' : 'Belum ada tarif tersimpan. Isi dasar hukum sesuai SBU resmi, lalu klik Impor lampiran SBU.';
        return top('Standar biaya perjalanan dinas', 'Sumber tarif untuk perhitungan. Tarif aktif tidak ditimpa.') + `
            <div class="panel">
                <h2>Impor SBU Kota Bogor</h2>
                <p>2.129 item dari lampiran SBU disiapkan sebagai data awal. Tentukan tahun dan tanggal berlaku serta dasar hukum yang benar sebelum diaktifkan.</p>
                <div class="grid" id="rateForm">
                    ${field('Tahun anggaran', 'year', importForm.year, 'number')}
                    ${field('Mulai berlaku', 'validFrom', importForm.validFrom, 'date')}
                    ${field('Nomor / judul dasar hukum', 'source', importForm.source, 'text', 'placeholder="Isi sesuai dokumen resmi"')}
                </div>
                <div class="actions" style="margin-top:15px">${btn('Impor lampiran SBU', 'importRates')}${btn('Muat daftar tarif', 'loadRates', '', 'ghost')}${btn('+ Tambah item SBU', 'addRate', '', 'ghost')}</div>
                <div class="notice info" style="margin-top:12px">${message}</div>
                ${selected ? `<div id="rateVersionForm" class="grid">${select('Versi tarif tersimpan', 'version', versions, rateVersion)}</div>
                    <p class="hint">${e(selected.source)} · ${selected.count.toLocaleString('id-ID')} item · Tahun ${e(rateYear)}</p>
                    <div class="actions" style="margin-top:10px">
                        ${selected.active < selected.count ? btn('Aktifkan tarif terpilih', 'activateRates') : '<span class="hint">Tarif sudah aktif</span>'}
                        ${btn('Ubah nama versi', 'renameRateVersion', '', 'ghost')}
                        ${btn('Hapus versi tarif', 'deleteRateVersion', '', 'ghost danger')}
                    </div>
                    <div class="grid" style="margin-top:12px">${field('Tanggal mulai berlaku yang benar', 'correctRateDate', selected.validFrom, 'date')}<div class="actions" style="align-self:end">${btn('Koreksi tanggal berlaku', 'changeRateDate', '', 'ghost')}</div></div>
                    <p class="hint">Nama versi dapat diubah tanpa mengganti dasar hukum. Tanggal berlaku hanya boleh dikoreksi sesuai dokumen resmi apabila versi belum dipakai.</p>${selected.validFrom > today() ? `<div class="notice">Tarif baru berlaku ${date(selected.validFrom)}, bukan berlaku sampai tanggal itu.</div>` : ''}` : ''}
            </div>
            <div class="panel">
                <div class="section-title"><h2>Daftar tarif</h2><span class="hint" id="rateCount">${shown.length} dari ${rateRows.length} item</span></div>
                <input id="rateQuery" placeholder="Cari provinsi, nama atau spesifikasi…" value="${e(rateQuery)}">
                <div id="rateList">${ratePage()}</div>
            </div>`;
    }

    // Muat satu versi saja; pencarian item tetap dilakukan di browser.
    async function loadRateCatalog(y = rateYear, from = rateVersion) {
        const result = await api('rateCatalog', { year: y, validFrom: from });
        rateYear = String(result.year);
        rateVersions = result.versions;
        rateVersion = result.validFrom;
        rateRows = result.rows;
        rateCatalogLoaded = true;
    }

    function addRateForm() {
        return top('Tambah item SBU', 'Masukkan tarif sesuai dasar hukum resmi.', btn('Kembali', 'backRates', '', 'ghost')) + `<div class="panel"><div class="grid" id="newRateForm">${field('Tahun anggaran', 'year', year, 'number')}${field('Mulai berlaku', 'validFrom', year + '-01-01', 'date')}${field('Dasar hukum', 'source')}${field('ID item SBU (gunakan ID yang sama untuk versi baru)', 'id')}${field('Nama item', 'name')}${field('Spesifikasi', 'spec')}${field('Satuan', 'unit')}${field('Tarif (Rp)', 'rate', '', 'number', 'min="0"')}${field('Kelompok', 'group')}${field('Kode barang / jasa', 'code')}${field('Kode rekening', 'account')}</div><p>Uang harian luar daerah: nama item harus mengikuti pola pada lampiran SBU, misalnya Uang Harian Perjalanan Dinas Luar Daerah DKI Jakarta, spesifikasi Luar Kota atau Diklat.</p>${btn('Simpan sebagai tarif belum aktif', 'saveRate')}</div>`;
    }

    function filteredRates() {
        return rateRows.filter(r => (r.name + ' ' + r.spec + ' ' + r.id).toLowerCase().includes(rateQuery.toLowerCase()));
    }

    function ratePage() {
        return paged('rates', filteredRates(), ratesTable);
    }

    function ratesTable(rows) {
        return `<div class="table-wrap"><table><thead><tr><th>Item / spesifikasi</th><th>Satuan</th><th>Tarif</th><th>Versi</th><th></th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${e(r.name)}</b><small>${e(r.spec)} · ${e(r.id)}</small></td><td>${e(r.unit)}</td><td>${rup(r.rate)}</td><td>${e(r.validFrom)}<small>${r.active ? 'Aktif' : 'Belum aktif'}</small></td><td>${r.active ? '' : btn('Ubah tarif', 'editRate', `data-id="${e(r.key)}"`, 'ghost small')}</td></tr>`).join('')}</tbody></table></div>${rows.length ? '' : '<div class="empty">Tarif tidak ditemukan.</div>'}`;
    }

    // Hak akses dan register
    function access() {
        const names = new Map((directory?.users || []).map(x => [x.id, x]));
        const accounts = (directory?.users || []).filter(x => x.role !== 'BENDAHARA').map(x => ({ v: x.id, l: `${x.name} · ${x.username} · ${x.opd || 'Tanpa OPD'} · ${roleLabels[x.role] || x.role}` }));
        const choices = [{ v: 'PBJ', l: unitName }];
        return top('Hak akses SPPD', 'Berikan akses khusus kepada akun internal PBJ. Ini tidak mengubah role ORBITA.', btn('Perbarui daftar ORBITA', 'reloadDirectory', '', 'ghost')) +
            `<div class="panel"><h2>Tambah atau ubah akses</h2>${directoryError ? `<p class="notice">${e(directoryError)}</p>` : ''}<div class="grid" id="grantForm">
            ${searchSelect('Akun ORBITA', 'userId', accounts, '', 'Cari nama atau username…')}${searchSelect('OPD', 'opd', choices, opd, 'Cari OPD…')}
            <div class="wide"><label>Pilih kewenangan</label><div class="actions">${roles.map(r => `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" style="width:auto" name="roles" value="${r}">${roleLabels[r]}</label>`).join('')}</div></div>
            ${select('Status akses', 'active', [{v:'true',l:'Aktif'},{v:'false',l:'Nonaktif'}], 'true')}</div>${btn('Simpan hak akses', 'grant')}</div>
            <div class="panel"><h2>Daftar akses</h2><input type="search" id="accessSearch" placeholder="Cari nama, OPD atau role…"><div class="table-wrap"><table id="accessTable"><thead><tr><th>Akun</th><th>OPD</th><th>Hak akses</th><th>Status</th><th></th></tr></thead><tbody>${accessRows.filter(r => ['PBJ','BAGIAN PENGADAAN BARANG DAN JASA','*'].includes(String(r.opd).toUpperCase())).map(r => `<tr><td><b>${e(names.get(String(r.user_id))?.name || r.user_id)}</b><small>${e(names.get(String(r.user_id))?.username || '')}</small></td><td>${e(r.opd)}</td><td>${e(String(r.roles).split(',').map(x => roleLabels[x] || x).join(', '))}</td><td>${r.active === true || String(r.active).toLowerCase() === 'true' ? 'Aktif' : 'Nonaktif'}</td><td>${btn('Ubah', 'editGrant', `data-user="${e(r.user_id)}" data-opd="${e(r.opd)}"`, 'ghost small')}</td></tr>`).join('')}</tbody></table></div></div>`;
    }

    function register() {
        return top('Register SPD', 'Nomor sesuai Sprint dan riwayat nomor lama tercatat di sini.', btn('Unduh CSV', 'exportRegister')) + `<div class="panel"><div class="table-wrap"><table><thead><tr><th>Nomor SPD</th><th>Tahun</th><th>Cara penomoran</th><th>Dicatat</th></tr></thead><tbody>${registerRows.map(r => `<tr><td>${e(r.number)}</td><td>${e(r.year)}</td><td>${r.mode === 'auto' ? 'Otomatis' : 'Manual'}</td><td>${e(registerDate(r.created))}</td></tr>`).join('')}</tbody></table></div></div>`;
    }

    // Pembaruan tampilan
    function render() {
        nav();
        main.innerHTML = view === 'home' ? home() : ['list', 'check'].includes(view) ? list() : view === 'new' ? form() : view === 'detail' ? detail() : view === 'adjust' ? adjustment() : view === 'master' ? master() : view === 'rates' ? rates() : view === 'addRate' ? addRateForm() : view === 'access' ? access() : view === 'budget' ? budgetPage() : view === 'register' ? register() : home();
        if (view === 'new' && $('#people')) people();
        if (view === 'adjust') {
            const flight = $('#f-flightRateKey');
            flight.dataset.previous = flight.value;
            updateCostPreview();
        }
        document.body.classList.remove('menu');
    }

    function formData(id) {
        const o = {};
        $(id).querySelectorAll('input,select,textarea').forEach(el => {
            if (el.type !== 'checkbox')
                o[el.name] = el.dataset.money ? moneyValue(el.value) : el.value;
        });
        return o;
    }

    // Pembacaan dan sinkronisasi data
    function rememberDetail(d) {
        detailCache.delete(d.id);
        detailCache.set(d.id, d);
        if (detailCache.size > DETAIL_CACHE_LIMIT) detailCache.delete(detailCache.keys().next().value);
    }

    function pruneDetails() {
        for (const [id, d] of detailCache) {
            const row = boot.trips.find(x => x.id === id);
            if (!row || row.updated !== d.updated || row.status !== d.status) detailCache.delete(id);
        }
    }

    async function loadDetail(id, force = false) {
        if (!token() || token() !== initialToken) {
            detailCache.clear();
            throw Error('Sesi berganti. Buka kembali dari ORBITA.');
        }
        const cached = detailCache.get(id);
        const summaryRow = boot.trips.find(x => x.id === id);
        const d = !force && cached && summaryRow?.updated === cached.updated && summaryRow.status === cached.status
            ? cached : await api('detail', { id });
        rememberDetail(d);
        current = d;
        const summary = {
            id: d.id,
            status: d.status,
            updated: d.updated,
            purpose: d.purpose,
            destination: d.destination,
            start: d.start,
            end: d.end,
            total: d.total,
            costsRecorded: d.costsRecorded !== false,
            people: d.participants.length,
            year: d.year, budgetKey: d.budgetKey, createdBy: d.createdBy
        };
        boot.trips = [summary, ...boot.trips.filter(r => r.id !== id)];
        view = 'detail';
        render();
    }

    async function refreshList() {
        if (!opd)
            return;
        const at = epoch, office = opd;
        const response = await api('pulse', { revision: '', budgetVersion: '' });
        const t = response.trips || boot.trips;
        if (at === epoch && office === opd && response.budget) { boot.budget = response.budget; boot.budgetVersion = response.budgetVersion; boot.revision = response.revision; }
        if (at !== epoch || office !== opd)
            return;
        const changed = JSON.stringify(t) !== JSON.stringify(boot.trips);
        boot.trips = t;
        pruneDetails();
        if ((changed || response.budget) && ['home', 'list', 'budget'].includes(view))
            render();
        synced();
    }

    async function refreshBoot() {
        boot = await api('boot');
        pruneDetails();
        render();
        synced();
    }

    function notify() {
        try {
            channel?.postMessage({ opd });
        }
        catch (_) { }
        refreshList().catch(() => { });
    }

    // Perpindahan halaman
    async function go(v) {
        if (view === 'new' && formDirty && !await confirmAction('Ada perubahan draft yang belum disimpan. Tinggalkan halaman?'))
            return;
        formDirty = false;
        if (v === 'new') {
            draft = newDraft();
            view = 'new';
            render();
            return;
        }
        view = v;
        if (listStatus || listQuery) pages.list.page = 1;
        listStatus = '';
        listQuery = '';
        if (v === 'access' && globalRole('SUPERADMIN') && !directory) {
            nav();
            main.innerHTML = '<div class="panel"><p>Memuat daftar OPD dan akun ORBITA…</p><div class="loading-line"><i></i></div></div>';
        } else render();
        if (v === 'register') {
            try {
                registerRows = await api('register');
                if (view === v)
                    render();
            }
            catch (err) {
                toast(err.message, true);
            }
        }
        if (v === 'access' && globalRole('SUPERADMIN')) {
            if (!directory) {
                sync('Memuat daftar ORBITA…', true);
                await loadDirectory();
                if (view === v) render();
                if (directory) synced(); else sync('Daftar ORBITA belum dimuat', true);
            }
        }
        if (v === 'rates') {
            try {
                await loadRateCatalog();
                if (view === v)
                    render();
            }
            catch (err) {
                toast(err.message, true);
            }
        }
    }

    // Event formulir
    main.addEventListener('input', ev => {
        const el = ev.target;
        if (el.dataset.money) formatMoneyInput(el);
        if (el.dataset.searchSelect) {
            const target = document.getElementById(el.dataset.searchSelect);
            const q = el.value.trim().toLocaleLowerCase('id');
            if (target) for (const option of target.options) option.hidden = !!option.value && !option.selected && !option.textContent.toLocaleLowerCase('id').includes(q);
            return;
        }
        if (view === 'adjust') { updateCostPreview(); return; }
        if (el.id === 'employeeSearch') {
            employeeQuery = el.value;
            pages.employees.page = 1;
            updatePage('employees');
            return;
        }
        if (el.id === 'accessSearch') {
            for (const row of $('#accessTable')?.querySelectorAll('tbody tr') || []) row.hidden = !row.textContent.toLowerCase().includes(el.value.toLowerCase());
            return;
        }
        if (el.id === 'listQuery' || el.id === 'rateQuery') {
            const key = el.id === 'listQuery' ? 'list' : 'rates';
            if (key === 'list') listQuery = el.value; else rateQuery = el.value;
            pages[key].page = 1;
            updatePage(key);
            return;
        }
        if (view !== 'new' || !el.name)
            return;
        const k = el.name, v = el.value;
        const m = k.match(/^(employee|number|advance|cost|note)-(\d+)(?:-(\d+))?$/);
        if (m) {
            const p = draft.participants[+m[2]];
            if (!p) return;
            formDirty = true;
            if (m[1] === 'employee') {
                p.employeeId = v;
            }
            else if (m[1] === 'cost')
                p.costs[+m[3]].amount = v;
            else if (m[1] === 'note')
                p.costs[+m[3]].note = v;
            else
                p[m[1]] = v;
            totals();
        }
        else {
            if (draft[k] !== v) formDirty = true;
            draft[k] = k === 'mode' ? 'manual' : v;
            if (['province', 'category', 'start', 'mode'].includes(k)) {
                if (k === 'start' && v.slice(0, 4) !== year) {
                    year = v.slice(0, 4);
                    draft.budgetKey = '';
                    api('boot').then(b => {
                        if (view === 'new' && draft.start.slice(0, 4) === year) {
                            boot = b;
                            render();
                        }
                    }).catch(err => toast(err.message, true));
                }
                people();
            }
            else
                totals();
        }
    });
    main.addEventListener('change', ev => {
        const el = ev.target;
        if (view === 'new' && el.id === 'draftLetter') formDirty = !!el.files.length || formDirty;
        if (el.dataset.pageSize) {
            const key = el.dataset.pageSize, p = pages[key], size = Number(el.value);
            if (p && p.sizes.includes(size)) { p.size = size; p.page = 1; updatePage(key); }
            return;
        }
        if (view === 'adjust' && ['costProvince', 'costCity', 'costCategory', 'flightRateKey'].includes(el.name)) {
            if (el.name === 'flightRateKey') { changeFlightReference(el); return; }
            if (el.name === 'costProvince') $('#costCityField').innerHTML = cityField(el.value, initialCity(current, el.value));
            updateCostPreview();
            return;
        }
        if (view === 'rates' && el.id === 'f-version') {
            if (pending) { el.value = rateVersion; return; }
            rateImportForm = formData('#rateForm');
            const previous = rateVersion;
            const chosen = el.value;
            work(null, 'Memuat versi tarif…', async () => {
                try {
                    await loadRateCatalog(rateYear, chosen);
                    rateQuery = '';
                    pages.rates.page = 1;
                    render();
                } catch (err) {
                    el.value = previous;
                    throw err;
                }
            });
            return;
        }
        if (view === 'master' && /^pptkPick-/.test(el.name)) {
            const person = boot.masters.employees.find(x => x.id === el.value);
            const group = el.closest('[data-pptk-sub]');
            if (person && group) {
                group.querySelector('[name^=pptkName-]').value = person.name;
                group.querySelector('[name^=pptkNip-]').value = person.nip;
            }
        }
        if (view === 'master' && /^(kpa|pptk|bend)Employee$/.test(el.name)) {
            const prefix = el.name.replace('Employee','');
            const person = boot.masters.employees.find(x => x.id === el.value);
            if (person) for (const [key, value] of Object.entries({Name:person.name,Nip:person.nip,Rank:person.rank,Title:person.position})) {
                const field = $('#f-' + prefix + key);
                if (field) field.value = value || '';
            }
        }
        if (view === 'master' && el.name === 'bendUserId' && el.value) {
            const account = directory?.users.find(x => x.id === el.value);
            if (account) $('#f-bendName').value = account.name;
        }
        if (view === 'access' && el.name === 'userId') {
            const account = directory?.users.find(x => x.id === el.value);
            if (account) {
                $('#f-opd').value = 'PBJ';
                $('#grantForm').querySelectorAll('input[name="roles"]').forEach(x => x.checked = x.value === 'OPERATOR');
            }
        }
        if (ev.target.id === 'budgetYear') {
            year = ev.target.value;
            work(null, 'Memuat tahun anggaran…', refreshBoot);
            return;
        }
        if (ev.target.id === 'listStatus') {
            listStatus = ev.target.value;
            pages.list.page = 1;
            updatePage('list');
        }
    });
    $('#nav').addEventListener('click', ev => {
        const b = ev.target.closest('[data-nav]');
        if (b && !pending)
            go(b.dataset.nav);
    });
    $('#hamb').onclick = () => {
        if (matchMedia('(max-width: 900px)').matches) document.body.classList.toggle('menu');
        else {
            const hidden = document.body.classList.toggle('sidebar-hidden');
            try { localStorage.setItem('orbita_sppd_sidebar', hidden ? '1' : '0'); } catch (_) {}
            $('#hamb').setAttribute('aria-expanded', String(!hidden));
        }
    };
    try { if (localStorage.getItem('orbita_sppd_sidebar') === '1') document.body.classList.add('sidebar-hidden'); } catch (_) {}
    $('#office').onchange = async ev => {
        if (formDirty && !await confirmAction('Tinggalkan draft yang belum disimpan?')) {
            ev.target.value = opd;
            return;
        }
        formDirty = false;
        switchOffice(ev.target.value);
    };

    // Tindakan pengguna
    main.addEventListener('click', ev => {
        const b = ev.target.closest('[data-act]');
        if (!b || pending)
            return;
        const a = b.dataset.act, id = b.dataset.id;
        if (view === 'adjust' && ['addCost','removeCost'].includes(a)) {
            changeCostRows(Number(b.dataset.i), a === 'removeCost' ? Number(b.dataset.j) : undefined, b.dataset.kind);
            return;
        }
        if (a === 'page') {
            const key = b.dataset.table;
            if (pages[key]) { pages[key].page += Number(b.dataset.step); updatePage(key); }
            return;
        }
        if (a === 'connectSession') {
            connectSession(b);
            return;
        }
        if (a === 'copyAddress') {
            const address = new URL(location.pathname, location.origin).href;
            navigator.clipboard.writeText(address).then(() => toast('Alamat disalin. Tempel di tab ORBITA yang sudah login.')).catch(() => ask('Salin alamat SPPD:', address));
            return;
        }
        if (a === 'retry') {
            if (!openingSession) init();
            return;
        }
        if (['new', 'list', 'budget', 'master', 'rates'].includes(a)) {
            go(a);
            return;
        }
        if (a === 'refreshBudget') { work(b, 'Memperbarui…', refreshBoot); return; }
        if (a === 'refresh') {
            work(b, 'Memperbarui…', refreshList);
            return;
        }
        if (a === 'addPerson') {
            if (!boot.masters.employees.length) return toast('Tambahkan pegawai di menu Pegawai & pejabat terlebih dahulu.', true);
            if (draft.participants.length >= 30)
                return toast('Maksimal 30 peserta per pengajuan.', true);
            draft.participants.push({ employeeId: '', number: '', costs: costLabels.map(label => ({ label, amount: 0, note: '' })), advance: 0 });
            formDirty = true;
            people();
            return;
        }
        if (a === 'removePerson') {
            draft.participants.splice(+b.dataset.i, 1);
            formDirty = true;
            people();
            return;
        }
        if (a === 'adjustCosts') {
            if (String(current.year) !== year) {
                work(b, 'Memuat tarif tahun perjalanan…', async () => {
                    const nextYear = String(current.year);
                    boot = await api('boot', { year: nextYear });
                    year = nextYear;
                    view = 'adjust';
                    render();
                });
            } else { view = 'adjust'; render(); }
            return;
        }
        if (a === 'backDetail') {
            view = 'detail';
            render();
            return;
        }
        if (a === 'edit') {
            draft = makeDraft(current);
            formDirty = false;
            view = 'new';
            render();
            return;
        }
        if (a === 'exportRegister') {
            const quote = v => {
                let t = String(v ?? '');
                if (/^[=+@-]/.test(t))
                    t = "'" + t;
                return '"' + t.replace(/"/g, '""') + '"';
            };
            const csv = ['Nomor SPD,Tahun,Cara,Dicatat', ...registerRows.map(r => [r.number, r.year, r.mode === 'auto' ? 'Otomatis' : 'Manual', registerDate(r.created)].map(quote).join(','))].join('\n');
            const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'Register-SPD-' + year + '.csv';
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            return;
        }
        if (a === 'print') {
            window.printSPPD(current, b.dataset.kind, b.dataset.emp);
            return;
        }
        if (a === 'addRate') {
            view = 'addRate';
            render();
            return;
        }
        if (a === 'backRates') {
            go('rates');
            return;
        }
        if (a === 'editEmp') {
            const p = boot.masters.employees.find(x => x.id === id);
            $('#empForm').querySelectorAll('input').forEach(el => el.value = p[el.name] || '');
            return;
        }
        if (a === 'clearEmp') {
            $('#empForm').querySelectorAll('input').forEach(el => el.value = '');
            return;
        }
        work(b, 'Memproses…', async () => {
            if (a === 'openingBudget') {
                const item = budgetRows().find(x => x.key === id);
                if (!item) return;
                const amount = await ask('Pemakaian sebelum aplikasi (rupiah, isi 0 bila belum ada):', String(item.opening), true);
                if (amount === null) return;
                if (!/^\d+$/.test(amount.trim())) throw Error('Isi nominal rupiah yang valid.');
                const note = await ask('Keterangan / tanggal posisi pemakaian:', item.openingNote || '');
                if (!note?.trim() || !await confirmAction('Simpan pemakaian awal? Jangan hitung ulang SPD yang sudah tercatat di aplikasi.')) return;
                await api('openingBudget', { key: id, amount: Number(amount), note, confirm: true });
                if (view === 'adjust') {
                    // Jangan render ulang formulir biaya yang sedang diisi.
                    boot = await api('boot');
                    pruneDetails();
                    updateCostPreview();
                } else await refreshBoot();
                notify();
                toast('Pemakaian awal disimpan.');
                return;
            }
            if (a === 'detail') {
                await loadDetail(id);
                return;
            }
            if (a === 'saveAdjustment') {
                const x = formData('#adjustForm');
                const first = current.costsRecorded === false;
                if (first) {
                    const result = costSelection(current, x);
                    if (!result.rate) throw Error(result.message);
                }
                if (transportPreview(current,x).bad) throw Error('Periksa batas transportasi atau referensi tiket pesawat.');
                const invalid = validateCostEntries(current, x);
                if (invalid) {
                    document.getElementById('f-' + invalid.fieldName)?.focus();
                    throw Error(invalid.message);
                }
                await api(first ? 'recordCosts' : 'reviseCosts', {
                    flightRateKey: x.flightRateKey,
                    province: x.costProvince,
                    costCity: x.costCity,
                    category: x.costCategory,
                    id: current.id,
                    expectedUpdated: current.updated,
                    note: x.reason,
                    participants: current.participants.map((p, i) => ({
                        employeeId: p.employeeId,
                        costs: costsForSave(i, x)
                    }))
                });
                await loadDetail(current.id, true);
                notify();
                toast(first ? 'Biaya tersimpan. Kuitansi dan rincian siap dicetak.' : 'Biaya riil disimpan. Cetak ulang rincian dan kuitansi yang sesuai.');
                return;
            }
            if (a === 'saveDraft') {
                if (!draft.participants.length || draft.participants.some(p => !p.employeeId)) throw Error('Pilih peserta perjalanan terlebih dahulu.');
                if (!draft.spdOnly) {
                    const rt = ratesFor(draft)[0];
                    if (!rt) throw Error('Tarif pada draft lama tidak tersedia.');
                    draft.participants.forEach(p => { p.rateKey = rt.key; });
                }
                const file = $('#draftLetter')?.files[0];
                if (file && (file.size > 4 * 1024 * 1024 || file.type !== 'application/pdf')) throw Error('Surat perintah harus PDF maksimal 4 MB.');
                const d = await api('save', { id: draft.id, requestId: draft.requestId, expectedUpdated: draft.updated, data: draft });
                formDirty = false;
                let uploadError = '';
                if (file) {
                    try {
                        const base64 = await new Promise((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = () => resolve(reader.result.split(',')[1]);
                            reader.onerror = reject;
                            reader.readAsDataURL(file);
                        });
                        await api('upload', { id: d.id, name: file.name, mime: 'application/pdf', base64 });
                    } catch (err) { uploadError = 'Draft tersimpan. Surat perintah belum terunggah; coba dari detail.'; }
                }
                await loadDetail(d.id, true);
                notify();
                toast(uploadError || 'Draft tersimpan.', !!uploadError);
                return;
            }
            if (a === 'issue') {
                if (!await confirmAction('Terbitkan nomor SPD? Nomor resmi akan tercatat dan draft dikunci.'))
                    return;
                await api('issue', { id: current.id });
                await loadDetail(current.id, true);
                notify();
                toast('Nomor SPD tercatat. Dokumen siap dicetak.');
                return;
            }
            if (a === 'transition') {
                const to = b.dataset.to;
                let note = '', confirmValue = false;
                if (to === 'BATAL') {
                    note = (await ask('Alasan pembatalan SPD:')) || '';
                    if (!note.trim())
                        return;
                }
                if (to === 'ARSIP') {
                    confirmValue = await confirmAction('Tandai dokumen selesai? Ini bukan pencatatan pembayaran.');
                    if (!confirmValue)
                        return;
                }
                else if (to !== 'BATAL' && !await confirmAction('Lanjut ke tahap ' + status[to] + '?'))
                    return;
                await api('transition', { id: current.id, to, note, confirm: confirmValue, expectedStatus: current.status });
                await loadDetail(current.id, true);
                notify();
                toast('Status diperbarui.');
                return;
            }
            if (a === 'upload') {
                const f = $('#upload').files[0];
                if (!f || f.size > 4 * 1024 * 1024)
                    throw Error('Pilih PDF maksimal 4 MB.');
                const base64 = await new Promise((ok, no) => {
                    const r = new FileReader();
                    r.onload = () => ok(r.result.split(',')[1]);
                    r.onerror = no;
                    r.readAsDataURL(f);
                });
                await api('upload', { id: current.id, name: f.name, mime: 'application/pdf', base64 });
                await loadDetail(current.id, true);
                notify();
                toast('Berkas tersimpan.');
                return;
            }
            if (a === 'download') {
                const f = await api('download', { id: current.id, fileId: id }), arr = Uint8Array.from(atob(f.base64), c => c.charCodeAt(0)), u = URL.createObjectURL(new Blob([arr], { type: f.mime })), link = document.createElement('a');
                link.href = u;
                link.download = f.name;
                link.click();
                setTimeout(() => URL.revokeObjectURL(u), 1000);
                return;
            }
            if (a === 'reloadDirectory') {
                await loadDirectory(true);
                render();
                if (directoryError) throw Error(directoryError);
                toast('Daftar ORBITA diperbarui.');
                return;
            }
            if (a === 'openMasterOpd') {
                const target = $('#f-masterOpd').value;
                if (!target || !officeChoices().includes(target)) throw Error('Pilih OPD dari daftar.');
                if (!offices.includes(target)) offices.push(target);
                await switchOffice(target, 'master');
                return;
            }
            if (a === 'editGrant') {
                const row = accessRows.find(r => String(r.user_id) === b.dataset.user && r.opd === b.dataset.opd);
                if (!row) return;
                if (![...$('#f-userId').options].some(x => x.value === String(row.user_id))) $('#f-userId').add(new Option(String(row.user_id) + ' (akun tersimpan)', String(row.user_id)));
                if (![...$('#f-opd').options].some(x => x.value === row.opd)) $('#f-opd').add(new Option(row.opd, row.opd));
                $('#f-userId').value = String(row.user_id);
                $('#f-opd').value = row.opd;
                $('#f-active').value = row.active === true || String(row.active).toLowerCase() === 'true' ? 'true' : 'false';
                $('#grantForm').querySelectorAll('input[name="roles"]').forEach(x => x.checked = String(row.roles).split(',').includes(x.value));
                $('#grantForm').scrollIntoView({block:'center',behavior:'smooth'});
                return;
            }
            if (a === 'saveOffice') {
                const d = formData('#officeForm'), target = opd;
                d.pptkBySub = {};
                $('#officeForm').querySelectorAll('[data-pptk-sub]').forEach(el => {
                    d.pptkBySub[el.dataset.pptkSub] = { name: el.querySelector('[name^=pptkName-]').value, nip: el.querySelector('[name^=pptkNip-]').value };
                });
                if (!target)
                    throw Error('Isi identitas OPD.');
                await api('office', { opd: target, data: d });
                if (!offices.includes(target))
                    offices.push(target);
                opd = target;
                await refreshBoot();
                toast('Identitas Bagian PBJ dan pejabat tersimpan.');
                return;
            }
            if (a === 'syncEmployees') {
                if (!await confirmAction('Ambil pegawai Bagian PBJ dari sheet? Simpan dulu perubahan identitas atau pejabat yang belum tersimpan.')) return;
                const result = await api('syncEmployees');
                await refreshBoot();
                toast(`${result.added} pegawai ditambahkan; ${result.existing} sudah terdaftar; ${result.skipped} data perlu diperiksa.`);
                return;
            }
            if (a === 'saveEmp') {
                await api('employee', { data: formData('#empForm') });
                await refreshBoot();
                toast('Pegawai tersimpan.');
                return;
            }
            if (a === 'saveRate') {
                const d = formData('#newRateForm');
                if (!d.id || !d.name || !d.unit || d.rate === '')
                    throw Error('Lengkapi item tarif.');
                const r = await api('importRates', { ...d, items: [d] });
                if (!r.added)
                    throw Error('ID dan tanggal versi sudah terdaftar. Gunakan versi baru.');
                rateYear = String(d.year);
                rateVersion = d.validFrom;
                rateImportForm = { year: d.year, validFrom: d.validFrom, source: d.source };
                await go('rates');
                toast('Tarif baru disimpan, belum aktif.');
                return;
            }
            if (a === 'loadRates') {
                const d = formData('#rateForm');
                rateImportForm = d;
                await loadRateCatalog(d.year, d.validFrom);
                rateQuery = '';
                pages.rates.page = 1;
                render();
                toast('Daftar tarif diperbarui.');
                return;
            }
            if (a === 'importRates') {
                const d = formData('#rateForm');
                rateImportForm = d;
                if (!d.source.trim())
                    throw Error('Isi dasar hukum SBU terlebih dahulu.');
                if (!await confirmAction('Impor 2.129 item sebagai tarif belum aktif?'))
                    return;
                const r = await fetch('data/sbu-kota-bogor.json');
                if (!r.ok)
                    throw Error('Lampiran SBU belum tersedia.');
                const items = await r.json();
                const result = await api('importRates', { ...d, items });
                await loadRateCatalog(d.year, d.validFrom);
                render();
                toast(result.added + ' item ditambahkan. Pilih versi di bawah untuk mengaktifkan.');
                return;
            }
            if (['activateRates', 'renameRateVersion', 'deleteRateVersion', 'changeRateDate'].includes(a)) {
                const selected = rateVersions.find(r => r.validFrom === rateVersion);
                if (!selected) throw Error('Pilih versi tarif terlebih dahulu.');
                const payload = { year: rateYear, validFrom: selected.validFrom };
                rateImportForm = formData('#rateForm');
                if (a === 'renameRateVersion') {
                    const name = await ask('Nama baru versi tarif:', selected.name);
                    if (name === null) return;
                    if (!name.trim()) throw Error('Nama versi tarif tidak boleh kosong.');
                    await api(a, { ...payload, name: name.trim() });
                    await loadRateCatalog(payload.year, payload.validFrom);
                    render();
                    toast('Nama versi tarif diperbarui.');
                    return;
                }
                if (a === 'changeRateDate') {
                    const newValidFrom = $('#f-correctRateDate').value;
                    if (newValidFrom === selected.validFrom) { toast('Tanggal berlaku masih sama.'); return; }
                    if (!/^\d{4}-\d{2}-\d{2}$/.test(newValidFrom)) throw Error('Gunakan format tahun-bulan-tanggal, misalnya 2026-01-01.');
                    if (!await confirmAction('Koreksi tanggal berlaku versi ini sesuai dokumen resmi?')) return;
                    const result = await api(a, { ...payload, newValidFrom, confirm: true });
                    await loadRateCatalog(payload.year, result.validFrom);
                    if (opd && payload.year === year) boot.rates = (await api('boot')).rates;
                    render();
                    notify();
                    toast('Tanggal berlaku SBU diperbarui.');
                    return;
                }
                if (a === 'deleteRateVersion') {
                    if (!await confirmAction(`Hapus versi "${selected.name}" tanggal ${selected.validFrom} beserta ${selected.count.toLocaleString('id-ID')} item? Versi yang sudah dipakai pada SPPD tidak dapat dihapus.`)) return;
                    const result = await api(a, { ...payload, confirm: true });
                    await loadRateCatalog(payload.year, '');
                    rateQuery = '';
                    pages.rates.page = 1;
                    if (opd && payload.year === year) boot.rates = (await api('boot')).rates;
                    render();
                    notify();
                    toast(`${result.deleted.toLocaleString('id-ID')} item tarif dihapus.`);
                    return;
                }
                if (!await confirmAction('Pastikan tahun, tanggal berlaku, tarif, dan dasar hukumnya sudah sesuai. Aktifkan versi ini?')) return;
                await api(a, { ...payload, confirm: true });
                await loadRateCatalog(payload.year, payload.validFrom);
                if (opd && payload.year === year) boot.rates = (await api('boot')).rates;
                render();
                notify();
                toast('Versi tarif diaktifkan.');
                return;
            }
            if (a === 'editRate') {
                const row = rateRows.find(r => r.key === id);
                const v = await ask('Tarif baru (angka rupiah):', String(row.rate), true);
                if (v === null)
                    return;
                await api('rateEdit', { key: id, rate: v });
                row.rate = Number(v);
                updatePage('rates');
                toast('Tarif draft diperbarui.');
                return;
            }
            if (a === 'grant') {
                const d = formData('#grantForm'), rs = [...$('#grantForm').querySelectorAll('input[name="roles"]:checked')].map(x => x.value);
                const account = directory?.users.find(x => x.id === d.userId);
                if (!d.userId || !d.opd || !rs.length) throw Error('Pilih akun, OPD dan kewenangan.');
                if (account?.role === 'BENDAHARA') throw Error('Role Bendahara belum digunakan pada tahap ini.');
                await api('grant', { ...d, roles: rs.join(','), active: d.active === 'true' });
                accessRows = await api('accessList');
                if (directory) directory.access = accessRows;
                render();
                toast('Hak akses tersimpan.');
                return;
            }
        });
    });

    // Sinkronisasi antar pengguna
    async function poll() {
        if (!user || !opd || pending || refreshing || initializing || document.hidden)
            return;
        refreshing = true;
        try {
            const at = epoch, result = await api('pulse', { revision: boot.revision || '', budgetVersion: boot.budgetVersion || '' });
            if (at !== epoch)
                return;
            boot.revision = result.revision;
            if (result.budget) { boot.budget = result.budget; boot.budgetVersion = result.budgetVersion; }
            if (result.masters) boot.masters = result.masters;
            if (result.rates) boot.rates = result.rates;
            if (result.trips) {
                const changed = JSON.stringify(result.trips) !== JSON.stringify(boot.trips);
                boot.trips = result.trips;
                pruneDetails();
                if ((changed || result.budget) && ['home', 'list', 'budget'].includes(view))
                    render();
            }
            if (view === 'new' && $('#budgetHint') && result.budget) totals();
            if (view === 'adjust' && result.budget) updateCostPreview();
            synced();
            if (view === 'detail' && current) {
                const item = boot.trips.find(x => x.id === current.id);
                if (item && (item.updated !== current.updated || item.status !== current.status)) {
                    const id = current.id, at = epoch, d = await api('detail', { id });
                    if (view === 'detail' && current.id === id && epoch === at && !pending) {
                        rememberDetail(d);
                        current = d;
                        render();
                    }
                }
            }
        }
        catch (err) {
            if (session.classify(err.message) !== 'connection') {
                sessionError(err);
            } else {
                sync('Koneksi terputus · mencoba lagi', true);
            }
        }
        finally {
            refreshing = false;
        }
    }
    if (channel)
        channel.onmessage = () => poll();
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden)
            poll();
    });
    window.addEventListener('online', poll);
    window.addEventListener('offline', () => sync('Offline · data belum diperbarui', true));
    $('#closeMenu').addEventListener('click', () => document.body.classList.remove('menu'));
    setInterval(poll, Math.max(10000, cfg.pollMs || 15000));
    init();
})();
