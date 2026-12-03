(() => {
    'use strict';

    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const rup = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
    const date = s => s ? new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '................';
    const words = n => {
        n = Math.floor(Math.abs(n));
        const a = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
        if (n < 12) return a[n];
        if (n < 20) return words(n - 10) + ' belas';
        if (n < 100) return words(Math.floor(n / 10)) + ' puluh ' + words(n % 10);
        if (n < 200) return 'seratus ' + words(n - 100);
        if (n < 1000) return words(Math.floor(n / 100)) + ' ratus ' + words(n % 100);
        if (n < 2000) return 'seribu ' + words(n - 1000);
        for (const [v, t] of [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta'], [1000, 'ribu']]) {
            if (n >= v) return words(Math.floor(n / v)) + ' ' + t + ' ' + words(n % v);
        }
        return '';
    };
    const terbilang = n => {
        const s = (n ? words(n) : 'nol').trim().replace(/\s+/g, ' ') + ' rupiah';
        return s[0].toUpperCase() + s.slice(1);
    };
    const num0 = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
    const num2 = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const page = (x, draft, cls = '') => `<section class="print-page ${cls}">${draft ? '<p class="draft">DRAFT — BELUM DITERBITKAN</p>' : ''}${x}</section>`;

    const dots = '.....................................................';
    const line = (label, value) => `<div class="spd-line"><span>${label}</span><span>${value}</span></div>`;
    const row = (n, label, value, cls = '') => `<tr class="${cls}"><td class="spd-no">${n}</td><td>${label}</td><td>${value}</td></tr>`;
    const kpaSign = (o, rank = false) => `<div class="spd-signature"><div>${esc(o.kpaTitle || 'Kepala Bagian Pengadaan Barang/Jasa selaku Kuasa Pengguna Anggaran')}</div><div class="spd-sign-gap"></div><b><u>${esc(o.kpaName || dots)}</u></b>${rank && o.kpaRank ? `<div><b>${esc(o.kpaRank)}</b></div>` : ''}<div><b>NIP. ${esc(o.kpaNip || dots)}</b></div></div>`;
    const address = o => esc(o.address || 'Jl. Ir.H.Juanda No.10 Telp. (0251)8321075 Fax. 8326530');
    const spdPage = (html, side, draft) => `<section class="print-page spd-sheet spd-${side}">${draft ? '<div class="spd-draft">DRAFT — BELUM DITERBITKAN</div>' : ''}<div class="spd-content">${html}</div></section>`;
    const accountName = account => account === '5.1.02.04.001.00001' ? 'Belanja Perjalanan Dinas Biasa' : '';
    const safeText = (value, fallback = '-') => {
        const text = String(value ?? '').trim();
        return text ? esc(text) : fallback;
    };

    function front(d, p) {
        const o = d.office || {};
        const days = Number(d.days || 0);
        const account = d.account === '5.1.02.04.001.00001' ? `${d.account} Belanja Perjalanan Dinas Biasa` : d.account;
        return `<div class="spd-kop"><img src="assets/lambang-kota-bogor.png" alt="Lambang Kota Bogor"><div class="spd-kop-text"><b>BAGIAN PENGADAAN BARANG/JASA</b><b>SEKRETARIAT DAERAH KOTA BOGOR</b><span>${address(o)}</span><span>BOGOR - 16121</span></div></div>
        <div class="spd-title">SURAT PERJALANAN DINAS</div><div class="spd-number">Nomor: ${esc(p.number || 'Belum diterbitkan')}</div>
        <table class="spd-table"><colgroup><col style="width:5%"><col style="width:42%"><col style="width:53%"></colgroup><tbody>
        ${row('1', 'Pengguna Anggaran/Kuasa Pengguna Anggaran', ': ' + esc(o.kpaName) + '<br>&nbsp; NIP. ' + esc(o.kpaNip), 'spd-r1')}
        ${row('2', 'Nama/NIP Pegawai yang melaksanakan perjalanan dinas', ': ' + esc(p.name) + '<br>&nbsp; NIP. ' + esc(p.nip), 'spd-r2')}
        ${row('3', line('a.','Pangkat dan Golongan') + line('b.','Jabatan') + line('c.','Tingkat Biaya Perjalanan Dinas'), line('a.',esc(p.rank)) + line('b.',esc(p.position)) + line('c.',esc(p.level)), 'spd-r3')}
        ${row('4', 'Maksud dan Tujuan', ': ' + esc(d.purpose), 'spd-purpose')}
        ${row('5', 'Alat angkutan yang dipergunakan', ': ' + esc(d.transport), 'spd-r5')}
        ${row('6', line('a.','Tempat berangkat') + line('b.','Tempat tujuan'), line('a.',esc(d.origin)) + line('b.',esc(d.destination)), 'spd-r6')}
        ${row('7', line('a.','Lamanya perjalanan dinas') + line('b.','Tanggal berangkat') + line('c.','Tanggal harus kembali/tiba di tempat baru*)'), line('a.',esc(days + ' (' + (days ? words(days).trim() : 'nol') + ') hari')) + line('b.',date(d.start)) + line('c.',date(d.end)), 'spd-r7')}
        <tr class="spd-followers"><td class="spd-no">8 *)</td><td>Pengikut : <span class="spd-follower-name">Nama</span></td><td><div class="spd-follower-cols"><span>Tanggal Lahir</span><span>Keterangan</span></div></td></tr>
        <tr class="spd-followers-blank"><td></td><td></td><td><div class="spd-follower-cols"><span>&nbsp;</span><span>&nbsp;</span></div></td></tr>
        ${row('9', 'Pembebanan anggaran' + line('a.','SKPD') + line('b.','Sub Kegiatan') + line('c.','Akun'), '<div>&nbsp;</div>' + line('a.',esc(o.name === 'SEKRETARIAT DAERAH' ? 'Sekretariat Daerah Kota Bogor' : o.name || 'Sekretariat Daerah Kota Bogor')) + line('b.',esc(d.activity)) + line('c.',esc(account)), 'spd-r9')}
        ${row('10', 'Keterangan lain-lain', '', 'spd-r10')}
        </tbody></table><div class="spd-footnote">*)Coret yang tidak perlu</div>
        <div class="spd-front-sign"><div>Dikeluarkan di Bogor</div><div>Tanggal : ${date(d.issued)}</div>${kpaSign(o, true)}</div>`;
    }

    function back(d) {
        const o = d.office || {};
        const field = (label, value = '') => `<div class="vis-field"><span>${label}</span><span>:</span><span>${value}</span></div>`;
        const unknown = () => `<div class="vis-blank-sign">(${dots})</div>`;
        const arrival = (place = '', dt = '') => field('Tiba di', place) + field('Pada tanggal', dt) + field('Kepala') + unknown();
        const departure = (place = '', to = '', dt = '') => field('Berangkat dari', place) + field('Ke', to) + field('Pada Tanggal', dt) + field('Kepala') + unknown();
        const pair = (n, left, right, cls = '') => `<div class="vis-pair ${cls}"><div class="vis-cell"><span class="vis-index">${n}</span>${left}</div><div class="vis-cell">${right}</div></div>`;
        return `<div class="spd-visum">${pair('', '', '<span class="vis-index">I.</span>' + field('Berangkat dari', esc(d.origin)) + '<div class="vis-indent">(tempat kedudukan)</div>' + field('Ke', esc(d.destination)) + field('Pada tanggal', date(d.start)) + kpaSign(o), 'vis-first')}
        ${pair('II.', arrival(esc(d.destination)), departure(esc(d.destination), esc(d.origin)), 'vis-middle')}
        ${pair('III.', arrival(), departure(), 'vis-middle')}
        ${pair('IV.', arrival(), departure(), 'vis-middle')}
        ${pair('V.', field('Tiba di', esc(d.origin)) + field('Pada tanggal') + field('Kepala') + kpaSign(o), 'Telah diperiksa dengan keterangan bahwa perjalanan tersebut atas perintahnya dan semata-mata untuk kepentingan jabatan dalam waktu yang sesingkat-singkatnya.' + kpaSign(o), 'vis-last')}
        <div class="vis-note-title">VI. &nbsp; Catatan Lain-lain</div><div class="vis-note-title">VII. &nbsp; Perhatian</div><div class="vis-notice">Pengguna Anggaran/Kuasa Pengguna Anggaran yang menerbitkan SPD, Pegawai yang melakukan perjalanan dinas, para pejabat yang mengesahkan tanggal berangkat/tiba, serta Bendahara Pengeluaran bertanggung jawab berdasarkan peraturan perundang-undangan tentang keuangan daerah, apabila Pemerintah Kota Bogor menderita kerugian akibat kesalahan, kelalaian dan kealpaannya.</div></div>`;
    }

    function expenseNarrative(d, p) {
        const dayWord = words(Number(d.days || 0)).trim() || 'nol';
        const unitName = p.unit || d.office?.unit || 'Bagian Pengadaan Barang/Jasa';
        const position = p.position || p.title || p.jobTitle || '-';
        return `Biaya Perjalanan Dinas a.n. ${esc(p.name)} selama ${Number(d.days || 0)} (${esc(dayWord)}) hari kerja pada tanggal ${date(d.start)} dalam rangka ${esc(d.purpose)}.` +
            `<br>Nama : ${esc(p.name)}<br>Sat. Kerja : ${esc(unitName)}<br>Jabatan : ${esc(position)}`;
    }

    function receipt(d, p) {
        const o = d.office || {};
        const issueDate = date(d.start || d.issued);
        const account = esc(d.account || '');
        const accountDesc = accountName(d.account);
        return `<div class="receipt-wrap">
            <div class="receipt-head">
                <div class="receipt-gov">PEMERINTAH KOTA BOGOR</div>
                <div class="receipt-model">
                    <div class="receipt-model-row"><span>MODEL</span><span>:</span><span>U.XV</span></div>
                    <div class="receipt-model-row"><span>(Tanggal</span><span>:</span><span>${issueDate}</span></div>
                    <div class="receipt-model-row"><span>(Nomor</span><span>:</span><span>${esc(p.number || '—')}</span></div>
                    <div class="receipt-model-row"><span>(Pasal</span><span>:</span><span>${account}</span></div>
                    <div class="receipt-model-row receipt-pasal-name"><span></span><span></span><span>${esc(accountDesc)}</span></div>
                    <div class="receipt-model-row"><span>No. BKU PPK</span><span>:</span><span></span></div>
                </div>
            </div>
            <div class="receipt-spd">S.P.D</div>
            <div class="receipt-title">KWITANSI PEMBAYARAN</div>
            <table class="receipt-table noborder">
                <tr><td class="label">Sudah terima dari</td><td class="sep">:</td><td class="val">PEMERINTAH KOTA BOGOR di Bogor</td></tr>
                <tr><td class="label">Banyaknya</td><td class="sep">:</td><td class="val amount-words">${esc(terbilang(p.total))}</td></tr>
                <tr><td class="label">Rp.</td><td class="sep">:</td><td class="val amount-value">Rp${esc(num2(p.total))}</td></tr>
                <tr><td class="label top">Yaitu untuk</td><td class="sep top">:</td><td class="val purpose">${expenseNarrative(d, p)}</td></tr>
            </table>
            <div class="receipt-sign-top">
                <div><div>Lunas dibayar,</div><div>${String(d.start || d.issued || '').slice(0, 4) || ''}</div></div>
                <div><div>Mengetahui/Setuju dibayar :</div><div>Pejabat Pelaksana Teknis Kegiatan,</div></div>
                <div><div>Bogor, ${issueDate}</div><div>Yang Menerima,</div><div class="receipt-person"><div><span>Nama</span><span>:</span><span>${esc(p.name)}</span></div><div><span>Sat.Kerja</span><span>:</span><span>${esc(p.unit || o.unit || 'Bagian Pengadaan Barang/Jasa')}</span></div><div><span>Jabatan</span><span>:</span><span>${esc(p.position || '-')}</span></div></div></div>
            </div>
            <div class="receipt-sign-bottom">
                <div><div class="sign-space"></div><div class="sign-name"><u>${esc(o.bendName || '................................')}</u></div><div class="sign-nip">NIP. ${esc(o.bendNip || '................')}</div></div>
                <div><div class="sign-space"></div><div class="sign-name"><u>${esc(o.pptkName || '................................')}</u></div><div class="sign-nip">NIP. ${esc(o.pptkNip || '................')}</div></div>
                <div><div class="sign-space"></div><div class="sign-name"><u>${esc(p.name || '................................')}</u></div><div class="sign-nip">NIP. ${esc(p.nip || '................')}</div></div>
            </div>
        </div>`;
    }

    function splitCosts(p) {
        const costs = Array.isArray(p.costs) ? p.costs : [];
        const norm = s => String(s || '').trim().toLowerCase();
        const transportLabels = ['bensin', 'tol dan parkir', 'sewa kendaraan', 'tiket pesawat'];
        const standard = new Map(transportLabels.map(label => [label, { label, amount: 0, note: '' }]));
        let lodging = { label: 'Penginapan', amount: 0, note: '' };
        const extras = [];
        for (const c of costs) {
            const kind = c.kind || (norm(c.label) === 'tiket pesawat' ? 'flight' : norm(c.label) === 'penginapan' ? 'lodging' : 'road');
            const item = { label: String(c.label || '').trim(), amount: Number(c.amount || 0), note: String(c.note || '').trim() };
            const name = norm(item.label);
            if (kind === 'lodging' || name === 'penginapan') {
                if (!lodging.amount && !lodging.note && norm(lodging.label) === 'penginapan') lodging = { label: item.label || 'Penginapan', amount: item.amount, note: item.note };
                else extras.push({ type: 'lodging', ...item });
                continue;
            }
            if (standard.has(name)) {
                const prev = standard.get(name);
                standard.set(name, { label: item.label || prev.label, amount: item.amount, note: item.note });
            } else if (kind === 'road' || kind === 'flight') {
                extras.push({ type: kind, ...item });
            }
        }
        return { standard, lodging, extras };
    }

    function detailRows(p) {
        const { standard, lodging, extras } = splitCosts(p);
        const transportNotes = (item) => safeText(item.note, '');
        const amountCell = amount => amount ? `Rp ${esc(num0(amount))}` : '-';
        const rowHtml = (number, label, amount, note = '') => `<tr><td>${number}</td><td>${label}</td><td class="right">${amount}</td><td>${note}</td></tr>`;
        const rows = [];
        rows.push(rowHtml('2.', 'Transportasi', '', ''));
        rows.push(rowHtml('', 'a. Bensin', amountCell(standard.get('bensin').amount), transportNotes(standard.get('bensin'))));
        rows.push(rowHtml('', 'b. Biaya Tol + Parkir', amountCell(standard.get('tol dan parkir').amount), transportNotes(standard.get('tol dan parkir'))));
        rows.push(rowHtml('', 'c. Sewa Kendaraan', amountCell(standard.get('sewa kendaraan').amount), transportNotes(standard.get('sewa kendaraan'))));
        rows.push(rowHtml('', 'd. Tiket Pesawat', amountCell(standard.get('tiket pesawat').amount), transportNotes(standard.get('tiket pesawat'))));
        let letterCode = 'e'.charCodeAt(0);
        extras.filter(x => x.type !== 'lodging').forEach(x => {
            rows.push(rowHtml('', `${String.fromCharCode(letterCode++)}. ${esc(x.label || 'Rincian tambahan')}`, amountCell(x.amount), safeText(x.note, '')));
        });
        rows.push(rowHtml('3.', esc(lodging.label || 'Penginapan'), amountCell(lodging.amount), safeText(lodging.note, '')));
        extras.filter(x => x.type === 'lodging').forEach(x => {
            rows.push(rowHtml('', `${esc(x.label || 'Penginapan tambahan')}`, amountCell(x.amount), safeText(x.note, '')));
        });
        return rows.join('');
    }

    function detail(d, p) {
        const o = d.office || {};
        const dailyRate = Number(p.rate?.amount || 0);
        const issueDate = date(d.start || d.issued);
        const total = Number(p.total || 0);
        const advance = Number(p.advance || 0);
        const diffLabel = total >= advance ? 'Sisa kurang/lebih' : 'Sisa kurang/lebih';
        const diffValue = total - advance;
        return `<div class="detail-wrap">
            <div class="detail-kop"><img src="assets/lambang-kota-bogor.png" alt="Lambang Kota Bogor"><div><div class="gov">PEMERINTAH KOTA BOGOR</div><div class="gov">SEKRETARIAT DAERAH</div><div>Jl. Ir. H. Juanda No. 10 Telp (0251) 8321075 Fax. 8326530</div><div>BOGOR 16121</div></div></div>
            <div class="detail-title">RINCIAN BIAYA PERJALANAN DINAS</div>
            <div class="detail-meta"><div><span>Lampiran SPD Nomor</span><span>:</span><span>${esc(p.number || '—')}</span></div><div><span>Tanggal</span><span>:</span><span>${issueDate}</span></div></div>
            <table class="mini cost-print detail-cost-table"><tr><th>NO.</th><th>PERINCIAN BIAYA</th><th>JUMLAH</th><th>KETERANGAN</th></tr><tr><td>1.</td><td>Uang Harian (1 org x ${Number(d.days || 0)} hari x Rp ${esc(num0(dailyRate))})</td><td class="right">Rp ${esc(num0(p.daily || 0))}</td><td></td></tr>${detailRows(p)}<tr><td></td><td><b>JUMLAH</b></td><td class="right"><b>Rp ${esc(num0(total))}</b></td><td></td></tr></table>
            <div class="detail-terbilang"><span>Terbilang</span><span>:</span><span><i>${esc(terbilang(total))}</i></span></div>
            <div class="detail-sign-row">
                <div><div>Lunas dibayar,</div><div>${String(d.start || d.issued || '').slice(0, 4) || ''}</div><div class="role">Bendahara Pengeluaran Pembantu,</div><div class="sign-space"></div><div class="sign-name"><u>${esc(o.bendName || '................................')}</u></div><div class="sign-nip">NIP. ${esc(o.bendNip || '................')}</div></div>
                <div><div>Bogor, ${issueDate}</div><div>Telah menerima uang sebesar</div><div>Rp${esc(num2(total))}</div><div class="role">PPTK,</div><div class="sign-space"></div><div class="sign-name"><u>${esc(o.pptkName || '................................')}</u></div><div class="sign-nip">NIP. ${esc(o.pptkNip || '................')}</div></div>
                <div><div class="role">Yang Menerima,</div><div class="sign-space"></div><div class="sign-name"><u>${esc(p.name || '................................')}</u></div><div class="sign-nip">NIP. ${esc(p.nip || '................')}</div></div>
            </div>
            <div class="detail-rampung-wrap">
                <div class="detail-rampung-title">PERHITUNGAN RAMPUNG</div>
                <div class="detail-rampung-grid">
                    <table class="detail-rampung-table noborder"><tr><td>Ditetapkan sejumlah</td><td>:</td><td>Rp${esc(num2(total))}</td></tr><tr><td>Yang telah dibayar semula</td><td>:</td><td>Rp${esc(num2(advance))}</td></tr><tr><td>${diffLabel}</td><td>:</td><td>${diffValue ? 'Rp' + esc(num2(Math.abs(diffValue))) : 'Rp -'}</td></tr></table>
                    <div class="detail-kpa-sign"><div>Kuasa Pengguna Anggaran,</div><div class="sign-space"></div><div class="sign-name"><u>${esc(o.kpaName || '................................')}</u></div><div class="sign-nip">NIP. ${esc(o.kpaNip || '................')}</div></div>
                </div>
            </div>
        </div>`;
    }

    function fileName(d, which, participants) {
        const first = String(participants[0]?.name || 'PEGAWAI').trim().split(/\s+/)[0].normalize('NFKD').replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'PEGAWAI';
        const parts = String(d.start || d.issued || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
        const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        const stamp = parts ? `${Number(parts[3])}${monthNames[Number(parts[2]) - 1] || parts[2]}${parts[1]}` : 'TANPA-TANGGAL';
        return `SPD-${first}${stamp}-ORBITA`;
    }

    window.printSPPD = (d, which = 'all', emp) => {
        const out = [];
        const draft = d.status === 'DRAFT';
        if (draft || d.costsRecorded === false) {
            if (which === 'receipt' || which === 'detail') return;
            which = 'spd';
        }
        const participants = d.participants.filter(x => !emp || x.employeeId === emp);
        for (const p of participants) {
            if (which === 'all' || which === 'spd') out.push(spdPage(front(d, p), 'front', draft), spdPage(back(d), 'back', draft));
            if (which === 'all' || which === 'receipt') out.push(page(receipt(d, p), draft, 'receipt-sheet'));
            if (which === 'all' || which === 'detail') out.push(page(detail(d, p), draft, 'detail-sheet'));
        }
        if (!out.length) return;
        const area = document.getElementById('printArea');
        area.innerHTML = out.join('');
        const previousTitle = document.title;
        document.title = fileName(d, which, participants);
        const restoreTitle = () => { document.title = previousTitle; };
        if (window.addEventListener) window.addEventListener('afterprint', restoreTitle, { once: true });
        const images = area.querySelectorAll ? Array.from(area.querySelectorAll('img')) : [];
        const print = () => window.print();
        if (images.length && typeof images[0].decode === 'function') {
            Promise.all(images.map(img => img.decode().catch(() => null))).then(print).catch(print);
        } else print();
    };
    window.sppdTerbilang = terbilang;
})();
