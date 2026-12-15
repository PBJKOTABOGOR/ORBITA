const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const front=fs.readFileSync(path.join(root,'assets/js/selection.js'),'utf8');
const back=fs.readFileSync(path.join(root,'backend/Code-TRAXPBJ-Pemilihan.gs'),'utf8');

test('detail update guide marks refreshed areas and shows notice',()=>{
  assert.ok(front.includes('detailUpdateNoticeHtml(r)'));
  assert.ok(front.includes('data-update-area="undangan"'));
  assert.ok(front.includes('data-update-area="kaji"'));
  assert.ok(front.includes('data-update-area="dokumen"'));
  assert.ok(front.includes('Bagian terbaru sudah ditandai'));
});

test('surat undangan kaji ulang memakai logo pemkot bogor resmi',()=>{
  assert.match(back,/logo-pemkot-bogor\.png/);
  assert.match(back,/PEMERINTAH KOTA BOGOR/);
  assert.match(back,/Jl\. Ir\. H\. Juanda No\. 10 Kota Bogor 16121/);
});
