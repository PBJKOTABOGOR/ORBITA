/**
 * ORBITA PBJ — Pemilihan Penyedia / Reviu Dokumen Persiapan
 * Backend terpisah agar backend ORBITA PBJ yang sudah berjalan tidak terganggu.
 *
 * Basis produksi v28.71 + penyesuaian ORBITA v28.85 (2 November 2026).
 * Tidak membuat akun/data awal otomatis.
 */

const PBJWF = {
  DB_ID: '1fTGrP5ErCmpAlMnjZFuBzxnevwpnz0CSVcTcxzqbdwI',
  MAIL_DB_ID: '1WcL5uJBcnIWScOErmR--Ll7CBeRC6lnNHexdcMVsOdE', // DATA ORBITA: antrean email terpisah
  ROOT_DRIVE_ID: '1aK7RBjVOConhoppB7g6BOEG8oDMX852J',
  RUP_DB_ID: '1CkzP7B-rwxb6A167Ykv2Y8WwZOZpidLbDgS3x1UF7QI', // tetap: TA 2026
  RUP_DB_BY_YEAR: {2026:'1CkzP7B-rwxb6A167Ykv2Y8WwZOZpidLbDgS3x1UF7QI',2027:'1qJa7awhEabVqyPZj2Zss1SjJ1LkiHLG1Rj52sMsxGqM'},
  RUP_SHEET: 'DETAILPSW',
  RUP_CACHE_SECONDS: 600,
  REPORT_SHEET: 'Report',
  SESSION_HOURS: 10,
  MAX_FILE_BYTES: 10 * 1024 * 1024,
  FOLDER_NAME: 'PEMILIHAN_PENYEDIA',
  SHEETS: {
    USERS: 'PBJ_USERS',
    SESSIONS: 'PBJ_SESSIONS',
    POKJA: 'PBJ_POKJA',
    MEMBERS: 'PBJ_POKJA_MEMBERS',
    REQUESTS: 'PBJ_PERMOHONAN',
    DOCS: 'PBJ_DOKUMEN',
    REVIEWS: 'PBJ_REVIU',
    NOTES: 'PBJ_CATATAN',
    AUDIT: 'PBJ_AUDIT_LOG',
    DOC_CONFIG: 'PBJ_DOK_CONFIG',
    SETTINGS: 'PBJ_SETTINGS',
    MAIL_QUEUE: 'PBJ_EMAIL_QUEUE',
    MASTER_OPD: 'PBJ_MASTER_OPD',
    PRODUCT_CATEGORIES: 'PBJ_KATEGORI_PRODUK',
    CONSTRUCTION_CATEGORIES: 'PBJ_KATEGORI_KONSTRUKSI',
    CATEGORY_META: 'PBJ_KATEGORI_META',
    CATEGORY_KBLI: 'PBJ_KATEGORI_KBLI',
    CATEGORY_FIELDS: 'PBJ_KATEGORI_FIELD',
    NOTIFICATIONS: 'PBJ_NOTIFIKASI',
    NOTIFICATION_READS: 'PBJ_NOTIFIKASI_BACA',
    INAPROC_BINDINGS: 'PBJ_INAPROC_BINDINGS',
    REQUEST_READS: 'PBJ_PERMOHONAN_BACA',
    PRA_DPA_RUP: 'PBJ_RUP_PRA_DPA'
  }
};

const PBJ_HEADERS = {
  PBJ_USERS: ['user_id','username','password_hash','salt','nama','role','opd','pokja_id','active','created_at','updated_at','last_login','email','deleted_at'],
  PBJ_SESSIONS: ['token_hash','user_id','expires_at','created_at','last_seen','active','selected_pokja_id'],
  PBJ_POKJA: ['pokja_id','nama','capacity_max','active','created_at','updated_at','year'],
  PBJ_POKJA_MEMBERS: ['member_id','pokja_id','user_id','position','active','created_at','updated_at'],
  PBJ_PERMOHONAN: ['request_id','year','kode_rup','nama_paket','opd','ppk_user_id','jenis','cara','metode_pengadaan','metode_epurchasing','pagu','sumber_dana','waktu_pemilihan','status','current_round','verifier_user_id','verified_at','head_user_id','assigned_pokja_id','assigned_at','review_started_at','review_completed_at','inaproc_code','inaproc_started_at','winner_name','result_value','result_date','completed_at','folder_id','created_at','updated_at','notes','program','kegiatan','sub_kegiatan','produk_dalam_negeri','sop_started_at','rejected_reason','rejected_at','rejected_by','previous_request_id','competition_type','competition_title','schedule_start_date','schedule_end_date','schedule_start_time','schedule_end_time','qualification_json','product_category','product_details_json','offer_type','payment_type','payment_terms_count','payment_terms_note','construction_details_json','work_location','completion_date','submitted_at','selection_process','mini_stage','mini_tayang_at','mini_handover_at','mini_failure_at','mini_last_change_at','nego_stage','nego_started_at','nego_handover_at','workflow_scheme','kaji_ulang_date','kaji_ulang_result','kaji_ulang_note','method_locked_at','details_submitted_at','ppk_email','ppk_nama','hps_alokasi','judul_permohonan','realisasi_admin','realisasi_admin_at','realisasi_admin_by','realisasi_admin_note','report_cutoff_at','pra_dpa','order_cancelled_at','order_cancel_reference','order_cancel_reason','order_cancel_by'],
  PBJ_DOKUMEN: ['doc_id','request_id','doc_type','doc_label','version','drive_file_id','drive_url','file_name','mime_type','size_bytes','uploader_user_id','uploaded_at','is_current'],
  PBJ_REVIU: ['review_id','request_id','round','doc_id','doc_type','reviewer_user_id','status','note','created_at','updated_at'],
  PBJ_CATATAN: ['note_id','request_id','phase','author_user_id','status','note','created_at'],
  PBJ_AUDIT_LOG: ['audit_id','created_at','user_id','role','action','request_id','detail_json'],
  PBJ_DOK_CONFIG: ['doc_type','label','required','scope','sort','active'],
  PBJ_SETTINGS: ['key','value','updated_at'],
  PBJ_EMAIL_QUEUE: ['id','created_at','event_key','recipient','subject','body','status','attempts','sent_at','last_error'],
  PBJ_MASTER_OPD: ['opd_id','nama_opd','active','sort'],
  PBJ_KATEGORI_PRODUK: ['category_id','kelompok','level_1','level_2','level_3','product_type','product_sub_type','path','parent_id','sumber','aktif','urutan'],
  PBJ_KATEGORI_KONSTRUKSI: ['category_id','kelompok','level_1','level_2','level_3','product_type','product_sub_type','path','parent_id','sumber','aktif','urutan'],
  PBJ_KATEGORI_META: ['category_id','kelompok','category_name','product_type','product_sub_type','is_active','allowed_transaction_method','integration_source','integration_provider','competition_document_needed','kbli_count','primary_field_count','additional_field_count'],
  PBJ_KATEGORI_KBLI: ['category_id','kelompok','category_name','kbli_code','kbli_version','aktif','urutan'],
  PBJ_KATEGORI_FIELD: ['category_id','kelompok','category_name','field_group','field_id','field_name','field_type','default_value','additional_info','urutan'],
  PBJ_NOTIFIKASI: ['notification_id','created_at','created_by','title','message','target_roles','request_id','active','attachment_name','attachment_url','attachment_file_id','attachments_json'],
  PBJ_NOTIFIKASI_BACA: ['user_id','read_ids_json','updated_at'],
  PBJ_INAPROC_BINDINGS: ['transaction_key','request_id','kode_rup','opd','year','source_name','source_total','order_date','updated_by','updated_at','source_identifier','source_shipment_status','source_status','source_last_seen_at'],
  PBJ_PERMOHONAN_BACA: ['user_id','request_id','seen_version','seen_at'],
  PBJ_RUP_PRA_DPA: ['year','kode_rup','opd','nama_paket','pagu','ppk_user_id','request_id','created_by','created_at','updated_at']
};

const ROLES = ['ADMIN','PPK','KEPALA_UKPBJ','POKJA','PIMPINAN','PENGAWAS'];
const STATUS = {
  DRAFT:'DRAFT', DIAJUKAN:'DIAJUKAN', PERLU_KELENGKAPAN:'PERLU_KELENGKAPAN', MENUNGGU_DISPOSISI:'MENUNGGU_DISPOSISI',
  DITUGASKAN_POKJA:'DITUGASKAN_POKJA', REVIU_POKJA:'REVIU_POKJA', PERLU_PERBAIKAN_PPK:'PERLU_PERBAIKAN_PPK',
  REVIU_ULANG:'REVIU_ULANG', PERLU_DETAIL_PPK:'PERLU_DETAIL_PPK', SIAP_INAPROC:'SIAP_PROSES_INAPROC', PROSES_INAPROC:'PROSES_INAPROC', SELESAI:'SELESAI', DITOLAK_KEPALA:'DITOLAK_KEPALA', BATAL:'BATAL'
};

// v28.71: batas tujuan PRODUKSI. Jangan ganti alamat endpoint dengan sandbox.
const ORBITA_PRODUCTION_PIN={
  pemilihan:'1fTGrP5ErCmpAlMnjZFuBzxnevwpnz0CSVcTcxzqbdwI',
  email:'1WcL5uJBcnIWScOErmR--Ll7CBeRC6lnNHexdcMVsOdE'
};
function pastikanDatabaseProduksiORBITA_(){
  if(PBJWF.DB_ID!==ORBITA_PRODUCTION_PIN.pemilihan||PBJWF.MAIL_DB_ID!==ORBITA_PRODUCTION_PIN.email||PBJWF.DB_ID===PBJWF.MAIL_DB_ID)
    throw new Error('Database produksi tidak sesuai. Penyimpanan dibatalkan.');
  return true;
}
function kesehatanProduksiORBITA_(){
  pastikanDatabaseProduksiORBITA_();
  return {data:{service:'ORBITA PBJ Pemilihan',version:'28.95-PRODUKSI-INAPROC-PERSISTEN',mode:'PRODUKSI',
    database:'TRAXPBJ_PEMILIHAN_DATABASE',databaseId:PBJWF.DB_ID,
    emailDatabaseId:PBJWF.MAIL_DB_ID,time:new Date().toISOString()}};
}
function doGet(e) {
  try {
    pastikanDatabaseProduksiORBITA_();
    const p=e&&e.parameter||{};
    if(String(p.action||'health')==='health')return json_({ok:true,...kesehatanProduksiORBITA_()});
    // Data ringkas untuk Monitoring Realisasi DASH-SIPPBJ. Tidak membuka data pribadi atau transaksi.
    if(String(p.action||'')==='orbitaMonitoringV1')return orbitaMonitoringScriptV2909_();
    return json_({ok:true, ...route_(String(p.action||'health'), p, 'GET')});
  } catch(err) {return json_({ok:false,error:String(err&&err.message||err)});}
}
function doPost(e) {
  try {
    pastikanDatabaseProduksiORBITA_();
    const body=JSON.parse((e.postData&&e.postData.contents)||'{}');
    const action=String(body.action||'');
    if(!action)throw new Error('Aksi tidak tersedia.');
    return json_({ok:true,...route_(action,body,'POST')});
  }catch(err){return json_({ok:false,error:String(err&&err.message||err)});}
}

function route_(action, payload, method) {
  if (action === 'health') return kesehatanProduksiORBITA_();
  if ((action === 'adminCreatePraDpa'||action === 'completePraDpa') && method!=='POST')throw new Error('Penyimpanan Paket Manual hanya melalui POST.');
  if (action === 'login') return login_(payload);
  // Surat Tugas memakai validasi sesi/role aktual sendiri di stRoute_.
  if (action.startsWith('suratTugas')) return {data:stRoute_(payload.token,action,payload,method)};
  const user = requireSession_(payload.token || '');
  if (action === 'logout') return logout_(payload.token, user);
  if (action === 'me') return {data:publicUser_(user)};
  // Permohonan SiRUP: satu project dengan login ORBITA, database terpisah.
  if (action.startsWith('permohonanSirup')) return permohonanSirupRoute_(user,action,payload);
  // Konsultan SiRUP: rute tambahan saja, seluruh aksi lama tetap.
  if (action.startsWith('sirup')) return sirupRoute_(user,action,payload);
  if (action === 'switchActivePokja') return {data:switchActivePokja_(user,payload)};
  if (action === 'changeOwnPassword') return {data:withWorkflowLock_(()=>changeOwnPassword_(user,payload))};
  if (action === 'recordLoginMeta') return {data:recordLoginMeta_(user)};
  if (action === 'bootstrap') return {data:bootstrap_(user, payload)};
  if (action === 'bootstrapFast') return {data:bootstrapFast_(user, payload)};
  if (action === 'syncPulse') return {data:syncPulse_(user)};
  if (action === 'listNotifications') return {data:listNotifications_(user,payload)};
  if (action === 'readNotification') return {data:readNotification_(user,payload)};
  if (action === 'sendBroadcast') return {data:withWorkflowLock_(()=>sendBroadcast_(user,payload))};
  if (action === 'dashboard') return {data:dashboard_(user)};
  if (action === 'listRequests') return {data:listRequests_(user, payload)};
  if (action === 'listPpkHistory') return {data:listPpkHistory_(user)};
  if (action === 'requestDetail') return {data:requestDetail_(user, payload.requestId)};
  if (action === 'markRequestSeen') return {data:withWorkflowLock_(()=>markRequestSeen_(user,payload))};
  if (action === 'verifyRequestHps') return {data:verifyRequestHpsFresh2893_(user,payload)};
  if (action === 'inspectRequestHps') return {data:inspectRequestHps2893_(user,payload)};
  if (action === 'pokjaSkpReport') return {data:pokjaSkpReport_(user,payload)};
  if (action === 'exportPokjaSkpPdf') return {data:exportPokjaSkpPdf_(user,payload)};
  if (action === 'listRupOptions') return {data:listRupOptions_(user,payload)};
  if (action === 'listProductCategories') return {data:listProductCategories_(user,payload)};
  if (action === 'listConstructionCategories') return {data:listConstructionCategories_(user,payload)};
  if (action === 'getCategoryReference') return {data:getCategoryReference_(user,payload)};
  if (action === 'lookupRup') return {data:lookupRup_(String(payload.kodeRup||''),payload.year)};
  if (action === 'createRequest') return {data:withWorkflowLock_(()=>createRequest_(user, payload.data||{}))};
  if (action === 'saveDraftRequest') return {data:withWorkflowLock_(()=>saveDraftRequest_(user, payload))};
  if (action === 'deleteDraftRequest') return {data:withWorkflowLock_(()=>deleteDraftRequest_(user, payload))};
  if (action === 'beginDirectUpload') return {data:beginDirectUpload_(user, payload)};
  if (action === 'probeDirectUpload') return {data:probeDirectUpload_(user, payload)};
  if (action === 'finalizeDirectUpload') return {data:finalizeDirectUpload_(user, payload)};
  if (action === 'uploadDocument') return {data:uploadDocument_(user, payload)};
  if (action === 'submitRequest') return {data:withWorkflowLock_(()=>submitRequest_(user, payload.requestId))};
  if (action === 'assignPokjaDirect') return {data:assignPokjaDirect_(user, payload)};
  if (action === 'assignPokja') return {data:assignPokja_(user, payload)};
  if (action === 'rejectRequest') return {data:withWorkflowLock_(()=>rejectRequest_(user, payload))};
  if (action === 'ppkCancelOrder') return {data:withWorkflowLock_(()=>ppkCancelOrder2918_(user,payload))};
  if (action === 'startReview') return {data:withWorkflowLock_(()=>startReview_(user, payload.requestId))};
  if (action === 'submitPackageReview') return {data:withWorkflowLock_(()=>submitPackageReview_(user,payload))};
  if (action === 'savePackageReview') return {data:withWorkflowLock_(()=>savePackageReview_(user,payload))};
  if (action === 'sendKajiInvitation') return {data:sendKajiInvitation_(user,payload)};
  if (action === 'submitKajiUlang') return {data:withWorkflowLock_(()=>submitKajiUlang_(user,payload))};
  if (action === 'completeKajiDetails') return {data:withWorkflowLock_(()=>completeKajiDetails_(user,payload))};
  if (action === 'saveReview') return {data:withWorkflowLock_(()=>saveReview_(user, payload))};
  if (action === 'sendRevision') return {data:withWorkflowLock_(()=>sendRevision_(user, payload.requestId))};
  if (action === 'resubmitRevision') return {data:withWorkflowLock_(()=>resubmitRevision_(user, payload))};
  if (action === 'completeReview') return {data:withWorkflowLock_(()=>completeReview_(user, payload.requestId))};
  if (action === 'miniWorkflow') return {data:withWorkflowLock_(()=>miniWorkflow_(user,payload))};
  if (action === 'negoWorkflow') return {data:withWorkflowLock_(()=>negoWorkflow_(user,payload))};
  if (action === 'startInaproc') return {data:startInaproc_(user, payload)};
  if (action === 'completeRequest') return {data:completeRequest_(user, payload)};
  if (action === 'adminList') return {data:adminList_(user)};
  if (action === 'adminCreatePraDpa') return {data:withWorkflowLock_(()=>adminCreatePraDpa2907_(user,payload))};
  if (action === 'completePraDpa') return {data:withWorkflowLock_(()=>completePraDpa2907_(user,payload))};
  if (action === 'adminSearchRupRequests') return {data:adminSearchRupRequests_(user,payload)};
  if (action === 'adminUpdateRequestRup') return {data:withWorkflowLock_(()=>adminUpdateRequestRup_(user,payload))};
  if (action === 'adminSearchCorrections') return {data:adminSearchCorrections_(user,payload)};
  if (action === 'adminEditRequestData') return {data:withWorkflowLock_(()=>adminEditRequestData_(user,payload))};
  if (action === 'adminListInaprocTransactions') return {data:adminListInaprocTransactions_(user,payload)};
  if (action === 'adminAssignInaprocTransactions') { requireRole_(user,['ADMIN']); const report=readInaprocReport_(); return {data:withWorkflowLock_(()=>adminAssignInaprocTransactions_(user,payload,report))}; }
  if (action === 'adminSetRealization') { requireRole_(user,['ADMIN']); const report=readInaprocReport_(); return {data:withWorkflowLock_(()=>adminSetRealization_(user,payload,report))}; }
  if (action === 'adminCorrectCompetition') return {data:withWorkflowLock_(()=>adminCorrectCompetition_(user,payload))};
  if (action === 'adminReturnToPokja') return {data:withWorkflowLock_(()=>adminReturnToPokja_(user,payload))};
  if (action === 'adminSaveUser') return {data:adminSaveUser_(user, payload.data||{})};
  if (action === 'adminDeleteUser') return {data:withWorkflowLock_(()=>adminDeleteUser_(user,payload))};
  if (action === 'adminResetPassword') return {data:adminResetPassword_(user, payload)};
  if (action === 'adminSavePokja') return {data:adminSavePokja_(user, payload.data||{})};
  if (action === 'adminSaveDocConfig') return {data:adminSaveDocConfig_(user, payload.data||{})};
  if (action === 'adminDeleteDocConfig') return {data:adminDeleteDocConfig_(user, payload)};
  if (action === 'adminAudit') return {data:adminAudit_(user, payload)};
  if (action === 'adminDbHealth') return {data:adminDatabaseHealth_(user)};
  if (action === 'adminDbFindRequest') return {data:adminDbFindRequest_(user,payload)};
  throw new Error('Aksi tidak dikenal: ' + action);
}

// Serialize decisions so two tabs cannot assign/reject the same pending package.
function withWorkflowLock_(work) {
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(10000)) throw new Error('Paket sedang diperbarui. Coba lagi sebentar.');
  try { PBJ_DB_LOCKED=true; return work(); } finally { PBJ_DB_LOCKED=false; lock.releaseLock(); }
}
function characterCount_(text){return Array.from(String(text||'').trim()).length;}

function upgradePemilihanV2780(){return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));ensureDirectUploadSecret_();setSetting_('workflow_version','27.80');SpreadsheetApp.flush();Logger.log('Versi 27.80 siap. Validasi tanggal, detail produk, Non-Itemized, dan upload 10 MB aktif.');});}

function upgradePemilihanV2777(){return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));ensureDirectUploadSecret_();setSetting_('workflow_version','27.77');SpreadsheetApp.flush();Logger.log('Versi 27.77 siap. Form kompetisi Barang/Jasa Lainnya, draft, dan upload langsung aktif.');});}

function upgradePemilihanV2710(){return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));ensureDirectUploadSecret_();setSetting_('workflow_version','27.10');SpreadsheetApp.flush();Logger.log('Versi 27.10 siap.');});}

function upgradePemilihanV2727(){
  const result=upgradePemilihanV2726();
  setSetting_('workflow_version','27.27');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.27 siap. Branding ORBITA PBJ aktif, filter status diringkas, riwayat pengajuan Pokja terhubung, dan status SKP dirapikan.');
  return result;
}

function upgradePemilihanV2726(){
  const result=upgradePemilihanV2725();
  setSetting_('workflow_version','27.26');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.26 siap. Laporan SKP memuat riwayat reviu dan tautan dokumen, serta tampilan tahap akhir dan distribusi Pokja dirapikan.');
  return result;
}

function upgradePemilihanV2725(){
  const result=upgradePemilihanV2724();
  setSetting_('workflow_version','27.25');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.25 siap. Hitungan paket memakai Kode RUP unik dan detail paket dipercepat dengan cache/prefetch.');
  return result;
}

function upgradePemilihanV2724(){
  const result=upgradePemilihanV2722();
  const renamed=migrateCurrentDocumentNamesV2724_();
  setSetting_('workflow_version','27.24');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.24 siap. Daftar pengajuan ulang diringkas dan nama dokumen Drive dibuat lebih mudah dibaca. File aktif yang berhasil diperbarui: '+renamed+'.');
  return result;
}

// Perbaikan nama file lama di Drive dan sheet. Jalankan manual satu kali / berulang
// dari Apps Script. Tidak dipanggil saat login, buka detail, atau unggah file.
// Sebanyak 40 baris diproses per eksekusi supaya tidak menghambat aplikasi.
function perbaruiNamaDokumenSesuaiJudulV2851(){
  const props=PropertiesService.getScriptProperties();
  const cursorKey='ORBITA_DOC_TITLE_V2851_CURSOR';
  const sh=sheet_(PBJWF.SHEETS.DOCS),last=sh.getLastRow();
  if(last<2){props.deleteProperty(cursorKey);return {selesai:true,diperbarui:0,sisa:0};}
  const col=headers_(sh),ix={};col.forEach((h,i)=>ix[h]=i);
  const keyColumns=['request_id','doc_type','doc_label','version','drive_file_id','file_name'];
  if(keyColumns.some(k=>ix[k]==null))throw new Error('Kolom PBJ_DOKUMEN belum lengkap.');
  const start=Math.max(2,Math.min(last,Number(props.getProperty(cursorKey))||2));
  const count=Math.min(40,last-start+1);
  const values=sh.getRange(start,1,count,col.length).getValues();
  const ids=new Set(values.map(r=>String(r[ix.request_id]||'')));
  const reqMap={};rows_(sheet_(PBJWF.SHEETS.REQUESTS)).forEach(r=>{const id=String(r.request_id||'');if(ids.has(id))reqMap[id]=r;});
  let updated=0,failed=0;
  values.forEach((row,i)=>{
    const req=reqMap[String(row[ix.request_id]||'')],fileId=String(row[ix.drive_file_id]||'').trim();
    if(!req||!fileId)return;
    const oldName=String(row[ix.file_name]||'');
    const expected=prettyDocumentFileName_(String(row[ix.doc_label]||docTypeLabel_(row[ix.doc_type])||'Dokumen'),requestDocumentTitle_(req),Number(row[ix.version])||1,oldName);
    if(expected===oldName)return;
    try{
      const file=DriveApp.getFileById(fileId);
      if(file.getName()!==expected)file.setName(expected);
      sh.getRange(start+i,ix.file_name+1).setValue(expected);
      updated++;
    }catch(e){failed++;Logger.log('Dokumen tidak dapat diperbarui '+String(fileId)+': '+e.message);}
  });
  invalidateShardTable_(sh);
  const next=start+count,finished=next>last;
  if(finished)props.deleteProperty(cursorKey);else props.setProperty(cursorKey,String(next));
  return {selesai:finished,barisDiproses:count,diperbarui:updated,gagal:failed,sisa:Math.max(0,last-next+1),lanjutDari:finished?null:next};
}

function migrateCurrentDocumentNamesV2724_(){
  const docsSh=sheet_(PBJWF.SHEETS.DOCS),requests=rows_(sheet_(PBJWF.SHEETS.REQUESTS));
  const reqMap={};requests.forEach(r=>reqMap[String(r.request_id||'')]=r);
  const lr=docsSh.getLastRow(),lc=docsSh.getLastColumn();if(lr<2||lc<1)return 0;
  const headers=headers_(docsSh),idx={};headers.forEach((h,i)=>idx[h]=i);
  const vals=docsSh.getRange(2,1,lr-1,lc).getValues();let changed=0;
  vals.forEach(row=>{
    if(!truthy_(row[idx.is_current]))return;
    const req=reqMap[String(row[idx.request_id]||'')],fileId=String(row[idx.drive_file_id]||'');if(!req||!fileId)return;
    const label=String(row[idx.doc_label]||docTypeLabel_(row[idx.doc_type])||'Dokumen');
    const pretty=prettyDocumentFileName_(label,requestDocumentTitle_(req),Number(row[idx.version])||1,String(row[idx.file_name]||''));
    try{const f=DriveApp.getFileById(fileId);if(f.getName()!==pretty)f.setName(pretty);row[idx.file_name]=pretty;changed++;}catch(_){ }
  });
  if(changed){invalidateShardTable_(docsSh);docsSh.getRange(2,1,vals.length,lc).setValues(vals);}
  return changed;
}

function upgradePemilihanV2722(){
  const result=upgradePemilihanV2721();
  setSetting_('workflow_version','27.22');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.22 siap. Riwayat pengajuan ulang menampilkan rangkaian paket sebelumnya secara berkelompok.');
  return result;
}

function upgradePemilihanV2721(){
  const result=upgradePemilihanV2720();
  setSetting_('workflow_version','27.21');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.21 siap. Aksi penting memakai indikator proses penuh dan pengajuan ulang ganda diblokir.');
  return result;
}

function upgradePemilihanV2720(){
  const result=upgradePemilihanV2719();
  setSetting_('workflow_version','27.20');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.20 siap. Upload dokumen dapat berjalan paralel, riwayat upload langsung diperbarui, dan konfirmasi aksi penting diperketat.');
  return result;
}

function upgradePemilihanV2719(){
  const result=upgradePemilihanV2718();
  setSetting_('workflow_version','27.19');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.19 siap. Pencarian Kode RUP aktif dan upload Drive dapat memeriksa serta melanjutkan sesi yang terputus.');
  return result;
}

function upgradePemilihanV2718(){
  const result=upgradePemilihanV2717();
  setSetting_('workflow_version','27.18');
  SpreadsheetApp.flush();
  Logger.log('Versi 27.18 siap. OPD dapat mengajukan beberapa paket berbeda secara bersamaan; hanya Kode RUP yang sama yang dicegah dari pengajuan ganda.');
  return result;
}

function upgradePemilihanV2717(){return withWorkflowLock_(()=>{
  const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));ensureDirectUploadSecret_();
  const sh=sheet_(PBJWF.SHEETS.DOC_CONFIG);
  [
    {doc_type:'SURAT_PERMOHONAN',label:'Surat Permohonan Pemilihan',required:true,scope:'ALL',sort:10,active:true},
    {doc_type:'KAK',label:'KAK / Spesifikasi Teknis',required:true,scope:'ALL',sort:20,active:true},
    {doc_type:'HPS',label:'HPS',required:true,scope:'ALL',sort:30,active:true},
    {doc_type:'RANCANGAN_KONTRAK',label:'Rancang Kontrak',required:true,scope:'ALL',sort:40,active:true}
  ].forEach(obj=>{const hit=findRow_(sh,'doc_type',obj.doc_type);if(hit)updateRow_(sh,hit.row,obj);else appendObj_(sh,obj);});
  ['SK_PPK','DATA_RUP','WAKTU_PENGGUNAAN','PENDUKUNG'].forEach(type=>{const hit=findRow_(sh,'doc_type',type);if(hit)updateRow_(sh,hit.row,{active:false});});
  setSetting_('workflow_version','27.17');SpreadsheetApp.flush();Logger.log('Versi 27.17 siap. RUP memakai DETAILPSW dan dokumen persiapan dapat dikelola Admin.');
  return true;
});}

function upgradePemilihanV2713(){upgradePemilihanV2712();setSetting_('workflow_version','27.13');Logger.log('Versi 27.13 siap. Sinkronisasi realtime memakai pulse ringan dan bootstrap hanya saat data berubah.');}

function upgradePemilihanV2712(){upgradePemilihanV2711();setSetting_('workflow_version','27.12');Logger.log('Versi 27.12 siap.');}

function upgradePemilihanV2711(){return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));ensureDirectUploadSecret_();const report=readInaprocReport_();if(report.state==='unavailable')throw new Error(report.message);setSetting_('workflow_version','27.11');SpreadsheetApp.flush();Logger.log('Versi 27.11 siap. Progres INAPROC mengikuti sheet Report.');});}

function upgradePemilihanV279(){return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));ensureDirectUploadSecret_();setSetting_('workflow_version','27.9');SpreadsheetApp.flush();Logger.log('Versi 27.9 siap. File dapat diunggah binary langsung dari browser ke Google Drive melalui resumable upload session.');});}

function upgradePemilihanV278(){return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));setSetting_('workflow_version','27.8');SpreadsheetApp.flush();Logger.log('Versi 27.8 siap. Jalur upload tidak lagi menahan workflow lock selama transfer ke Drive.');});}

function upgradePemilihanV277(){return upgradePemilihanV275();}

function upgradePemilihanV276(){return upgradePemilihanV275();}

function upgradePemilihanV275() {
  return withWorkflowLock_(()=>{
    const ss=ss_();
    Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));
    setSetting_('workflow_version','27.7');
    SpreadsheetApp.flush();
    Logger.log('Versi 27.7 siap. Data dan riwayat lama tetap tersimpan.');
  });
}

// Optional one-time preparation; does not change data in any existing rows.
function siapkanKolomRealisasiV2928(){return withWorkflowLock_(()=>{
  const root=sheet_(PBJWF.SHEETS.REQUESTS),parts=shardSheets_(root.getName(),root);
  parts.forEach(sh=>ensureSheet_(sh.getParent(),sh.getName(),PBJ_HEADERS.PBJ_PERMOHONAN));
  SpreadsheetApp.flush();return {berhasil:true,spreadsheet:parts.length};
});}
function ensureRequestSchema_() {
  const required=PBJ_HEADERS.PBJ_PERMOHONAN;
  const actual=headers_(sheet_(PBJWF.SHEETS.REQUESTS));
  if(required.some(h=>!actual.includes(h))) ensureSheet_(ss_(),PBJWF.SHEETS.REQUESTS,required);
}

function upgradePemilihanV2817(){
  return withWorkflowLock_(()=>{
    const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));
    const sh=sheet_(PBJWF.SHEETS.DOC_CONFIG);
    const additions=[
      ['SURAT_PERMOHONAN','Surat Permohonan E-Purchasing',true,'ALL',10,true],
      ['SK_PPK','SK Pengangkatan PPK',true,'ALL',12,true],
      ['DPA_ANGGARAN','Dokumen DPA Anggaran',true,'ALL',14,true],
      ['SCREENSHOT_RUP','Screenshot RUP',false,'ALL',16,true]
    ];
    additions.forEach(d=>{const hit=findRow_(sh,'doc_type',d[0]);if(hit){if(d[0]==='SURAT_PERMOHONAN')updateRow_(sh,hit.row,{label:d[1]});}else appendObj_(sh,{doc_type:d[0],label:d[1],required:d[2],scope:d[3],sort:d[4],active:d[5]});});
    clearDocConfigCache_();setSetting_('workflow_version','28.17');
    // Pengiriman email dijalankan terpisah dari permintaan pengguna.
    // Tidak membuat trigger email di backend utama.
    SpreadsheetApp.flush();return 'v28.17 siap';
  });
}

function upgradePemilihanV2818(){
  return withWorkflowLock_(()=>{
    const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));
    const sh=sheet_(PBJWF.SHEETS.DOC_CONFIG);
    const additions=[
      ['SURAT_PERMOHONAN','Surat Permohonan E-Purchasing',true,'ALL',10,true],
      ['SK_PPK','SK Pengangkatan PPK',true,'ALL',12,true],
      ['DPA_ANGGARAN','Dokumen DPA Anggaran',true,'ALL',14,true],
      ['SCREENSHOT_RUP','Screenshot RUP',false,'ALL',16,true]
    ];
    additions.forEach(d=>{const hit=findRow_(sh,'doc_type',d[0]);if(hit){if(d[0]==='SURAT_PERMOHONAN')updateRow_(sh,hit.row,{label:d[1]});}else appendObj_(sh,{doc_type:d[0],label:d[1],required:d[2],scope:d[3],sort:d[4],active:d[5]});});
    clearDocConfigCache_();setSetting_('workflow_version','28.18');
    // Pengiriman email dijalankan terpisah dari permintaan pengguna.
    // Tidak membuat trigger email di backend utama.
    SpreadsheetApp.flush();return 'v28.18 siap';
  });
}

// Logo diambil dari alamat gambar publik. Tidak dikirim sebagai attachment.
const PBJ_MAIL_LOGO_URL='https://pbjkotabogor.github.io/ORBITA/assets/img/favicon.png';
const PBJ_MAIL_FROM_NAME='ORBITA PBJ KOTA BOGOR';

// Sapaan hanya untuk email notifikasi. Surat/undangan resmi tetap memakai format semula.
function isOrbitaNoticeEmail_(eventKey){
  const kind=String(eventKey||'').split(':')[0].toUpperCase();
  return !/(^|_)(UNDANGAN|SURAT_RESMI|SURAT_PERINTAH|SURAT_TUGAS)(_|$)/.test(kind);
}
function formatOrbitaNoticeBody_(eventKey,body){
  const original=String(body||'').trim();
  if(!original||!isOrbitaNoticeEmail_(eventKey))return original;
  if(/^🚀 Halo, Orbiters!/u.test(original)&&/Salam ORBITA! 🚀$/u.test(original))return original;
  const content=original
    .replace(/^Yth\.\s*Bapak\/Ibu[^\n]*\n*/i,'')
    .replace(/\n*(?:Pesan ini dikirim otomatis oleh ORBITA PBJ Kota Bogor\.|Email ini dikirim otomatis oleh (?:sistem )?ORBITA PBJ(?: Kota Bogor)?(?: dan tidak menerima balasan)?\.)\s*$/i,'')
    .trim();
  return '🚀 Halo, Orbiters!\n\n'+content+'\n\nSalam ORBITA! 🚀';
}

function mailQueue_(key,recipient,subject,body){
  recipient=String(recipient||'').trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))return false;
  const originalKey=String(key||'').trim();if(!originalKey)return false;
  const run=()=>emailEnqueueProduksi_(originalKey,recipient,subject,formatOrbitaNoticeBody_(originalKey,body));
  return PBJ_DB_LOCKED?run():withWorkflowLock_(run);
}
var PBJ_MAIL_TRIGGER_READY=false;
// Backend produksi hanya memasukkan antrean. Pengiriman dilakukan oleh Gmail B melalui Apps Script tersendiri.
function ensureMailQueueTrigger_(){return;}
function aktifkanTriggerEmailCepat(){
  return 'Pengiriman email dilakukan oleh Apps Script akun DATA ORBITA. Jalankan pasangPengirimEmailDATAORBITA() pada project pengirim.';
}
function nonaktifkanTriggerEmailBackendLama(){
  const previous=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='processPemilihanMailQueue');
  previous.forEach(t=>ScriptApp.deleteTrigger(t));
  PBJ_MAIL_TRIGGER_READY=false;
  return previous.length+' trigger pengirim lama dinonaktifkan.';
}
function attemptQueuedMailByKey_(key){
  return false; // Sender terpisah; backend ini tidak mengirim email langsung.
  const sh=sheet_(PBJWF.SHEETS.MAIL_QUEUE),hit=findRow_(sh,'event_key',key);
  if(!hit||!hit.obj)return false;
  const item=hit.obj,attempts=Number(item.attempts||0);
  if(String(item.status||'')==='SENT'||attempts>=3)return false;
  try{
    sendQueueMail_(item);
    updateRow_(sh,hit.row,{status:'SENT',attempts:attempts+1,sent_at:new Date(),last_error:''});
    return true;
  }catch(err){
    updateRow_(sh,hit.row,{status:attempts>=2?'FAILED':'PENDING',attempts:attempts+1,last_error:String(err).slice(0,400)});
    return false;
  }
}
function migrasiEmailQueueKeDataOrbita(){
  // Jalankan sekali dari editor Apps Script sesudah akun pelaksana mendapatkan akses Editor ke DATA ORBITA.
  const source=ss_().getSheetByName(PBJWF.SHEETS.MAIL_QUEUE),target=ensureEmailQueueStorage_();
  if(!source||source.getLastRow()<2)return {dipindahkan:0,keterangan:'Belum ada antrean lama.'};
  const srcH=source.getRange(1,1,1,source.getLastColumn()).getDisplayValues()[0].map(String),dstH=target.getRange(1,1,1,target.getLastColumn()).getDisplayValues()[0].map(String),srcKey=srcH.indexOf('event_key'),dstKey=dstH.indexOf('event_key');
  if(srcKey<0||dstKey<0)throw new Error('Kolom event_key tidak ditemukan.');
  const existing=new Set(),destLast=target.getLastRow();
  if(destLast>1)target.getRange(2,dstKey+1,destLast-1,1).getDisplayValues().forEach(row=>existing.add(String(row[0])));
  let added=0;
  for(let start=2;start<=source.getLastRow();start+=250){
    const len=Math.min(250,source.getLastRow()-start+1),oldRows=source.getRange(start,1,len,srcH.length).getValues(),out=[];
    oldRows.forEach(values=>{
      const key=String(values[srcKey]||'').trim();if(!key||existing.has(key))return;
      existing.add(key);const row={};srcH.forEach((k,i)=>row[k]=values[i]);
      out.push(dstH.map(k=>row[k]===undefined?'':row[k]));
    });
    if(out.length){
      const at=target.getLastRow()+1,required=at+out.length-1;
      if(required>target.getMaxRows())target.insertRowsAfter(target.getMaxRows(),required-target.getMaxRows());
      target.getRange(at,1,out.length,dstH.length).setValues(out);added+=out.length;
    }
  }
  delete PBJ_READ_CACHE[target.getName()];
  Logger.log('PBJ_EMAIL_QUEUE disalin ke DATA ORBITA: '+added+' baris. Antrean lama tidak dihapus.');
  return {dipindahkan:added,tujuan:'DATA ORBITA',catatan:'Antrean lama tetap tersimpan sebagai cadangan.'};
}
function cekEmailQueueDataOrbita(){
  const sh=ensureEmailQueueStorage_();return {spreadsheet:'DATA ORBITA',sheet:sh.getName(),baris:sh.getLastRow()-1,akses:'OK',database:sh.getParent().getId()};
}
function sendQueueMail_(item){throw new Error('Pengiriman email hanya melalui project terpisah DATA ORBITA.');}
const PBJ_MAIL_PORTAL_URL='https://pbjkotabogor.github.io/ORBITA/profil-pbj/#pengelolaan-pbj';
function mailHtmlTemplate_(subject,body,eventKey){
  const kind=String(eventKey||'').split(':')[0].toUpperCase();
  const danger=['MINI_BATAL','NEGO_BATAL','DITOLAK_KEPALA'].includes(kind),warning=['MINI_GAGAL','KAJI_PERBAIKAN','REVIU_PERBAIKAN','PERBAIKAN_REVIU'].includes(kind);
  const color=danger?'#b91c1c':warning?'#b45309':'#0776a2';
  const tag=danger?'TINDAK LANJUT PERMOHONAN':warning?'PERLU PERHATIAN PPK':'PEMBERITAHUAN PENGADAAN';
  const safeSubject=htmlEscape_(subject||'Pemberitahuan ORBITA PBJ');
  const safeBody=String(body||'').trim().split(/\n\s*\n/).map(para=>'<p style="margin:0 0 16px">'+htmlEscape_(para).replace(/\n/g,'<br>')+'</p>').join('');
  return '<div style="margin:0;padding:22px 12px;background:#f2f6fa;font-family:Arial,Helvetica,sans-serif;color:#173042">'
    +'<div style="max-width:700px;margin:0 auto;background:#ffffff;border:1px solid #dce6ee;border-radius:14px;overflow:hidden">'
    +'<div style="background:'+color+';padding:19px 24px;color:#ffffff">'
    +'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 12px 0 0;vertical-align:middle">'
    +'<img src="'+PBJ_MAIL_LOGO_URL+'" alt="Logo UKPBJ Kota Bogor" width="48" height="48" style="width:48px;height:48px;display:block;border:0;background:#fff;border-radius:11px;padding:3px">'
    +'</td><td style="vertical-align:middle"><div style="font-size:17px;line-height:1.25;font-weight:700">ORBITA PBJ KOTA BOGOR</div>'
    +'<div style="font-size:11px;letter-spacing:1.1px;margin-top:5px">'+tag+'</div></td></tr></table></div>'
    +'<div style="padding:22px 24px 8px"><div style="font-size:17px;line-height:1.45;font-weight:700;margin:0 0 20px">'+safeSubject+'</div>'
    +'<div style="font-size:14px;line-height:1.75">'+safeBody+'</div>'
    +'<div style="padding:7px 0 22px"><a href="'+PBJ_MAIL_PORTAL_URL+'" style="display:inline-block;background:#087da5;border-radius:7px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 20px">Buka ORBITA PBJ</a></div></div>'
    +'<div style="margin:4px 24px 22px;padding-top:13px;border-top:1px solid #e5ecf2;font-size:12px;line-height:1.6;color:#61788a">'
    +'Pesan ini dikirim otomatis oleh ORBITA PBJ Kota Bogor. Periksa detail permohonan melalui portal ORBITA PBJ.'
    +'</div></div></div>';
}
function processPemilihanMailQueue(){
  // Trigger lama mungkin masih terpasang: jangan mengirim dari akun backend utama.
  return 0;
  const lock=LockService.getUserLock();
  if(!lock.tryLock(250))return 0;
  try{
    const sh=sheet_(PBJWF.SHEETS.MAIL_QUEUE),h=headers_(sh),idx=h.indexOf('status');
    const lr=sh.getLastRow();if(lr<2||idx<0)return 0;
    const finder=sh.getRange(2,idx+1,lr-1,1).createTextFinder('PENDING').matchEntireCell(true);
    let count=0,cell,checked=0;const seen=new Set();
    // TextFinder menelusuri kolom status langsung di server, tanpa memuat seluruh log email.
    while(count<12&&checked<60&&(cell=finder.findNext())){
      checked++;
      const row=cell.getRow();if(seen.has(row))break;seen.add(row);
      const vals=sh.getRange(row,1,1,h.length).getValues()[0],item={};
      h.forEach((k,i)=>item[k]=normalizeCell_(vals[i]));
      if(Number(item.attempts||0)>=3){updateRow_(sh,row,{status:'FAILED'});continue;}
      const attempts=Number(item.attempts||0)+1;
      try{sendQueueMail_(item);updateRow_(sh,row,{status:'SENT',attempts,sent_at:new Date(),last_error:''});}
      catch(err){updateRow_(sh,row,{status:attempts>=3?'FAILED':'PENDING',attempts,last_error:String(err).slice(0,400)});}
      count++;
    }
    return count;
  }finally{lock.releaseLock();}
}
function bestEffortMail_(key,to,subject,body){
  try{const queued=mailQueue_(key,to,subject,body);if(queued)ensureMailQueueTrigger_();return queued;}
  catch(err){Logger.log('Notifikasi tertunda: '+String(err));return false;}
}
function ensureUserEmailSchema_(){
  const sh=sheet_(PBJWF.SHEETS.USERS);
  if(headers_(sh).indexOf('email')<0||headers_(sh).indexOf('deleted_at')<0)ensureSheet_(ss_(),PBJWF.SHEETS.USERS,PBJ_HEADERS.PBJ_USERS);
}
function requestMailMethod_(req){
  const method=String(req&&req.selection_process||'').toUpperCase();
  if(method==='NEGOSIASI')return 'Negosiasi';
  if(method==='MINI_KOMPETISI'){
    const type=String(req&&req.competition_type||'').toUpperCase();
    return 'Mini Kompetisi'+(type==='CONSTRUCTION'?' (Pekerjaan Konstruksi)':type==='NON_CONSTRUCTION'?' (Barang/Jasa Lainnya)':'');
  }
  return 'Belum ditetapkan Pokja (Kaji Ulang)';
}
function notifyAccountUsers_(req,role,eventKind,message,recipients){
  // Notifikasi akun masuk antrean; tidak menunggu kirim Gmail saat pengguna menyimpan proses.
  try{
    ensureUserEmailSchema_();
    const users=rows_(sheet_(PBJWF.SHEETS.USERS));
    const to=(recipients||users.filter(u=>u.role===role&&truthy_(u.active))).map(u=>String(u.email||'').trim().toLowerCase());
    const distinct=[...new Set(to.filter(x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)))];
    if(!distinct.length)return 0;
    ensureMailQueueTrigger_();
    // Untuk email Pokja, tampilkan tim yang mendapat penugasan di subjek dan isi.
    // Pengiriman Kepala UKPBJ / PPK tidak berubah.
    const pokjaLabel=role==='POKJA'?String(message.pokjaLabel||'').trim():'';
    const subject=requestMailSubject_(message.title,req);
    const pokjaSubject=pokjaLabel?requestMailSubject_('['+pokjaLabel+'] '+message.title,req):subject;
    const content=[...(pokjaLabel?['Ditujukan untuk: '+pokjaLabel,'']:[]),message.text,'',
      'Nomor Permohonan: '+String(req.request_id||'-'),
      'Kode RUP: '+String(req.kode_rup||'-'),
      'Metode Pemilihan: '+requestMailMethod_(req),
      'Judul Permohonan: '+requestMailTitle_(req),
      'OPD: '+String(req.opd||'-'),
      ...(message.detail?[ '',message.detail ]:[]),
      '',message.next||'Silakan periksa detail permohonan melalui ORBITA PBJ.',
      ''
    ].join('\n');
    let queued=0;
    distinct.forEach(email=>{if(mailQueue_(eventKind+':'+req.request_id+':'+email+':'+String(message.suffix||''),email,pokjaSubject,content))queued++;});
    return queued;
  }catch(err){if(typeof Logger!=='undefined')Logger.log('Antrean notifikasi akun gagal: '+String(err));return 0;}
}
// Ambil nama Pokja dari penugasan paket, BUKAN dari Pokja aktif penerima email.
// Satu akun boleh bergabung di beberapa Pokja, jadi informasi tetap mengikuti paket.
function pokjaLabelForMail_(req){
  const id=String(req&&req.assigned_pokja_id||'').trim();
  if(!id)return '';
  try{
    const match=findRow_(sheet_(PBJWF.SHEETS.POKJA),'pokja_id',id);
    const name=String(match&&match.obj&&match.obj.nama||'').trim();
    if(name)return name.toUpperCase();
  }catch(err){Logger.log('Nama Pokja belum dapat dibaca: '+String(err));}
  // Hindari email tanpa identitas apabila data nama Pokja sementara belum tersedia.
  const number=id.match(/^(?:POKJA|PKJ)[\s_-]*(\d+)$/i);
  return number?'POKJA '+number[1]:'POKJA (ID: '+id+')';
}
function notifyPokjaStatus_(req,kind,detail,suffix){
  if(!req||!String(req.assigned_pokja_id||'').trim())return;
  const messages={
    DISPOSISI:{title:'Penugasan Paket kepada Pokja',text:'Kepala UKPBJ telah menugaskan paket ini kepada Pokja melalui surat perintah.',detail:detail?'Keterangan: '+detail:'',next:'Buka ORBITA PBJ untuk melihat surat perintah, dokumen persiapan, dan mulai Kaji Ulang.'},
    PPK_KIRIM_ULANG:{title:'Tindak Lanjut PPK Diterima',text:'PPK telah mengirim kembali dokumen atau catatan perbaikan untuk diperiksa Pokja.',detail:detail?'Catatan PPK: '+detail:'',next:'Cek catatan dan dokumen terbaru di ORBITA PBJ, lalu lanjutkan Kaji Ulang atau reviu paket.'},
    PPK_DETAIL_LENGKAP:{title:'Detail Mini Kompetisi Telah Dilengkapi',text:'PPK telah melengkapi detail pemilihan dan mengirimkan paket kembali kepada Pokja.',detail:detail?'Catatan PPK: '+detail:'',next:'Cek detail produk atau pekerjaan di ORBITA PBJ, lalu lanjutkan Mini Kompetisi.'},
    ADMIN_RETURN:{title:'Permohonan Dikembalikan Admin ke Pokja',text:'Admin mengembalikan permohonan untuk diperiksa ulang oleh Pokja.',detail:detail?'Alasan: '+detail:'',next:'Buka ORBITA PBJ, periksa catatan Admin dan unggah BA Kaji Ulang untuk putaran terbaru.'}
  };
  const msg=messages[kind];if(!msg)return;
  const users=rows_(sheet_(PBJWF.SHEETS.USERS)).filter(u=>u.role==='POKJA'&&truthy_(u.active)&&!u.deleted_at&&pokjaMembershipIds_(u).includes(String(req.assigned_pokja_id)));
  if(!users.length)return; // Tidak perlu lookup nama Pokja jika tidak ada penerima.
  notifyAccountUsers_(req,'POKJA',kind,{...msg,suffix:suffix||'',pokjaLabel:pokjaLabelForMail_(req)},users);
}
// HPS asli tidak pernah ditimpa oleh realisasi. Penyesuaian hanya berlaku
// sesudah Handover PPK dan hanya jika disimpan oleh Admin, lengkap dengan audit.
// v29.04 — Tahun Anggaran bukan tanggal pemilihan. Sumber SiRUP dipilih eksplisit.
function pbjCurrentYear2904_(){let y;try{y=Number(Utilities.formatDate(new Date(),'Asia/Jakarta','yyyy'));}catch(_){y=new Date(Date.now()+7*3600000).getUTCFullYear();}return y===2027?2027:2026;}
function pbjYear2904_(raw,allowAll){
  if(raw===undefined||raw===null||raw==='')return pbjCurrentYear2904_();
  if(allowAll&&String(raw).toUpperCase()==='ALL')return 'ALL';
  const y=Number(raw);
  if(!Number.isInteger(y)||!Object.prototype.hasOwnProperty.call(PBJWF.RUP_DB_BY_YEAR,String(y)))
    throw new Error('Tahun Anggaran belum didukung. Pilih 2026 atau 2027.');
  return y;
}
function pbjRequestYear2904_(req){return Number(req&&req.year)||2026;}
// Tim lama tanpa kolom tahun tetap milik TA 2026. Tidak mengubah histori.
function pokjaYear2905_(team){return Number(team&&team.year)===2027?2027:2026;}
function assertPokjaSameYear2905_(request,team){
  if(pbjRequestYear2904_(request)!==pokjaYear2905_(team))throw new Error('Pokja TA '+pokjaYear2905_(team)+' tidak dapat menangani permohonan TA '+pbjRequestYear2904_(request)+'. Pilih Pokja dengan Tahun Anggaran yang sama.');
}
function pbjRupSheet2904_(year){
  const y=pbjYear2904_(year,false),fileId=PBJWF.RUP_DB_BY_YEAR[y];
  const sh=SpreadsheetApp.openById(fileId).getSheetByName(PBJWF.RUP_SHEET);
  if(!sh)throw new Error('DETAILPSW TA '+y+' belum tersedia.');
  return sh;
}
function rupConsumesAllocation_(r){
  return !['DRAFT','PERLU_KELENGKAPAN','DITOLAK_KEPALA','BATAL'].includes(String(r.status||''));
}
function rupHasAdminRealization_(r){
  const v=r.realisasi_admin;
  return v!==''&&v!==null&&v!==undefined&&
    Number.isSafeInteger(Number(v))&&Number(v)>0&&Boolean(String(r.realisasi_admin_at||'').trim());
}
function rupHasHandover_(r){
  if(!r||['DRAFT','BATAL','DITOLAK_KEPALA'].includes(String(r.status||'')))return false;
  if(String(r.status||'')==='SELESAI')return true;
  if(String(r.selection_process||'')==='MINI_KOMPETISI'||String(r.mini_stage||''))return String(r.mini_stage||'')==='HANDOVER';
  if(String(r.selection_process||'')==='NEGOSIASI'||String(r.nego_stage||''))return String(r.nego_stage||'')==='HANDOVER';
  return false;
}
// Pembatalan di ORBITA hanya mencatat pesanan yang SUDAH dibatalkan di INAPROC.
// PPK dan Admin tidak boleh membuka kembali pagu jika Admin sudah mengisi realisasi,
// ada permohonan selesai, atau paket belum melewati Handover Pokja.
function adminRealizationRecorded2918_(r){
  const value=r&&r.realisasi_admin;
  return (value!==null&&value!==undefined&&String(value).trim()!=='') || Boolean(String(r?.realisasi_admin_at||'').trim());
}
function ppkOrderCancelEligible2918_(r){
  return !!r&&['SIAP_PROSES_INAPROC','PROSES_INAPROC'].includes(String(r.status||''))&&
    rupHasHandover_(r)&&!adminRealizationRecorded2918_(r)&&
    !String(r.order_cancelled_at||'').trim()&&!String(r.completed_at||'').trim();
}
function ppkCancelOrder2918_(user,payload){
  requireRole_(user,['PPK','ADMIN']);
  const id=String(payload.requestId||'').trim();
  if(!/^P-[A-Za-z0-9-]{4,70}$/.test(id))throw new Error('Nomor permohonan tidak valid.');
  // Ambil dari database di bawah lock, bukan dari data browser yang mungkin sudah lama.
  const req=getRequestAuthorized_(user,id);
  // Admin dapat mencatat pembatalan untuk semua OPD; PPK hanya paket miliknya.
  if(user.role==='PPK'&&String(req.ppk_user_id)!==String(user.user_id))throw new Error('Hanya PPK pemilik permohonan yang dapat membatalkan pesanan.');
  if(!ppkOrderCancelEligible2918_(req))throw new Error('Pesanan tidak dapat dibatalkan di ORBITA: pastikan sudah Handover PPK, belum selesai, dan Admin belum mencatat realisasi. Perbarui detail paket.');
  if(payload.confirmed!==true)throw new Error('Konfirmasi bahwa seluruh pesanan terkait sudah berstatus dibatalkan di INAPROC dan belum ada pekerjaan/pembayaran yang harus direalisasikan.');
  const reference=String(payload.reference||'').trim(),reason=String(payload.reason||'').trim();
  if(reference.length<4||reference.length>250)throw new Error('Isi nomor/ID pesanan yang dibatalkan di INAPROC (4–250 karakter).');
  if(reason.length<10||reason.length>1000)throw new Error('Isi alasan pembatalan minimal 10 karakter (maksimal 1.000).');
  const exp=String(payload.expectedUpdatedAt||'').trim();
  if(exp){
    const left=new Date(req.updated_at).getTime(),right=new Date(exp).getTime();
    if(Number.isFinite(left)&&Number.isFinite(right)&&Math.abs(left-right)>1000)throw new Error('Data permohonan berubah sejak halaman dibuka. Tekan Perbarui dahulu.');
  }
  ensureRequestSchema_();
  const now=new Date(),reservedBefore=rupReservedValue_(req);
  updateRequest_(id,{status:STATUS.BATAL,order_cancelled_at:now,order_cancel_reference:reference,
    order_cancel_reason:reason,order_cancel_by:user.user_id,updated_at:now});
  audit_(user,user.role==='ADMIN'?'ADMIN_BATAL_PESANAN':'PPK_BATAL_PESANAN',id,{kodeRup:req.kode_rup,year:pbjRequestYear2904_(req),
    previousStatus:req.status,selectionProcess:requestSelectionProcess_(req),miniStage:req.mini_stage||'',
    negoStage:req.nego_stage||'',reference,reason,allocationReleased:reservedBefore,
    externalConfirmation:true});
  appendNote_(user,id,'HANDOVER_PPK','PESANAN_DIBATALKAN',(user.role==='ADMIN'?'Admin UKPBJ':'PPK')+' menyatakan seluruh pesanan terkait telah dibatalkan di INAPROC. Referensi: '+reference+'. '+reason);
  // Status BATAL tidak memesan pagu lagi. Audit, BA, dan penugasan lama dipertahankan.
  return publicRequest_(getRequest_(id));
}

function rupReservedValue_(r){
  if(rupHasHandover_(r)&&rupHasAdminRealization_(r))return Number(r.realisasi_admin);
  const hps=Number(r.hps_alokasi);
  return Number.isSafeInteger(hps)&&hps>0?hps:Math.max(0,Number(r.pagu)||0);
}
function rupAllocationTotal_(kodeRup,excludeRequestId,year){
  return rows_(sheet_(PBJWF.SHEETS.REQUESTS)).reduce((sum,r)=>{
    if(String(r.kode_rup)!==String(kodeRup)||Number(pbjRequestYear2904_(r))!==Number(year||2026)||String(r.request_id)===String(excludeRequestId||'')||!rupConsumesAllocation_(r))return sum;
    return sum+rupReservedValue_(r);
  },0);
}
function checkRupAllocation_(req){
  const allocation=Number(req.hps_alokasi)||0;
  if(!Number.isFinite(allocation)||allocation<=0)throw new Error('Isi Total HPS yang diajukan terlebih dahulu.');
  const master=lookupRup_(req.kode_rup,pbjRequestYear2904_(req)),used=rupAllocationTotal_(req.kode_rup,req.request_id,pbjRequestYear2904_(req)),left=Math.max(0,master.pagu-used);
  if(allocation>left)throw new Error('Total HPS melebihi sisa pagu RUP ('+left.toLocaleString('id-ID')+').');
  return {pagu:master.pagu,used,left};
}

function htmlEscape_(value){
  return String(value==null?'':value)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function setupPemilihanPBJ() {
  const ss = SpreadsheetApp.openById(PBJWF.DB_ID);
  Object.keys(PBJ_HEADERS).filter(name => name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name => ensureSheet_(ss, name, PBJ_HEADERS[name]));
  ensureEmailQueueStorage_();
  seedDocConfig_(ss);
  const folder = getOrCreateWorkflowFolder_();
  setSetting_('workflow_folder_id', folder.getId());
  setSetting_('setup_at', new Date().toISOString());
  SpreadsheetApp.flush();
  Logger.log('Setup selesai. Folder: ' + folder.getUrl());
}


function upgradePemilihanV272() {
  const ss=SpreadsheetApp.openById(PBJWF.DB_ID);
  Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));

  // Alur baru langsung PPK -> Kepala UKPBJ. Status lama tetap diselamatkan.
  const reqSh=sheet_(PBJWF.SHEETS.REQUESTS);
  rows_(reqSh).forEach(r=>{
    if(r.status===STATUS.DIAJUKAN) updateRequest_(r.request_id,{status:STATUS.MENUNGGU_DISPOSISI,updated_at:new Date()});
    if(r.status===STATUS.PERLU_KELENGKAPAN) updateRequest_(r.request_id,{status:STATUS.DRAFT,updated_at:new Date()});
  });

  // ID lama dibuat pendek dan tetap membawa Kode RUP, termasuk seluruh relasinya.
  migrateLegacyRequestIds_();

  // Role lama tidak dipakai lagi. Akunnya dinonaktifkan agar tidak masuk ke alur baru tanpa penetapan role.
  const userSh=sheet_(PBJWF.SHEETS.USERS);
  rows_(userSh).filter(u=>String(u.role||'')==='VERIFIKATOR_UKPBJ').forEach(u=>{
    const hit=findRow_(userSh,'user_id',u.user_id);
    if(hit) updateRow_(userSh,hit.row,{active:false,updated_at:new Date()});
  });

  setSetting_('workflow_version','27.2');
  SpreadsheetApp.flush();
  Logger.log('Upgrade V27.2 selesai.');
}

function buatAdminAwalPemilihan(username, password, nama) {
  if (!username || !password) throw new Error('Isi username dan password.');
  const ss = SpreadsheetApp.openById(PBJWF.DB_ID);
  ensureSheet_(ss, PBJWF.SHEETS.USERS, PBJ_HEADERS.PBJ_USERS);
  const existing = findRow_(sheet_(PBJWF.SHEETS.USERS), 'username', String(username).trim().toLowerCase());
  if (existing) throw new Error('Username sudah ada.');
  const salt = randomToken_().slice(0,24);
  appendObj_(sheet_(PBJWF.SHEETS.USERS), {
    user_id:id_('USR'), username:String(username).trim().toLowerCase(), password_hash:hashPassword_(password,salt), salt:salt,
    nama:String(nama||'Administrator PBJ'), role:'ADMIN', opd:'', pokja_id:'', active:true, created_at:new Date(), updated_at:new Date(), last_login:''
  });
  Logger.log('Admin awal dibuat: ' + username);
}

// Satu akun dapat menjadi anggota beberapa Pokja. Keanggotaan disimpan di PBJ_POKJA_MEMBERS;
// kolom pokja_id pada akun lama tetap dipakai untuk kompatibilitas.
function pokjaMembershipIds_(u){
  if(String(u.role||'')!=='POKJA')return [];
  const list=[];const add=id=>{id=String(id||'').trim();if(id&&!list.includes(id))list.push(id);};
  add(u.pokja_id);
  try{rows_(sheet_(PBJWF.SHEETS.MEMBERS)).forEach(m=>{if(String(m.user_id)===String(u.user_id)&&truthy_(m.active))add(m.pokja_id)});}catch(_){}
  const active=new Set(rows_(sheet_(PBJWF.SHEETS.POKJA)).filter(p=>truthy_(p.active)).map(p=>String(p.pokja_id)));
  return list.filter(id=>active.has(id));
}
function pokjaScopedUser_(u,selected){
  const ids=pokjaMembershipIds_(u),id=ids.includes(String(selected||''))?String(selected):ids[0]||'';
  return {...u,pokja_ids:ids,pokja_id:String(u.role)==='POKJA'?id:(u.pokja_id||'')};
}
// v29.14: izin Pokja dihitung dari SELURUH tim aktif yang diatur Admin.
// Menggunakan hasil autentikasi sesi, tanpa membaca PBJ_POKJA_MEMBERS tiap permohonan.
function pokjaAssignedIds2914_(user){
  if(!user||String(user.role||'')!=='POKJA')return [];
  const ids=Array.isArray(user.pokja_ids)?user.pokja_ids:(user.pokja_id?[user.pokja_id]:[]);
  return [...new Set(ids.map(id=>String(id||'').trim()).filter(Boolean))];
}
function pokjaAssignedTo2914_(user,request){
  const id=String(request&&request.assigned_pokja_id||'').trim();
  return !!id&&pokjaAssignedIds2914_(user).includes(id);
}
function pokjaRequests2914_(user,allRows){
  const ids=new Set(pokjaAssignedIds2914_(user));
  const direct=(allRows||[]).filter(r=>ids.has(String(r.assigned_pokja_id||'')));
  const linked=linkedAncestorsForPokja_(allRows,direct),seen=new Set();
  return {assigned:direct,visible:direct.concat(linked).filter(r=>{
    const id=String(r.request_id||'');if(!id||seen.has(id))return false;seen.add(id);return true;
  })};
}
function pbjRevocationKey_(id){return 'pbj_revoked_after_'+String(id||'');}
function revokeUserSessions_(userId){
  const sh=sheet_(PBJWF.SHEETS.SESSIONS),last=sh.getLastRow();
  try{scriptCache_()?.put(pbjRevocationKey_(userId),String(Date.now()),21600)}catch(_){}
  if(last<2)return;
  const keys=headers_(sh),uid=keys.indexOf('user_id')+1,act=keys.indexOf('active')+1;
  if(uid<1||act<1)return;
  const ids=sh.getRange(2,uid,last-1,1).getValues(),flags=sh.getRange(2,act,last-1,1).getValues();
  let changed=false;
  for(let i=0;i<ids.length;i++){if(String(ids[i][0])===String(userId)&&truthy_(flags[i][0])){flags[i][0]=false;changed=true}}
  if(changed){sh.getRange(2,act,last-1,1).setValues(flags);invalidateShardTable_(sh);}
}
function switchActivePokja_(user,payload){
  requireRole_(user,['POKJA']);const id=String(payload.pokjaId||'').trim(),ids=pokjaMembershipIds_(user);
  if(!ids.includes(id))throw new Error('Akun tidak terdaftar pada Pokja yang dipilih.');
  const token=String(payload.token||'');if(!headers_(sheet_(PBJWF.SHEETS.SESSIONS)).includes('selected_pokja_id'))ensureSheet_(ss_(),PBJWF.SHEETS.SESSIONS,PBJ_HEADERS.PBJ_SESSIONS);
  const hit=findRow_(sheet_(PBJWF.SHEETS.SESSIONS),'token_hash',hash_(token));
  if(!hit||!truthy_(hit.obj.active)||String(hit.obj.user_id)!==String(user.user_id))throw new Error('Sesi tidak valid. Silakan masuk kembali.');
  updateRow_(sheet_(PBJWF.SHEETS.SESSIONS),hit.row,{selected_pokja_id:id,last_seen:new Date()});
  dropSessionCache_(token);
  cacheSession_(token,pokjaScopedUser_(user,id),hit.obj.expires_at);
  audit_(user,'SWITCH_ACTIVE_POKJA','',{pokjaId:id});
  return publicUser_(pokjaScopedUser_(user,id));
}
function changeOwnPassword_(user,payload){
  const current=String(payload.currentPassword||''),next=String(payload.newPassword||'');
  if(next.length<8||next.length>128)throw new Error('Password baru minimal 8 karakter.');
  if(current===next)throw new Error('Password baru harus berbeda dari password lama.');
  const sh=sheet_(PBJWF.SHEETS.USERS),hit=findRow_(sh,'user_id',String(user.user_id||''));
  if(!hit||!truthy_(hit.obj.active)||String(hit.obj.deleted_at||''))throw new Error('Akun tidak aktif.');
  if(hashPassword_(current,hit.obj.salt)!==String(hit.obj.password_hash||''))throw new Error('Password lama tidak sesuai.');
  const salt=randomToken_().slice(0,24);
  updateRow_(sh,hit.row,{salt,password_hash:hashPassword_(next,salt),updated_at:new Date()});
  audit_(user,'CHANGE_OWN_PASSWORD','',{});revokeUserSessions_(user.user_id);
  return true;
}
function savePokjaMemberships_(userId,ids){
  const sh=ensureSheet_(ss_(),PBJWF.SHEETS.MEMBERS,PBJ_HEADERS.PBJ_POKJA_MEMBERS),existing=rows_(sh).filter(m=>String(m.user_id)===String(userId));
  const wanted=new Set(ids.map(String));
  existing.forEach(m=>{const hit=findRow_(sh,'member_id',m.member_id);if(hit)updateRow_(sh,hit.row,{active:wanted.has(String(m.pokja_id)),updated_at:new Date()});wanted.delete(String(m.pokja_id));});
  wanted.forEach(id=>appendObj_(sh,{member_id:id_('MBR'),user_id:userId,pokja_id:id,position:'ANGGOTA',active:true,created_at:new Date(),updated_at:new Date()}));
}
function sessionCacheKey_(rawToken){return 'pbj_sess_'+hash_(String(rawToken||'')).slice(0,36);}
function cacheSession_(rawToken,user,expiresAt){try{const c=scriptCache_();if(!c)return;const exp=new Date(expiresAt||0).getTime()||0;if(exp<=Date.now())return;c.put(sessionCacheKey_(rawToken),JSON.stringify({user:user,exp:exp,issuedAt:Date.now()}),30);}catch(_){}}
function dropSessionCache_(rawToken){try{scriptCache_()?.remove(sessionCacheKey_(rawToken));}catch(_){}}

function login_(payload) {
  const username = String(payload.username||'').trim().toLowerCase();
  const password = String(payload.password||'');
  if (!username || !password) throw new Error('Username dan password wajib diisi.');
  const hit = findRow_(sheet_(PBJWF.SHEETS.USERS), 'username', username);
  if (!hit || !truthy_(hit.obj.active)||String(hit.obj.deleted_at||'')) throw new Error('Akun tidak aktif atau tidak ditemukan.');
  if (String(hit.obj.role||'') === 'VERIFIKATOR_UKPBJ') throw new Error('Akun ini perlu diperbarui oleh Admin.');
  if (hashPassword_(password, hit.obj.salt) !== String(hit.obj.password_hash||'')) throw new Error('Username atau password salah.');
  const rawToken = randomToken_(),expiresAt=new Date(Date.now()+PBJWF.SESSION_HOURS*3600000);
  if(!headers_(sheet_(PBJWF.SHEETS.SESSIONS)).includes('selected_pokja_id'))ensureSheet_(ss_(),PBJWF.SHEETS.SESSIONS,PBJ_HEADERS.PBJ_SESSIONS);
  appendObj_(sheet_(PBJWF.SHEETS.SESSIONS), {token_hash:hash_(rawToken),user_id:hit.obj.user_id,expires_at:expiresAt,created_at:new Date(),last_seen:new Date(),active:true,selected_pokja_id:hit.obj.pokja_id||''});
  const scoped=pokjaScopedUser_(hit.obj,hit.obj.pokja_id);
  cacheSession_(rawToken,scoped,expiresAt);
  if(truthy_(payload.fast))return {token:rawToken,data:publicUser_(scoped),fast:true};
  updateRow_(sheet_(PBJWF.SHEETS.USERS), hit.row, {last_login:new Date()});
  audit_(hit.obj,'LOGIN','',{});
  const boot=bootstrap_(scoped,{});
  return {token:rawToken,data:publicUser_(scoped),bootstrap:boot};
}

function recordLoginMeta_(user) {
  try {
    const sh=sheet_(PBJWF.SHEETS.USERS),hit=findRow_(sh,'user_id',String(user.user_id||''));
    if(hit)updateRow_(sh,hit.row,{last_login:new Date()});
    audit_(user,'LOGIN','',{});
  } catch(_) {}
  return true;
}

function logout_(token, user) {
  dropSessionCache_(token);
  const hit = findRow_(sheet_(PBJWF.SHEETS.SESSIONS), 'token_hash', hash_(token));
  if (hit) updateRow_(sheet_(PBJWF.SHEETS.SESSIONS), hit.row, {active:false,last_seen:new Date()});
  audit_(user,'LOGOUT','',{});
  return {data:true};
}

function requireSession_(rawToken) {
  if (!rawToken) throw new Error('Sesi belum tersedia. Silakan masuk kembali.');
  try{const cached=scriptCache_()?.get(sessionCacheKey_(rawToken));if(cached){const box=JSON.parse(cached);if(box?.user&&truthy_(box.user.active)&&Number(box.exp||0)>Date.now()&&(!scriptCache_()?.get(pbjRevocationKey_(box.user.user_id))||Number(box.issuedAt||0)>Number(scriptCache_()?.get(pbjRevocationKey_(box.user.user_id))||0)))return box.user;}}catch(_){}
  const hit = findRow_(sheet_(PBJWF.SHEETS.SESSIONS), 'token_hash', hash_(rawToken));
  if (!hit || !truthy_(hit.obj.active)) throw new Error('Sesi sudah berakhir. Silakan masuk kembali.');
  const exp = new Date(hit.obj.expires_at).getTime();
  if (!exp || exp < Date.now()) { updateRow_(sheet_(PBJWF.SHEETS.SESSIONS), hit.row, {active:false}); throw new Error('Sesi sudah berakhir. Silakan masuk kembali.'); }
  const u = findRow_(sheet_(PBJWF.SHEETS.USERS), 'user_id', hit.obj.user_id);
  if (!u || !truthy_(u.obj.active)||String(u.obj.deleted_at||'')) throw new Error('Akun tidak aktif.');
  const lastSeen=new Date(hit.obj.last_seen||0).getTime();
  if(!lastSeen||Date.now()-lastSeen>5*60000)updateRow_(sheet_(PBJWF.SHEETS.SESSIONS), hit.row, {last_seen:new Date()});
  const scoped=pokjaScopedUser_(u.obj,hit.obj.selected_pokja_id);
  cacheSession_(rawToken,scoped,hit.obj.expires_at);
  return scoped;
}

function syncVersion_(){try{const c=scriptCache_(),key='orbita_prod_sync_version_v1',cached=c?.get(key);if(cached)return cached;const active=PropertiesService.getScriptProperties().getProperty('ORBITA_DB_ACTIVE_V1'),rootModified=DriveApp.getFileById(PBJWF.DB_ID).getLastUpdated().getTime(),activeModified=active?DriveApp.getFileById(active).getLastUpdated().getTime():0;const v=String(Math.max(rootModified,activeModified));c?.put(key,v,3);return v;}catch(_){return String(new Date().getTime());}}
function syncPulse_(user){return {version:syncVersion_(),serverTime:new Date().toISOString()};}

function requestOrder_(r){
  const created=new Date(r&&r.created_at||0).getTime()||0,updated=new Date(r&&r.updated_at||0).getTime()||0;
  const m=String(r&&r.request_id||'').match(/-(\d+)$/),seq=m?Number(m[1]):0;
  return [Math.max(created,updated),created,seq];
}
function latestPackagesByRup_(rows){
  const map={};(rows||[]).forEach(r=>{
    const key=[String(r.year||''),String(r.kode_rup||r.request_id||'')].join('|'),old=map[key];
    if(!old){map[key]=r;return;}
    const a=requestOrder_(r),b=requestOrder_(old);
    if(a[0]>b[0]||(a[0]===b[0]&&(a[1]>b[1]||(a[1]===b[1]&&a[2]>b[2]))))map[key]=r;
  });return Object.keys(map).map(k=>map[k]);
}

function linkedAncestorsForPokja_(allReqs,assignedReqs){
  const byId={};(allReqs||[]).forEach(r=>byId[String(r.request_id||'')]=r);
  const out=[],seen={};(assignedReqs||[]).forEach(r=>{let id=String(r.previous_request_id||''),guard=0;while(id&&guard++<10&&!seen[id]){const prev=byId[id];if(!prev)break;seen[id]=true;out.push(prev);id=String(prev.previous_request_id||'');}});
  return out;
}
function pokjaCanReadLinkedRequest_(user,req,requestRows){
  if(!req||user.role!=='POKJA')return false;
  const rows=requestRows||rows_(sheet_(PBJWF.SHEETS.REQUESTS)),byId={};rows.forEach(r=>byId[String(r.request_id||'')]=r);
  const target=String(req.request_id||'');
  return rows.some(r=>{if(!pokjaAssignedTo2914_(user,r))return false;let id=String(r.previous_request_id||''),guard=0,seen={};while(id&&guard++<10&&!seen[id]){if(id===target)return true;seen[id]=true;const p=byId[id];if(!p)break;id=String(p.previous_request_id||'');}return false;});
}

// v28.67: Setelah seluruh transaksi terverifikasi selesai, status final disimpan SEKALI
// pada baris permohonan aslinya. Bootstrap berikutnya tidak membaca Report lagi
// untuk paket tersebut; Report tetap dibaca saat detail paket dibuka secara sengaja.
// Jangan mengubah status hanya karena Report kosong, bermasalah, atau belum lengkap.
function reportNeedsSync_(r){return r.status!==STATUS.SELESAI&&reportEligible_(r);}
function persistConfirmedCompleted_(stored,calculated){
  const byId=Object.create(null);
  (stored||[]).forEach(r=>{if(r.request_id)byId[String(r.request_id)]=r;});
  const candidates=(calculated||[]).filter(r=>{
    const old=byId[String(r.request_id)],p=r.inaproc_progress;
    return old&&reportNeedsSync_(old)&&r.status===STATUS.SELESAI&&
      p?.state==='ready'&&Number(p.count)>0&&Number(p.completed)===Number(p.count);
  }).slice(0,4); // maksimal empat write saat satu sinkronisasi, sisanya pada sinkron berikutnya
  if(!candidates.length)return 0;
  let lock=null,locked=false,count=0;
  try{
    lock=LockService.getScriptLock();
    locked=lock.tryLock(50); // login/upload tidak menunggu proses penguncian status
    if(!locked)return 0;
    PBJ_DB_LOCKED=true;
    const table=sheet_(PBJWF.SHEETS.REQUESTS);
    for(const r of candidates){
      const hit=findRow_(table,'request_id',String(r.request_id));
      if(!hit||!reportNeedsSync_(hit.obj))continue;
      if(String(hit.obj.kode_rup)!==String(r.kode_rup)||String(hit.obj.opd)!==String(r.opd)||String(hit.obj.year)!==String(r.year))continue;
      const now=new Date();
      updateRow_(table,hit.row,{status:STATUS.SELESAI,completed_at:now,updated_at:now});
      // Satu catatan riwayat untuk menunjukkan dasar perubahan otomatis.
      try{audit_({user_id:'SYSTEM',role:'SYSTEM'},'AUTO_INAPROC_SELESAI',r.request_id,{sumber:'Report',transaksi:Number(r.inaproc_progress.count),selesai:Number(r.inaproc_progress.completed)});}catch(err){Logger.log('Audit otomatis belum tercatat: '+String(err));}
      count++;
    }
  }catch(error){Logger.log('Pencatatan status selesai akan dicoba lagi: '+String(error));}
  finally{if(locked){PBJ_DB_LOCKED=false;lock.releaseLock();}}
  return count;
}

// Status posisi paket adalah status proses sesungguhnya. Handover hanya
// menghentikan beban aktif Pokja (lihat listPokjaCapacity_), bukan berarti
// transaksi INAPROC / proses pemilihan seluruhnya sudah SELESAI.
function pokjaRingkasanStatus_(r){return r.status;}
function pokjaRingkasanCounts_(rows){
  const counts={};
  (rows||[]).forEach(r=>{
    const status=pokjaRingkasanStatus_(r);
    counts[status]=(counts[status]||0)+1;
  });
  return counts;
}
function pokjaRingkasanFilter_(rows,status){
  const groups={
    GROUP_DRAFT:[STATUS.DRAFT,STATUS.PERLU_KELENGKAPAN],
    GROUP_PENDING:[STATUS.DIAJUKAN,STATUS.MENUNGGU_DISPOSISI],
    GROUP_REVIEW:[STATUS.DITUGASKAN_POKJA,STATUS.REVIU_POKJA,STATUS.REVIU_ULANG,STATUS.PERLU_PERBAIKAN_PPK,STATUS.PERLU_DETAIL_PPK],
    GROUP_INAPROC:[STATUS.SIAP_INAPROC,STATUS.PROSES_INAPROC],
    GROUP_ONGOING:[STATUS.DIAJUKAN,STATUS.MENUNGGU_DISPOSISI,STATUS.DITUGASKAN_POKJA,STATUS.REVIU_POKJA,STATUS.REVIU_ULANG,STATUS.PERLU_PERBAIKAN_PPK,STATUS.PERLU_DETAIL_PPK,STATUS.SIAP_INAPROC,STATUS.PROSES_INAPROC],
    GROUP_CLOSED:[STATUS.DITOLAK_KEPALA,STATUS.BATAL]
  };
  const selected=groups[status]||[status];
  return (rows||[]).filter(r=>selected.includes(pokjaRingkasanStatus_(r)));
}

function bootstrap_(user, payload) {
  // v29.11: sinkron daftar ringan untuk semua role; Perbarui manual tetap membaca Report.
  // fastPokja dipertahankan untuk frontend v29.10 selama transisi deployment.
  if(payload&&(payload.fastList===true||(user.role==='POKJA'&&payload.fastPokja===true)))return bootstrapFast_(user,payload);
  const year=pbjYear2904_(payload&&payload.year!==undefined?payload.year:'ALL',true);
  const stored=rows_(sheet_(PBJWF.SHEETS.REQUESTS)).filter(r=>year==='ALL'||pbjRequestYear2904_(r)===year);
  // Paket dengan status SELESAI sudah final, tidak perlu dicocokkan ulang setiap refresh.
  const report=stored.some(reportNeedsSync_)?readInaprocReport_():null;
  const allReqs=stored.map(r=>r.status===STATUS.SELESAI?r:requestWithReport_(r,report));
  if(report?.state==='ready')persistConfirmedCompleted_(stored,allReqs);
  let reqs=user.role==='KEPALA_UKPBJ'?allReqs.filter(r=>!['DRAFT','PERLU_KELENGKAPAN'].includes(String(r.status||''))):allReqs,packageSource=reqs;
  if(user.role==='PPK'){reqs=allReqs.filter(r=>String(r.ppk_user_id)===String(user.user_id));packageSource=reqs;}
  if(user.role==='POKJA'){const scope=pokjaRequests2914_(user,allReqs);reqs=scope.visible;packageSource=scope.assigned;}
  const packageReqs=packageSource,counts=pokjaRingkasanCounts_(packageReqs);
  let list=reqs.slice();
  const status=String(payload && payload.status || '').trim();
  const search=String(payload && payload.search || '').trim().toLowerCase();
  if(status)list=pokjaRingkasanFilter_(list,status);
  if(search)list=list.filter(x=>[x.request_id,x.kode_rup,x.judul_permohonan,x.nama_paket,x.opd,x.status].join(' ').toLowerCase().indexOf(search)>=0);
  if(['ADMIN','POKJA','KEPALA_UKPBJ'].includes(user.role)&&String(payload&&payload.opd||'').trim()){const opdFilter=norm_(payload.opd);list=list.filter(r=>norm_(r.opd).includes(opdFilter));}
  // Filter Pokja khusus Admin/Kepala memakai ID penugasan asli, bukan nama atau index baris.
  if(['ADMIN','KEPALA_UKPBJ'].includes(user.role)&&String(payload&&payload.pokja||'').trim()){
    const pokjaId=String(payload.pokja).trim();
    list=list.filter(r=>String(r.assigned_pokja_id||'')===pokjaId);
  }
  list.sort((a,b)=>new Date(b.updated_at||0)-new Date(a.updated_at||0));
  const readState=safeRequestReadState_(user);
  const dashboard={user:publicUser_(user),year:year,counts:counts,total:packageReqs.length,pokja:listPokjaCapacity_(allReqs,year),updatedAt:new Date().toISOString()};
  // Bootstrap awal tetap dibatasi 500 untuk loading cepat. Pilihan "Semua"
  // meminta seluruh hasil secara eksplisit, tanpa batas 500 pada respons itu.
  const listLimit=payload&&payload.includeAll===true?list.length:500;
  const result={user:publicUser_(user),dashboard:dashboard,requests:list.slice(0,listLimit).map(r=>({...publicRequest_(r),attention:requestAttention_(r,readState)})),updatedAt:dashboard.updatedAt,syncVersion:syncVersion_()};
  // Tidak ada lagi snapshot SELESAI yang habis setelah 360 detik.
  // bootstrapFast membaca status final langsung dari data permohonan.

  const activeId=String(payload&&payload.detailRequestId||'');
  if(activeId){const active=reqs.find(r=>String(r.request_id)===activeId);if(active&&(String(active.updated_at||'')!==String(payload.detailUpdatedAt||'')||String(active.inaproc_version||'')!==String(payload.detailInaprocVersion||'')))result.detail=requestDetail_(user,activeId,false,report);}
  return result;
}


// v29.02: bootstrap cepat memakai penetapan Admin yang tersimpan, bukan Report harian.
// Snapshot tidak dianggap bukti transaksi selesai; status baru hanya PROSES_INAPROC.
function requestWithSavedBindings_(req, snapshot){
  if(!reportEligible_(req)||req.status===STATUS.SELESAI)return req;
  const selected=(snapshot.bindingByRequest||{})[String(req.request_id||'')]||[];
  if(!selected.length)return req;
  const progress=inaprocProgress_(req,snapshot,false);
  return {...req,status:STATUS.PROSES_INAPROC,inaproc_progress:progress,inaproc_version:progress.version};
}
// Per akun, satu cap waktu awal dan satu penanda terakhir per permohonan.
// Pembaruan tidak bergantung pada localStorage, sehingga tetap konsisten antarperangkat.
function requestReadSheet_(){
  const db=ss_();return db.getSheetByName(PBJWF.SHEETS.REQUEST_READS)||ensureSheet_(db,PBJWF.SHEETS.REQUEST_READS,PBJ_HEADERS.PBJ_PERMOHONAN_BACA);
}
function requestReadCacheKey_(id){return 'orbita_req_read_v2902_'+hash_(String(id)).slice(0,28);}
function requestReadState_(user){
  const id=String(user.user_id||''),key=requestReadCacheKey_(id);
  try{const cached=scriptCache_()?.get(key);if(cached){const result=JSON.parse(cached);if(result&&result.seen&&result.baseline)return result;}}catch(_){}
  const sh=requestReadSheet_();
  let entries=rows_(sh).filter(r=>String(r.user_id||'')===id);
  let baseline=entries.find(r=>String(r.request_id||'')==='__MULAI__');
  if(!baseline){
    // Pertama kali fitur aktif, data lama tidak ditandai baru secara massal.
    withWorkflowLock_(()=>{
      const fresh=rows_(sh).filter(r=>String(r.user_id||'')===id);
      if(!fresh.some(r=>String(r.request_id||'')==='__MULAI__'))appendObj_(sh,{user_id:id,request_id:'__MULAI__',seen_version:new Date(),seen_at:new Date()});
    });
    entries=rows_(sh).filter(r=>String(r.user_id||'')===id);
    baseline=entries.find(r=>String(r.request_id||'')==='__MULAI__');
  }
  const seen=Object.create(null);
  entries.forEach(r=>{if(r.request_id!=='__MULAI__')seen[String(r.request_id)]=Date.parse(r.seen_version||0)||0;});
  const result={baseline:Date.parse(baseline?.seen_version||0)||Date.now(),seen};
  try{scriptCache_()?.put(key,JSON.stringify(result),18);}catch(_){}
  return result;
}
function safeRequestReadState_(user){
  try{return requestReadState_(user);}catch(error){
    if(typeof Logger!=='undefined')Logger.log('Penanda baca belum dapat dimuat: '+String(error));
    return {baseline:Date.now(),seen:Object.create(null)};
  }
}
function requestAttention_(r,read){
  const id=String(r.request_id||''),updated=Date.parse(r.updated_at||r.created_at||0)||0;
  const last=Object.prototype.hasOwnProperty.call(read.seen,id)?read.seen[id]:read.baseline;
  if(!updated||updated<=last)return '';
  const created=Date.parse(r.created_at||0)||0;
  return !Object.prototype.hasOwnProperty.call(read.seen,id)&&created>read.baseline?'BARU':'UPDATE';
}
function markRequestSeen_(user,payload){
  const id=String(payload.requestId||'').trim();
  if(!id||id.length>120)throw new Error('Nomor permohonan tidak valid.');
  const req=getRequestAuthorized_(user,id);
  const actual=Date.parse(req.updated_at||req.created_at||0)||0;
  const supplied=Date.parse(payload.seenVersion||0)||0;
  // Jangan mencatat pembaruan yang terjadi setelah detail dibuka sebagai sudah dibaca.
  const value=supplied&&supplied<=actual?supplied:actual;
  if(!value)throw new Error('Waktu pembaruan tidak tersedia.');
  const sh=requestReadSheet_(),uid=String(user.user_id||'');
  const matches=rows_(sh).filter(r=>String(r.user_id||'')===uid&&String(r.request_id||'')===id);
  const prior=matches[0],old=Date.parse(prior?.seen_version||0)||0;
  if(value>old){
    // Kunci gabungan user_id + request_id dicek, sehingga tidak menimpa pembaca lain.
    const rows=sh.getDataRange().getValues(),header=rows[0].map(String),ui=header.indexOf('user_id'),ri=header.indexOf('request_id');
    const position=rows.findIndex((row,i)=>i>0&&String(row[ui])===uid&&String(row[ri])===id);
    if(position>0)updateRow_(sh,position+1,{seen_version:new Date(value),seen_at:new Date()});
    else appendObj_(sh,{user_id:uid,request_id:id,seen_version:new Date(value),seen_at:new Date()});
  }
  try{scriptCache_()?.remove(requestReadCacheKey_(uid));}catch(_){}
  return {requestId:id,seenVersion:new Date(value).toISOString()};
}

// Daftar semua role: tidak membawa JSON produk/konstruksi/kualifikasi berukuran besar.
// Rincian lengkap tetap tersedia lewat requestDetail_ (termasuk editor draft PPK).
function publicRequestListPokja2910_(r){
  const item=publicRequest_(r);
  delete item.product_details_json;
  delete item.construction_details_json;
  delete item.qualification_json;
  delete item.payment_terms_note;
  return item;
}
function bootstrapFast_(user,payload) {
  const year=pbjYear2904_(payload&&payload.year!==undefined?payload.year:'ALL',true);
  const raw=rows_(sheet_(PBJWF.SHEETS.REQUESTS)).filter(r=>year==='ALL'||pbjRequestYear2904_(r)===year);
  // Sudah terverifikasi? Status SELESAI permanen di baris asal, tanpa cache TTL.
  const hasInaproc=raw.some(reportNeedsSync_);
  let bindings=[];
  if(hasInaproc)try{bindings=reportBindingRecords_();}catch(error){
    // Pemetaan tidak tersedia: tampilkan data permohonan, bukan menggagalkan login.
    if(typeof Logger!=='undefined')Logger.log('Bootstrap cepat: penetapan belum terbaca: '+String(error));
  }
  const savedSource={state:'unavailable',message:'Status terbaru menunggu sinkronisasi Report',bindingRecords:bindings,bindingByRequest:reportBindingIndex_(bindings),bindings:reportBindings_(bindings),index:{}};
  const stored=hasInaproc?raw.map(r=>requestWithSavedBindings_(r,savedSource)):raw;
  let reqs=user.role==='KEPALA_UKPBJ'?stored.filter(r=>!['DRAFT','PERLU_KELENGKAPAN'].includes(String(r.status||''))):stored,packageSource=reqs;
  if(user.role==='PPK'){reqs=stored.filter(r=>String(r.ppk_user_id)===String(user.user_id));packageSource=reqs;}
  if(user.role==='POKJA'){const scope=pokjaRequests2914_(user,stored);reqs=scope.visible;packageSource=scope.assigned;}
  const packageReqs=packageSource,counts=pokjaRingkasanCounts_(packageReqs);
  let list=reqs.slice();
  const status=String(payload&&payload.status||'').trim(),search=String(payload&&payload.search||'').trim().toLowerCase();
  if(status)list=pokjaRingkasanFilter_(list,status);
  if(search)list=list.filter(x=>[x.request_id,x.kode_rup,x.judul_permohonan,x.nama_paket,x.opd,x.status].join(' ').toLowerCase().indexOf(search)>=0);
  if(['ADMIN','POKJA','KEPALA_UKPBJ'].includes(user.role)&&String(payload&&payload.opd||'').trim()){const opdFilter=norm_(payload.opd);list=list.filter(r=>norm_(r.opd).includes(opdFilter));}
  // Filter Pokja khusus Admin/Kepala memakai ID penugasan asli, bukan nama atau index baris.
  if(['ADMIN','KEPALA_UKPBJ'].includes(user.role)&&String(payload&&payload.pokja||'').trim()){
    const pokjaId=String(payload.pokja).trim();
    list=list.filter(r=>String(r.assigned_pokja_id||'')===pokjaId);
  }
  list.sort((a,b)=>new Date(b.updated_at||0)-new Date(a.updated_at||0));
  const readState=safeRequestReadState_(user);
  const listLimit=payload&&payload.includeAll===true?list.length:500;
  const listResult=list.slice(0,listLimit).map(r=>({...publicRequestListPokja2910_(r),attention:requestAttention_(r,readState)}));
  // Filter daftar tidak membutuhkan pemetaan kapasitas Pokja ataupun agregasi dashboard.
  if(payload&&payload.listOnly===true)return {requests:listResult};
  const pokja=user.role==='PPK'?[]:listPokjaCapacity_(stored,year),updatedAt=new Date().toISOString();
  return {user:publicUser_(user),dashboard:{user:publicUser_(user),year:year,counts:counts,total:packageReqs.length,pokja:pokja,updatedAt:updatedAt},requests:listResult,updatedAt:updatedAt,syncVersion:'',fast:true};
}

function productCategoryPublicRow_(r,includeCategory){
  const out={
    id:String(r.category_id||''),level1:String(r.level_1||''),level2:String(r.level_2||''),level3:String(r.level_3||''),
    path:String(r.path||''),productType:String(r.product_type||''),productSubType:String(r.product_sub_type||'')
  };
  if(includeCategory)out.category=String(r.kelompok||'').trim();
  return out;
}

function listProductCategories_(user,payload){
  const sh=sheet_(PBJWF.SHEETS.PRODUCT_CATEGORIES),all=rows_(sh).filter(r=>truthy_(r.aktif));
  const category=String(payload&&payload.category||'').trim();
  if(!category){
    const groups={};
    all.forEach(r=>{const name=String(r.kelompok||'').trim();if(!name)return;const sort=Number(r.urutan)||999999;if(!groups[name]||sort<groups[name])groups[name]=sort;});
    const orderedGroups=Object.keys(groups).sort((a,b)=>groups[a]-groups[b]||a.localeCompare(b,'id'));
    if(payload&&payload.includeAll){
      const ordered=all.slice().sort((a,b)=>{
        const ak=String(a.kelompok||''),bk=String(b.kelompok||'');
        const ag=orderedGroups.indexOf(ak),bg=orderedGroups.indexOf(bk);
        return ag-bg||(Number(a.urutan)||999999)-(Number(b.urutan)||999999);
      });
      return {groups:orderedGroups,rows:ordered.map(r=>productCategoryPublicRow_(r,true))};
    }
    return {groups:orderedGroups};
  }
  const rows=all.filter(r=>String(r.kelompok||'').trim()===category).sort((a,b)=>(Number(a.urutan)||999999)-(Number(b.urutan)||999999));
  return {category:category,rows:rows.map(r=>productCategoryPublicRow_(r,false))};
}

let PBJ_CONSTRUCTION_CATEGORY_CACHE=null;
function listConstructionCategories_(user,payload){
  const now=Date.now();
  if(PBJ_CONSTRUCTION_CATEGORY_CACHE&&now-PBJ_CONSTRUCTION_CATEGORY_CACHE.at<5*60*1000)return PBJ_CONSTRUCTION_CATEGORY_CACHE.data;
  const sh=sheet_(PBJWF.SHEETS.CONSTRUCTION_CATEGORIES);
  const all=rows_(sh).filter(r=>truthy_(r.aktif)).sort((a,b)=>(Number(a.urutan)||999999)-(Number(b.urutan)||999999));
  const rows=all.map(r=>({
    id:String(r.category_id||''),level1:String(r.level_1||''),level2:String(r.level_2||''),level3:String(r.level_3||''),
    path:String(r.path||[r.level_1,r.level_2,r.level_3].filter(Boolean).join(' > ')),
    productType:String(r.product_type||''),productSubType:String(r.product_sub_type||'')
  }));
  const data={rows:rows};
  PBJ_CONSTRUCTION_CATEGORY_CACHE={at:now,data:data};
  return data;
}

function rowsByCategoryIdFast_(sheetName,categoryId,maxCols){
  const id=String(categoryId||'').trim();if(!id)return[];
  const ss=ss_(),sh=ss.getSheetByName(sheetName);if(!sh||sh.getLastRow()<2)return[];
  const hits=sh.getRange(2,1,sh.getLastRow()-1,1).createTextFinder(id).matchEntireCell(true).findAll();
  if(!hits.length)return[];
  const rowNums=hits.map(r=>r.getRow()).sort((a,b)=>a-b),start=rowNums[0],end=rowNums[rowNums.length-1];
  const values=sh.getRange(start,1,end-start+1,Math.min(maxCols||sh.getLastColumn(),sh.getLastColumn())).getDisplayValues();
  return values.filter(r=>String(r[0]||'').trim()===id);
}

function getCategoryReference_(user,payload){
  const categoryId=String(payload&&payload.categoryId||'').trim();if(!categoryId)return {categoryId:'',kbliText:'',kbli:[]};
  const cache=CacheService.getScriptCache(),cacheKey='orbita_prod_cat_ref_v2790_'+categoryId;
  try{const hit=cache.get(cacheKey);if(hit)return JSON.parse(hit)}catch(_){}
  const rows=rowsByCategoryIdFast_(PBJWF.SHEETS.CATEGORY_KBLI,categoryId,7);
  const items=rows.filter(r=>truthy_(r[5])).sort((a,b)=>(Number(a[6])||999999)-(Number(b[6])||999999)).map(r=>({code:String(r[3]||'').trim(),version:String(r[4]||'').trim()})).filter(x=>x.code);
  const out={categoryId:categoryId,kbli:items,kbliText:items.map(x=>`KBLI ${x.version||'-'} - ${x.code}`).join(' / ')};
  try{cache.put(cacheKey,JSON.stringify(out),21600)}catch(_){}
  return out;
}

function upgradePemilihanV2790(){
  return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));setSetting_('workflow_version','27.90');SpreadsheetApp.flush();Logger.log('Versi 27.90 siap. Master KBLI menggunakan sheet PBJ_KATEGORI_KBLI dengan lookup per kategori dan cache.');return {ok:true};});
}

function upgradePemilihanV2784(){
  return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));setSetting_('workflow_version','27.84');SpreadsheetApp.flush();Logger.log('Versi 27.84 siap. Master kategori dibaca dari sheet PBJ_KATEGORI_PRODUK.');return {ok:true};});
}

function upgradePemilihanV2785(){
  return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));setSetting_('workflow_version','27.85');SpreadsheetApp.flush();Logger.log('Versi 27.85 siap. Master kategori dimuat sekaligus saat form dibuka agar Detail Produk lebih cepat.');return {ok:true};});
}

function upgradePemilihanV2786(){
  return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));setSetting_('workflow_version','27.86');SpreadsheetApp.flush();Logger.log('Versi 27.86 siap. Form Pekerjaan Konstruksi aktif dan kategori dibaca dari sheet PBJ_KATEGORI_KONSTRUKSI.');return {ok:true};});
}

function upgradePemilihanV2787(){
  return withWorkflowLock_(()=>{const ss=ss_();Object.keys(PBJ_HEADERS).filter(name=>name!==PBJWF.SHEETS.MAIL_QUEUE).forEach(name=>ensureSheet_(ss,name,PBJ_HEADERS[name]));setSetting_('workflow_version','27.87');SpreadsheetApp.flush();Logger.log('Versi 27.87 siap. Kategori konstruksi memakai pemilih bertingkat dan draft PPK dapat dihapus.');return {ok:true};});
}

function dashboard_(user) { return bootstrap_(user,{}).dashboard; }
// Daftar PPK hanya dari OPD akun yang sedang masuk. Data lama dipakai ulang;
// tidak membuat sheet maupun request tambahan. Dipanggil saat popup dibuka saja.
function listPpkHistory_(user){
  requireRole_(user,['PPK']);
  const opd=norm_(user.opd||'');
  if(!opd)return {items:[]};
  const requests=rows_(sheet_(PBJWF.SHEETS.REQUESTS));
  const seen={},items=[];
  requests.filter(r=>norm_(r.opd||'')===opd && (r.submitted_at||!['DRAFT','PERLU_KELENGKAPAN'].includes(String(r.status||''))))
    .sort((a,b)=>new Date(b.submitted_at||b.updated_at||b.created_at||0)-new Date(a.submitted_at||a.updated_at||a.created_at||0))
    .forEach(r=>{
      if(items.length>=60)return;
      const name=String(r.ppk_nama||'').trim(),email=String(r.ppk_email||'').trim();
      if((name.match(/\p{L}/gu)||[]).length<3||!/^\S+@\S+\.\S+$/.test(email))return;
      const key=norm_(name);if(seen[key])return;seen[key]=true;
      items.push({name:name,email:email});
    });
  return {items:items};
}
function listRequests_(user,payload) {
  // v29.11: daftar/filter semua role hanya memerlukan status permohonan dan binding Admin.
  // Report INAPROC dibaca saat detail atau Perbarui manual, bukan tiap filter.
  return bootstrapFast_(user,{...(payload||{}),listOnly:true}).requests;
}

function visibleRequests_(user) {
  const allRows = rows_(sheet_(PBJWF.SHEETS.REQUESTS));
  const rows=user.role==='KEPALA_UKPBJ'?allRows.filter(r=>!['DRAFT','PERLU_KELENGKAPAN'].includes(String(r.status||''))):allRows;
  if (user.role === 'PPK') return rows.filter(r => String(r.ppk_user_id) === String(user.user_id));
  if (user.role === 'POKJA') return pokjaRequests2914_(user,rows).visible;
  return rows;
}

function canSeeOrder_(user){return ['ADMIN','KEPALA_UKPBJ','POKJA','PENGAWAS'].includes(user.role);}
function visibleDetail_(user,detail){
  if(canSeeOrder_(user))return detail;
  const orderIds=new Set(detail.docs.filter(d=>d.doc_type==='SURAT_PERINTAH_POKJA').map(d=>d.doc_id));
  const docs=detail.docs.filter(d=>d.doc_type!=='SURAT_PERINTAH_POKJA');
  const reviews=(detail.reviews||[]).filter(r=>r.doc_type!=='SURAT_PERINTAH_POKJA'&&!orderIds.has(r.doc_id));
  const audit=detail.audit.filter(a=>{try{return JSON.parse(a.detail_json||'{}').docType!=='SURAT_PERINTAH_POKJA';}catch(_){return a.action!=='UPLOAD_DOCUMENT';}}).map(a=>{
    if(a.action!=='ASSIGN_POKJA')return a;
    let q={};try{q=JSON.parse(a.detail_json||'{}');}catch(_){}
    return {...a,detail_json:JSON.stringify({pokjaId:q.pokjaId,pokjaName:q.pokjaName,sopStartedAt:q.sopStartedAt})};
  });
  return {...detail,docs:docs,reviews:reviews,audit:audit};
}

function canReadLinkedRequest_(user,req){
  if(!req)return false;
  if(user.role==='PPK')return String(req.ppk_user_id||'')===String(user.user_id||'');
  if(user.role==='POKJA')return pokjaAssignedTo2914_(user,req)||pokjaCanReadLinkedRequest_(user,req);
  return true;
}

function previousRequestHistory_(user,req,requestRows,auditRows){
  const out=[],seen={};let previousId=String(req.previous_request_id||''),guard=0;
  while(previousId&&guard++<10&&!seen[previousId]){
    seen[previousId]=true;
    const previous=(requestRows||[]).find(x=>String(x.request_id)===previousId);
    if(!previous||!canReadLinkedRequest_(user,previous))break;
    const previousAudit=(auditRows||[]).filter(x=>String(x.request_id)===previousId).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
    const safeAudit=visibleDetail_(user,{docs:[],reviews:[],audit:previousAudit}).audit;
    out.push({request:publicRequest_(previous),audit:safeAudit});
    previousId=String(previous.previous_request_id||'');
  }
  return out.reverse();
}

// v28.94: diagnostik HPS aman saat sel Date tidak valid. Pembacaan sel tunggal
// digunakan hanya bila hasil baris bernilai nol/tidak valid. Saat tetap gagal,
// Admin dapat memakai inspectRequestHps untuk melihat apa yang dibaca Apps Script.
// Semua fungsi ini READ-ONLY. Tidak menulis ke Sheet, audit, atau cache.
function hpsAngkaPositif2893_(v){
  if(typeof v==='number')return Number.isSafeInteger(v)&&v>0?v:null;
  if(typeof v!=='string')return null;
  let t=v.trim().replace(/[\u00a0\u202f]/g,'');
  if(/^\d{1,3}(?:\.\d{3})+$/.test(t))t=t.replace(/\./g,'');
  // Terima hanya bilangan bulat positif; jangan tebakan nilai dari pagu.
  if(!/^\d+$/.test(t))return null;
  const n=Number(t);return Number.isSafeInteger(n)&&n>0?n:null;
}
function hpsStr2893_(v){
  if(v===null)return 'null';
  if(v===undefined)return 'undefined';
  // getValues() bisa menghasilkan Date yang tidak valid dari sel berformat tanggal.
  // Jangan biarkan diagnostik pembacaan HPS gagal karena toISOString().
  if(v instanceof Date){
    const t=v.getTime();
    return Number.isFinite(t)?v.toISOString():'INVALID_DATE';
  }
  try{return String(v).slice(0,80);}
  catch(_){return '[NILAI_TIDAK_BISA_DITAMPILKAN]';}
}
function hpsReadPhysical2893_(user,id,diagnostic){
  const authorized=getRequestHitAuthorized_(user,id);
  const root=sheet_(PBJWF.SHEETS.REQUESTS);
  const target=pbjResolveRow_(root,authorized.row).sheet;
  const lastCol=target.getLastColumn();
  const header=target.getRange(1,1,1,lastCol).getDisplayValues()[0].map(x=>String(x||'').trim());
  const idCol=header.indexOf('request_id'),hpsCol=header.indexOf('hps_alokasi'),timeCol=header.indexOf('updated_at');
  if(idCol<0||hpsCol<0)throw new Error('Header ID/HPS tidak ditemukan pada sheet permohonan.');
  if(header.indexOf('request_id',idCol+1)>=0||header.indexOf('hps_alokasi',hpsCol+1)>=0)
    throw new Error('Header request_id atau hps_alokasi ganda. Periksa Sheet.');
  const lastRow=target.getLastRow();if(lastRow<2)throw new Error('Sheet permohonan kosong.');
  const found=target.getRange(2,idCol+1,lastRow-1,1)
    .createTextFinder(id).matchEntireCell(true).findNext();
  if(!found)throw new Error('Paket '+id+' tidak ditemukan pada sheet fisiknya.');
  const row=found.getRow();
  const read=target.getRange(row,1,1,lastCol).getValues()[0];
  if(String(read[idCol]||'').trim()!==id)throw new Error('ID paket pada baris fisik tidak cocok.');
  const rowRaw=read[hpsCol];
  let amount=hpsAngkaPositif2893_(rowRaw),source='baris';
  let directRaw,displayRaw,freshRaw,freshDisplay;
  // Pembacaan tambahan dilakukan hanya bila nilai baris 0/kosong, atau saat
  // Admin secara eksplisit menjalankan diagnostik.
  if(amount===null||diagnostic){
    const cell=target.getRange(row,hpsCol+1);
    directRaw=cell.getValue();displayRaw=cell.getDisplayValue();
    if(amount===null){
      amount=hpsAngkaPositif2893_(directRaw)||hpsAngkaPositif2893_(displayRaw);
      if(amount!==null)source='sel langsung';
    }
  }
  if(amount===null||diagnostic){
    // Buka kembali objek spreadsheet sumber untuk membedakan referensi object
    // yang stale dari isi sel aktual. Fail CLOSED jika ID pada baris berbeda.
    const reopened=SpreadsheetApp.openById(target.getParent().getId()).getSheetByName(target.getName());
    if(!reopened)throw new Error('Sheet fisik tidak ditemukan saat dibuka ulang.');
    const idAgain=String(reopened.getRange(row,idCol+1).getDisplayValue()||'').trim();
    if(idAgain!==id)throw new Error('ID paket berubah saat pembacaan ulang. Ulangi pemeriksaan.');
    const cell=reopened.getRange(row,hpsCol+1);
    freshRaw=cell.getValue();freshDisplay=cell.getDisplayValue();
    if(amount===null){
      amount=hpsAngkaPositif2893_(freshRaw)||hpsAngkaPositif2893_(freshDisplay);
      if(amount!==null)source='dibuka ulang';
    }
  }
  const diag={request_id:id,spreadsheet_id:target.getParent().getId(),sheet:target.getName(),row:row,
    column:hpsCol+1,column_name:'hps_alokasi',source:source,
    row_value:hpsStr2893_(rowRaw),row_type:typeof rowRaw,
    direct_value:hpsStr2893_(directRaw),direct_type:typeof directRaw,
    direct_display:hpsStr2893_(displayRaw),
    reopened_value:hpsStr2893_(freshRaw),reopened_display:hpsStr2893_(freshDisplay),
    positive_value:amount,header_id_column:idCol+1,
    id_at_row:String(read[idCol]||'').trim()};
  return {amount:amount,diagnostic:diag,updated_at:timeCol<0?String(authorized.obj.updated_at||''):
    String(normalizeCell_(read[timeCol])||'')};
}
function verifyRequestHpsFresh2893_(user,payload){
  const supplied=Array.isArray(payload.requestIds)?payload.requestIds:[payload.requestId];
  const ids=[...new Set(supplied.map(x=>String(x||'').trim())
    .filter(x=>/^P-[A-Za-z0-9-]{4,70}$/.test(x)))].slice(0,12);
  if(!ids.length)throw new Error('Isi nomor permohonan yang valid.');
  const items=[];
  ids.forEach(id=>{
    const reading=hpsReadPhysical2893_(user,id,false);
    if(reading.amount===null)
      throw new Error('HPS paket '+id+' belum terbaca sebagai angka positif di '+
        reading.diagnostic.sheet+', baris '+reading.diagnostic.row+'. Admin dapat jalankan inspectRequestHps.');
    const item={request_id:id,hps_alokasi:reading.amount,updated_at:reading.updated_at};
    if(user.role==='ADMIN')item.verifikasi={spreadsheet_id:reading.diagnostic.spreadsheet_id,
      sheet:reading.diagnostic.sheet,row:reading.diagnostic.row,
      column:reading.diagnostic.column,source:reading.diagnostic.source};
    items.push(item);
  });
  return {schema:'28.93-HPS-VERIFY',items};
}
// Diagnostik tidak menulis apa pun dan hanya menerima satu ID untuk Admin.
// Data yang dikirim dibatasi ke nomor permohonan dan nilai HPS sumber.
function inspectRequestHps2893_(user,payload){
  requireRole_(user,['ADMIN']);
  const id=String(payload.requestId||'').trim();
  if(!/^P-[A-Za-z0-9-]{4,70}$/.test(id))throw new Error('Nomor permohonan tidak valid.');
  return {schema:'28.93-HPS-INSPECT',...hpsReadPhysical2893_(user,id,true).diagnostic};
}
// Alias kompatibilitas internal saja; route selalu menunjuk fungsi v28.93.
function verifyRequestHps_(user,payload){return verifyRequestHpsFresh2893_(user,payload);}
function verifyRequestHpsFresh2892_(user,payload){return verifyRequestHpsFresh2893_(user,payload);}

function requestDetail_(user, requestId, fresh=false, reportSource) {
  const req = getRequestAuthorized_(user, requestId);
  const report=reportEligible_(req)?(reportSource||readInaprocReport_()):null;
  const present=detail=>{const request=requestWithReport_(req,report);if(report?.state==='ready'&&request.status===STATUS.SELESAI&&req.status!==STATUS.SELESAI)persistConfirmedCompleted_([req],[request]);const title=requestDocumentTitle_(req);
    const namedDocs=(detail.docs||[]).map(d=>({...d,file_name:prettyDocumentFileName_(String(d.doc_label||docTypeLabel_(d.doc_type)||'Dokumen'),title,Number(d.version)||1,String(d.file_name||''))}));
    const kajiBa=kajiBaAktif2917_(namedDocs);
    return visibleDetail_(user,{...detail,docs:namedDocs,request:publicRequest_(request),kaji_ba_doc_id:kajiBa?.doc_id||'',kaji_ba_current_round:kajiBaValidPutaran2917_(req,kajiBa),inaproc:reportEligible_(req)?inaprocProgress_(req,report,true):null});};
  const cacheKey='detail2726:'+hash_([req.request_id,req.updated_at,user.user_id,user.role].join('|'));
  try{const cached=CacheService.getScriptCache().get(cacheKey);if(cached&&!fresh)return present(JSON.parse(cached));}catch(_){}
  const docs = rows_(sheet_(PBJWF.SHEETS.DOCS)).filter(x => x.request_id === req.request_id).sort((a,b)=>Number(a.doc_type===b.doc_type?b.version-a.version:0));
  const reviews = rows_(sheet_(PBJWF.SHEETS.REVIEWS)).filter(x => x.request_id === req.request_id);
  const notes = rows_(sheet_(PBJWF.SHEETS.NOTES)).filter(x => x.request_id === req.request_id).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  const allAudit = rows_(sheet_(PBJWF.SHEETS.AUDIT));
  const audit = allAudit.filter(x => x.request_id === req.request_id).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  const requestRows=req.previous_request_id?rows_(sheet_(PBJWF.SHEETS.REQUESTS)):[];
  const previousHistory=req.previous_request_id?previousRequestHistory_(user,req,requestRows,allAudit):[];
  const cfg = activeDocConfig_();
  const result={request:publicRequest_(req),docs:docs,reviews:reviews,notes:notes,audit:audit,previousHistory:previousHistory,docConfig:cfg,pokja:rows_(sheet_(PBJWF.SHEETS.POKJA)).filter(p=>truthy_(p.active))};
  try{const text=JSON.stringify(result);if(text.length<100000)CacheService.getScriptCache().put(cacheKey,text,60);}catch(_){}
  return present(result);
}

// v28.95: penetapan Admin tetap disimpan di PBJ_INAPROC_BINDINGS.
// Sheet Report hanya dipakai untuk memperbarui status transaksi, bukan sebagai
// satu-satunya sumber kebenaran penetapan. Snapshot dipakai saat Report berubah.
function reportBindingRecords_(fresh=false){
  try{
    const sh=ss_().getSheetByName(PBJWF.SHEETS.INAPROC_BINDINGS);
    if(!sh||sh.getLastRow()<2)return [];
    // Pada operasi tulis, abaikan cache pembacaan yang dibuat sebelum ScriptLock.
    if(fresh)invalidateShardTable_(sh);
    return rows_(sh).filter(r=>String(r.transaction_key||'').trim()&&String(r.request_id||'').trim());
  }catch(err){throw new Error('Pemetaan transaksi INAPROC belum bisa dibaca. '+String(err&&err.message||err));}
}
function reportBindings_(records){
  const map=Object.create(null);
  (records||reportBindingRecords_()).forEach(r=>{
    const key=String(r.transaction_key||''),id=String(r.request_id||'').trim();
    if(!key||!id)return;
    if(map[key]&&map[key]!==id)map[key]='__BINDING_CONFLICT__';
    else map[key]=id;
  });
  return map;
}
function reportTransactionIdentity_(headers,row,sourceRow,rup,opd,year){
  const names=['order_id','order_number','order_no','order_code','id_pesanan','nomor_pesanan','no_pesanan','nomor pesanan','nomor order','kode_pesanan','kode transaksi','kode_transaksi','transaction_id','transaction_code','nomor_transaksi','no_transaksi','id_transaksi','po_number'];
  const at=names.map(k=>headers.indexOf(k)).find(i=>i>=0&&String(row[i]??'').trim());
  const natural=at===undefined?'':String(normalizeCell_(row[at])||'').trim();
  const dateIx=headers.indexOf('order_date'),nameIx=headers.indexOf('rup_name'),amountIx=headers.indexOf('total');
  const rawDate=dateIx>=0?normalizeCell_(row[dateIx]):'',name=nameIx>=0?row[nameIx]:'',amount=amountIx>=0?row[amountIx]:'';
  // Tanpa ID pesanan gunakan sidik isi yang relatif tetap, BUKAN nomor baris.
  // Jika dua pesanan identik, readInaprocReport_ mengarantina kunci duplikat
  // dengan nomor baris; transaksi ambigu tidak direkatkan otomatis.
  const signature=natural?['id',natural]:['isi',String(name||'').trim().toUpperCase(),String(amount||'').trim(),String(rawDate||'').slice(0,10)];
  return 'TRX-'+hash_(JSON.stringify([reportKey_(rup,opd,year),signature])).replace(/=+$/,'').slice(0,38);
}
function reportSnapshotSignature_(rup,opd,year,name,total,date){
  if(!reportRup_(rup)||!reportOpd_(opd)||!year||!String(name||'').trim()||total==null||total===' '||total==='')return '';
  const amount=Number(total);
  const when=String(normalizeCell_(date)||'').trim().slice(0,10);
  if(!Number.isFinite(amount)||!when)return '';
  return JSON.stringify([reportKey_(rup,opd,year),String(name).trim().replace(/\s+/g,' ').toUpperCase(),amount,when]);
}
function reportBindingIndex_(records){
  const index=Object.create(null);
  (records||[]).forEach(r=>{const id=String(r.request_id||'').trim();if(id)(index[id]||(index[id]=[])).push(r);});
  return index;
}
function reportBindingSnapshot_(r){
  const v=r.source_total,amount=v!==''&&v!=null&&Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):null;
  return {transaction_key:String(r.transaction_key||''),identifier:String(r.source_identifier||''),row:null,
    rup_code:reportRup_(r.kode_rup),rup_name:String(r.source_name||''),opd:String(r.opd||''),
    total:amount,order_date:String(r.order_date||''),shipment_status:'',status:'',
    source_available:false,archived:true};
}
function reconcileReportBindings_(index,records){
  const bindings=reportBindings_(records),all=Object.keys(index).flatMap(k=>index[k]);
  const byKey=new Map(),bySignature=new Map(),bindingSignatureCounts=new Map(),claimed=new Set();
  all.forEach(t=>{
    byKey.set(t.transaction_key,t);
    const signature=reportSnapshotSignature_(t.rup_code,t.opd,reportYear_(t.order_date),t.rup_name,t.total,t.order_date);
    if(signature){const arr=bySignature.get(signature)||[];arr.push(t);bySignature.set(signature,arr);}
  });
  const active=records.filter(r=>bindings[String(r.transaction_key||'')]===String(r.request_id||''));
  active.forEach(r=>{
    const sig=reportSnapshotSignature_(r.kode_rup,r.opd,r.year,r.source_name,r.source_total,r.order_date);
    if(sig)bindingSignatureCounts.set(sig,(bindingSignatureCounts.get(sig)||0)+1);
  });
  function attach(t,r){
    if(!t||claimed.has(t))return false;
    claimed.add(t);t.transaction_key=String(r.transaction_key);t.source_available=true;
    if(!t.identifier)t.identifier=String(r.source_identifier||'');
    return true;
  }
  // ID pesanan yang benar-benar stabil boleh mengikuti status/nilai terbaru.
  // Baris duplikat tidak dianggap identik hanya karena menempati posisi sama.
  active.forEach(r=>{
    const t=byKey.get(String(r.transaction_key));
    if(t&&!t.row_sensitive)attach(t,r);
  });
  // Migrasi kompatibel v28.91–v28.94: kunci lama berbasis nomor baris.
  // Rekatkan hanya bila tepat satu data sumber dan satu penetapan yang cocok.
  active.forEach(r=>{
    if(all.some(t=>claimed.has(t)&&t.transaction_key===String(r.transaction_key)))return;
    const sig=reportSnapshotSignature_(r.kode_rup,r.opd,r.year,r.source_name,r.source_total,r.order_date);
    const hits=sig?bySignature.get(sig)||[]:[];
    if(sig&&hits.length===1&&bindingSignatureCounts.get(sig)===1&&!hits[0].row_sensitive)attach(hits[0],r);
  });
  return {bindings,records};
}
function reportCandidatesForRequest_(req,report){
  return (report.index||{})[reportKey_(req.kode_rup,req.opd,req.year)]||[];
}
function reportAssignedForRequest_(req,report){
  const rows=reportCandidatesForRequest_(req,report),bindings=report.bindings||{},id=String(req.request_id);
  const live=rows.filter(t=>bindings[t.transaction_key]===id);
  const found=new Set(live.map(t=>t.transaction_key));
  const stored=report.bindingByRequest?report.bindingByRequest[id]||[]:(report.bindingRecords||[]).filter(r=>String(r.request_id||'')===id);
  const archived=stored.filter(r=>!found.has(String(r.transaction_key||'')))
    .filter(r=>reportKey_(r.kode_rup,r.opd,r.year)===reportKey_(req.kode_rup,req.opd,req.year))
    .map(reportBindingSnapshot_);
  return {live,archived,items:live.concat(archived)};
}
function adminListInaprocTransactions_(user,payload){
  requireRole_(user,['ADMIN']);
  const req=getRequestAuthorized_(user,String(payload.requestId||''));
  if(!rupHasHandover_(req))throw new Error('Transaksi hanya dapat ditetapkan setelah Handover PPK.');
  const report=readInaprocReport_();
  if(report.state!=='ready')throw new Error(report.message||'Sheet Report belum tersedia. Penetapan lama tetap tersimpan.');
  const candidates=reportCandidatesForRequest_(req,report),assigned=report.bindings||{};
  const selected=reportAssignedForRequest_(req,report);
  const transactions=candidates.concat(selected.archived);
  return {requestId:req.request_id,updatedAt:String(req.updated_at||''),kodeRup:req.kode_rup,hpsAlokasi:Number(req.hps_alokasi)||0,
    realisasiAdmin:rupHasAdminRealization_(req)?Number(req.realisasi_admin):null,
    transactions:transactions.map(t=>({transaction_key:t.transaction_key,rup_name:t.rup_name,total:t.total,order_date:t.order_date,
      shipment_status:t.shipment_status,status:t.status,source_row:t.row,identifier:t.identifier||'',archived:Boolean(t.archived),assigned_to:t.archived?req.request_id:assigned[t.transaction_key]||''})),
    selectedKeys:selected.items.map(t=>t.transaction_key),
    missingKeys:selected.archived.map(t=>t.transaction_key),
    message:candidates.length?'':'Belum ada transaksi untuk Kode RUP ini di Sheet Report.'};
}
function adminAssignInaprocTransactions_(user,payload,reportSource){
  requireRole_(user,['ADMIN']);
  const requestId=String(payload.requestId||''),hit=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id',requestId);
  if(!hit)throw new Error('Permohonan tidak ditemukan.');
  const req=hit.obj;
  if(String(req.updated_at||'')!==String(payload.expectedUpdatedAt||''))throw new Error('Data berubah. Perbarui permohonan sebelum menyimpan.');
  if(!rupHasHandover_(req))throw new Error('Permohonan belum Handover PPK.');
  if(payload.confirmed!==true)throw new Error('Konfirmasi transaksi yang dipilih terlebih dahulu.');
  const reason=String(payload.reason||'').trim();
  if(reason.length<10||reason.length>1000)throw new Error('Isi alasan penetapan minimal 10 karakter.');
  const ids=payload.selectedKeys;
  if(!Array.isArray(ids)||ids.length>150||ids.some(k=>typeof k!=='string'||!/^TRX-[A-Za-z0-9_-]{12,50}$/.test(k)))throw new Error('Daftar transaksi tidak valid.');
  const desired=new Set(ids);
  if(desired.size!==ids.length)throw new Error('Ada transaksi yang dipilih dua kali.');
  const report=reportSource||readInaprocReport_();
  if(report.state!=='ready')throw new Error('Sheet Report belum bisa dibaca.');
  // Baca ulang mapping DI DALAM ScriptLock; hasil report yang dibaca sebelum lock bisa usang.
  const currentRecords=reportBindingRecords_(true);
  const bindings=reportBindings_(currentRecords);
  const transactions=reportCandidatesForRequest_(req,report);
  const archived=currentRecords.filter(r=>String(r.request_id||'')===requestId&&!transactions.some(t=>t.transaction_key===String(r.transaction_key)))
    .filter(r=>reportKey_(r.kode_rup,r.opd,r.year)===reportKey_(req.kode_rup,req.opd,req.year)).map(reportBindingSnapshot_);
  const options=transactions.concat(archived),byKey=new Map(options.map(t=>[t.transaction_key,t]));
  if(desired.size!==ids.filter(id=>byKey.has(id)).length)throw new Error('Transaksi telah berubah di Sheet Report. Muat ulang pilihan.');
  desired.forEach(key=>{if(bindings[key]&&bindings[key]!==requestId)throw new Error('Ada transaksi yang sudah dipakai permohonan '+bindings[key]+'.');});
  const previous=Object.keys(bindings).filter(key=>bindings[key]===requestId);
  const oldSet=new Set(previous),changed=previous.length!==desired.size||previous.some(k=>!desired.has(k));
  if(!changed)throw new Error('Pilihan transaksi belum berubah.');
  const selected=options.filter(t=>desired.has(t.transaction_key));
  const total=selected.reduce((sum,t)=>sum+(Number(t.total)||0),0);
  if(!Number.isSafeInteger(total)||total<0)throw new Error('Nominal transaksi tidak valid.');
  let newAllocation=null,clearOverride=payload.resetToHps===true;
  if(rupHasAdminRealization_(req)){
    if(clearOverride){newAllocation=rupReservedValue_({...req,realisasi_admin:'',realisasi_admin_at:''});}
    else{
      newAllocation=Number(payload.adjustedAmount);
      if(!Number.isSafeInteger(newAllocation)||newAllocation<=0||newAllocation>total||selected.some(t=>t.total==null))
        throw new Error('Sesuaikan pagu terpakai. Nilai harus lebih dari 0 dan tidak melebihi total transaksi yang dipilih.');
    }
    const pagu=lookupRup_(req.kode_rup,pbjRequestYear2904_(req)).pagu;
    if(newAllocation+rupAllocationTotal_(req.kode_rup,req.request_id,pbjRequestYear2904_(req))>pagu)
      throw new Error('Pagu RUP tidak cukup untuk perubahan alokasi ini.');
  }
  // Satu kunci = satu permohonan. Aksi dijalankan di dalam ScriptLock.
  const name=PBJWF.SHEETS.INAPROC_BINDINGS;
  const sh=ensureSheet_(ss_(),name,PBJ_HEADERS.PBJ_INAPROC_BINDINGS),existing=currentRecords,rowsByKey=new Map(existing.map(r=>[String(r.transaction_key||''),r]));
  const now=new Date(),newly=[],removed=[];
  for(const key of previous){
    if(desired.has(key))continue;
    const old=rowsByKey.get(key),match=old&&findRow_(sh,'transaction_key',key);
    if(match){updateRow_(sh,match.row,{request_id:'',updated_by:user.user_id,updated_at:now});removed.push(key);}
  }
  for(const trx of selected){
    if(oldSet.has(trx.transaction_key))continue;
    if(trx.archived)throw new Error('Transaksi tersimpan tidak boleh ditetapkan ulang tanpa sumber.');
    const record={request_id:requestId,kode_rup:String(req.kode_rup),opd:String(req.opd),year:String(req.year),
      source_name:String(trx.rup_name||''),source_total:trx.total==null?'':Number(trx.total),order_date:String(trx.order_date||''),
      source_identifier:String(trx.identifier||''),source_shipment_status:String(trx.shipment_status||''),
      source_status:String(trx.status||''),source_last_seen_at:now,updated_by:user.user_id,updated_at:now};
    const existingRow=rowsByKey.get(trx.transaction_key),match=existingRow&&findRow_(sh,'transaction_key',trx.transaction_key);
    if(match)updateRow_(sh,match.row,record);
    else appendObj_(sh,{transaction_key:trx.transaction_key,...record});
    newly.push(trx.transaction_key);
  }
  let patch={updated_at:now};
  // Setelah penetapan Admin berhasil, status berlangsung disimpan permanen di PBJ_PERMOHONAN.
  if(selected.length&&req.status===STATUS.SIAP_INAPROC)patch.status=STATUS.PROSES_INAPROC;
  if(newAllocation!==null){
    patch={...patch,realisasi_admin:clearOverride?'':newAllocation,realisasi_admin_at:clearOverride?'':now,realisasi_admin_by:clearOverride?'':user.user_id,
      realisasi_admin_note:clearOverride?'':reason+' | Penyesuaian bersamaan dengan pemetaan transaksi'};
  }
  updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),hit.row,patch);
  audit_(user,'ADMIN_TETAPKAN_TRANSAKSI_INAPROC',requestId,{note:reason,ditambahkan:newly,dilepas:removed,jumlahTransaksi:selected.length,
    totalTransaksi:total,alokasiSebelumnya:rupReservedValue_(req),alokasiBaru:newAllocation===null?rupReservedValue_(req):newAllocation});
  appendNote_(user,requestId,'INAPROC','PENETAPAN_TRANSAKSI',reason+' ('+selected.length+' transaksi, total Rp'+total.toLocaleString('id-ID')+').');
  return {requestId,selectedCount:selected.length,selectedTotal:total,request:publicRequest_(getRequest_(requestId))};
}

// Report is read once per response. Its progress is derived, never written over
// the workflow or back into the source sheet. Documents keep their existing cache.
function reportEligible_(r){return [STATUS.SIAP_INAPROC,STATUS.PROSES_INAPROC,STATUS.SELESAI].includes(r.status)&&(requestSelectionProcess_(r)!=='MINI_KOMPETISI'||!r.mini_stage||r.mini_stage==='HANDOVER')&&(requestSelectionProcess_(r)!=='NEGOSIASI'||!r.nego_stage||r.nego_stage==='HANDOVER');}
function reportRup_(v){const s=String(v==null?'':v).trim();return /^\d+(?:\.0+)?$/.test(s)?s.replace(/\.0+$/,''):'';}
function reportOpd_(v){return String(v||'').trim().replace(/\s+/g,' ').toUpperCase();}
function reportKey_(rup,opd,year){return JSON.stringify([reportRup_(rup),reportOpd_(opd),String(year||'')]);}
function reportYear_(v){const d=new Date(v);return v&&!isNaN(d.getTime())?String(new Date(d.getTime()+7*3600000).getUTCFullYear()):'';}
function readInaprocReport_(){
  // Mapping dibaca sekali. Jika sumber harian tidak tersedia, snapshot tersimpan
  // tetap dapat ditampilkan, tanpa mengubah status menjadi selesai secara otomatis.
  let bindingRecords;
  try{bindingRecords=reportBindingRecords_();}
  catch(err){return {state:'unavailable',message:String(err&&err.message||err),bindingRecords:[],bindings:{}};}
  const bindings=reportBindings_(bindingRecords),bindingByRequest=reportBindingIndex_(bindingRecords);
  const unavailable=message=>({state:'unavailable',message,bindings,bindingRecords,bindingByRequest,index:{}});
  try{
    const sh=ss_().getSheetByName(PBJWF.REPORT_SHEET);
    if(!sh)return unavailable('Sheet Report belum tersedia. Data penetapan Admin tetap tersimpan.');
    if(sh.getLastRow()<1)return unavailable('Kolom pada sheet Report belum tersedia. Data penetapan Admin tetap tersimpan.');
    const values=sh.getRange(1,1,sh.getLastRow(),sh.getLastColumn()).getValues();
    const headers=values.shift().map(x=>String(x).trim().toLowerCase());
    const names=['rup_code','rup_name','nama satuan kerja','total','order_date','shipment_status','status'];
    if(names.some(n=>!headers.includes(n)))return unavailable('Kolom pada sheet Report belum lengkap. Data penetapan Admin tetap tersimpan.');
    const index=Object.create(null),cols=names.map(n=>headers.indexOf(n)),firstByKey=new Map(),duplicateBase=new Set();
    values.forEach((row,i)=>{
      const v=cols.map(c=>normalizeCell_(row[c])),rup=reportRup_(v[0]),opd=reportOpd_(v[2]),year=reportYear_(v[4]);
      if(!rup||!opd||!year)return;
      const key=reportKey_(rup,opd,year),amount=typeof v[3]==='number'?v[3]:Number(String(v[3]??'').trim());
      const transactionKey=reportTransactionIdentity_(headers,row,i+2,rup,opd,year);
      let stableKey=transactionKey,rowSensitive=false;
      if(firstByKey.has(transactionKey)){
        if(!duplicateBase.has(transactionKey)){
          const first=firstByKey.get(transactionKey);
          first.transaction_key='TRX-'+hash_(transactionKey+':'+first.row).replace(/=+$/,'').slice(0,38);
          first.row_sensitive=true;
          duplicateBase.add(transactionKey);
        }
        stableKey='TRX-'+hash_(transactionKey+':'+String(i+2)).replace(/=+$/,'').slice(0,38);
        rowSensitive=true;
      }
      const orderIdx=['order_id','order_number','order_no','order_code','id_pesanan','nomor_pesanan','no_pesanan','nomor pesanan','transaction_id','nomor_transaksi'].map(x=>headers.indexOf(x)).find(x=>x>=0&&row[x]);
      const item={transaction_key:stableKey,identifier:orderIdx===undefined?'':String(row[orderIdx]),row:i+2,
        rup_code:rup,rup_name:String(v[1]||''),opd:String(v[2]||''),total:v[3]!==''&&v[3]!=null&&Number.isSafeInteger(amount)&&amount>=0?amount:null,
        order_date:v[4]||'',shipment_status:String(v[5]||'').trim().toUpperCase(),status:String(v[6]||'').trim().toUpperCase(),source_available:true,row_sensitive:rowSensitive};
      (index[key]||(index[key]=[])).push(item);
      if(!firstByKey.has(transactionKey))firstByKey.set(transactionKey,item);
    });
    reconcileReportBindings_(index,bindingRecords);
    return {state:'ready',index,bindings,bindingRecords,bindingByRequest};
  }catch(err){if(typeof Logger!=='undefined')Logger.log('Report INAPROC tidak dapat dibaca: '+String(err));return unavailable('Progres Report belum tersedia. Data penetapan Admin tetap tersimpan.');}
}
function inaprocProgress_(req,source,includeRows){
  const unavailable=!source||source.state==='unavailable';
  const data=source||{index:{},bindings:{},bindingRecords:[]};
  const selected=reportAssignedForRequest_(req,data),items=selected.items;
  // Status lama tidak dipakai untuk otomatis menyelesaikan paket saat transaksi
  // tidak lagi ditemukan di Report. Snapshot hanya mempertahankan penetapan.
  const completed=selected.live.filter(x=>['PAYMENT_OUTSIDE_SYSTEM','COMPLETED'].includes(x.status)).length;
  const state=items.length?'ready':unavailable?'unavailable':'unassigned';
  const message=unavailable?(source?.message||'Report belum bisa dibaca.'):(items.length?'':'Belum ada transaksi yang ditetapkan Admin untuk permohonan ini.');
  const summary={state,message,count:items.length,completed,total:items.reduce((n,x)=>n+(x.total||0),0),
    missing_values:items.filter(x=>x.total==null).length,missing_source:selected.archived.length,source_unavailable:unavailable};
  summary.version=hash_(JSON.stringify([state,message,items]));
  return includeRows?{...summary,transactions:items}:summary;
}
function requestWithReport_(req,source){
  if(!reportEligible_(req))return req;
  const p=inaprocProgress_(req,source,false);
  const status=req.status===STATUS.SELESAI?STATUS.SELESAI:p.count?(p.completed===p.count?STATUS.SELESAI:STATUS.PROSES_INAPROC):req.status;
  return {...req,status:status,inaproc_progress:p,inaproc_version:p.version};
}

// Laporan penugasan Pokja untuk pendukung SKP.
function skpDate_(v,time=false){const d=new Date(v);if(!v||isNaN(d.getTime()))return '—';const j=new Date(d.getTime()+7*3600000),p=n=>String(n).padStart(2,'0');return p(j.getUTCDate())+'-'+p(j.getUTCMonth()+1)+'-'+j.getUTCFullYear()+(time?' '+p(j.getUTCHours())+':'+p(j.getUTCMinutes())+' WIB':'');}
function skpPeriod_(payload){
  const from=String(payload.from||''),to=String(payload.to||'');
  const valid=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  if(!valid(from)||!valid(to)||from>to)throw new Error('Periksa tanggal periode penugasan.');
  return {from:from,to:to,start:Date.parse(from+'T00:00:00+07:00'),end:Date.parse(to+'T23:59:59.999+07:00')};
}
function skpShortDocumentName_(doc){
  const type=String(doc.doc_type||'').toUpperCase(),label=String(doc.doc_label||'').trim();
  const names={SURAT_PERMOHONAN:'Surat Permohonan E-Purchasing',SK_PPK:'SK Pengangkatan PPK',DPA_ANGGARAN:'Dokumen DPA Anggaran',SCREENSHOT_RUP:'Screenshot RUP',KAK:'KAK - Spesifikasi Teknis',HPS:'HPS',RANCANGAN_KONTRAK:'Rancang Kontrak',DATA_RUP:'Data - ID RUP',WAKTU_PENGGUNAAN:'Rencana Waktu Penggunaan',PENDUKUNG:'Dokumen Pendukung',SURAT_PERINTAH_POKJA:'Surat Perintah Pokja'};
  let base=names[type]||label||'Dokumen',version=Number(doc.version)||1;
  const m=String(doc.file_name||'').match(/\.([a-z0-9]{2,5})$/i),ext=m?'.'+m[1].toLowerCase():'';
  if(version>1)base+=' - Revisi '+version;
  return base+ext;
}
function skpDocumentUrl_(doc){
  const id=String(doc.drive_file_id||'').trim();
  return id?'https://drive.google.com/uc?export=download&id='+encodeURIComponent(id):String(doc.drive_url||'');
}
function skpReviewLabel_(status){return String(status||'').toUpperCase()==='PERLU_PERBAIKAN'?'Perlu perbaikan':String(status||'').toUpperCase()==='SESUAI'?'Sesuai':String(status||'').replace(/_/g,' ');}
function pokjaSkpReport_(user,payload){
  requireRole_(user,['POKJA']);
  if(!pokjaAssignedIds2914_(user).length)throw new Error('Akun belum terdaftar pada Pokja.');
  const period=skpPeriod_(payload),all=rows_(sheet_(PBJWF.SHEETS.REQUESTS));
  const allowedPokjaIds=new Set(pokjaAssignedIds2914_(user));
  const assigned=all.filter(r=>allowedPokjaIds.has(String(r.assigned_pokja_id||''))&&r.assigned_at&&Date.parse(r.assigned_at)>=period.start&&Date.parse(r.assigned_at)<=period.end);
  const report=assigned.some(reportEligible_)?readInaprocReport_():null;
  const requestIds=new Set(assigned.map(r=>String(r.request_id||'')));
  const allDocs=assigned.length?rows_(sheet_(PBJWF.SHEETS.DOCS)).filter(d=>requestIds.has(String(d.request_id||''))):[];
  const allReviews=assigned.length?rows_(sheet_(PBJWF.SHEETS.REVIEWS)).filter(rv=>requestIds.has(String(rv.request_id||''))&&String(rv.doc_type||'')==='__PAKET__'):[];
  const auditRows=assigned.length&&payload.includeHistory?rows_(sheet_(PBJWF.SHEETS.AUDIT)).filter(a=>requestIds.has(String(a.request_id||''))&&/^(MINI_|NEGO_|RESUBMIT_REVISION)/.test(String(a.action||''))):[];
  const teams=rows_(sheet_(PBJWF.SHEETS.POKJA));
  const items=assigned.sort((a,b)=>Date.parse(a.assigned_at)-Date.parse(b.assigned_at)).map(r=>{
    const p=reportEligible_(r)?inaprocProgress_(r,report,true):null;
    const reached=!!p&&p.transactions.some(t=>['ON_PROCESS','ON_ADDENDUM','PAYMENT_OUTSIDE_SYSTEM','COMPLETED'].includes(t.status));
    const stage=reached?4:r.review_completed_at?3:r.review_started_at?2:1;
    const dates=p?p.transactions.map(t=>t.order_date).filter(Boolean).sort((a,b)=>Date.parse(a)-Date.parse(b)):[];
    const docs=allDocs.filter(d=>String(d.request_id)===String(r.request_id));
    const assignment=docs.filter(d=>String(d.doc_type)==='SURAT_PERINTAH_POKJA').sort((a,b)=>Number(b.version||0)-Number(a.version||0)||Date.parse(b.uploaded_at||0)-Date.parse(a.uploaded_at||0))[0]||null;
    const namedDocs=docs.filter(d=>String(d.doc_type)!=='SURAT_PERINTAH_POKJA').sort((a,b)=>Date.parse(a.uploaded_at||0)-Date.parse(b.uploaded_at||0)||Number(a.version||0)-Number(b.version||0)).map(d=>({name:skpShortDocumentName_(d),url:skpDocumentUrl_(d),doc_type:d.doc_type,version:Number(d.version)||1,uploaded_at:d.uploaded_at||''}));
    const isProcessDoc=d=>/^(BA_|SURAT_PENETAPAN_PA_KPA|NEGO_)/.test(String(d.doc_type||''));
    const preparationDocs=namedDocs.filter(d=>!isProcessDoc(d)),processDocs=namedDocs.filter(isProcessDoc);
    const reviewRounds=allReviews.filter(rv=>String(rv.request_id)===String(r.request_id)).sort((a,b)=>Number(a.round||0)-Number(b.round||0)||Date.parse(a.updated_at||a.created_at||0)-Date.parse(b.updated_at||b.created_at||0)).map(rv=>({round:Number(rv.round)||1,status:skpReviewLabel_(rv.status),note:String(rv.note||''),date:rv.updated_at||rv.created_at||''}));
    const actions=auditRows.filter(a=>String(a.request_id)===String(r.request_id)).sort((a,b)=>Date.parse(a.created_at||0)-Date.parse(b.created_at||0)).map(a=>{let info={};try{info=JSON.parse(a.detail_json||'{}')||{}}catch(_){}return {action:a.action,date:a.created_at||'',note:String(info.note||'').slice(0,500)};});
    return {assigned_pokja_id:String(r.assigned_pokja_id||''),selection_process:requestSelectionProcess_(r),mini_stage:r.mini_stage||'',nego_stage:r.nego_stage||'',actions:actions,request_id:r.request_id,kode_rup:r.kode_rup,nama_paket:r.nama_paket,opd:r.opd,pagu:Number(r.pagu)||0,assigned_at:r.assigned_at,review_started_at:r.review_started_at||'',review_completed_at:r.review_completed_at||'',current_round:Number(r.current_round)||1,order_date:dates[0]||'',assignment_document:assignment?{name:skpShortDocumentName_(assignment),url:skpDocumentUrl_(assignment)}:null,documents:preparationDocs,process_documents:processDocs,review_rounds:reviewRounds,status:requestWithReport_(r,report).status,stage:stage,reached:reached,source_state:p?p.state:'not_started',transaction_count:p?p.count:0,completed_transactions:p?p.completed:0,process_statuses:p?[...new Set(p.transactions.map(t=>t.status))]:[]};
  });
  return {user:publicUser_(user),pokja:teams.filter(t=>allowedPokjaIds.has(String(t.pokja_id))).map(t=>t.nama+' · TA '+pokjaYear2905_(t)).join(', ')||'Pokja akun ini',period:{from:period.from,to:period.to},generated_at:new Date().toISOString(),counts:{assigned:items.length,reviewed:items.filter(r=>!!r.review_completed_at).length,started:items.filter(r=>r.reached).length,pending:items.filter(r=>!r.reached).length},items:items};
}
function skpEsc_(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function skpStatus_(r){
  if(r.status===STATUS.SELESAI)return 'Selesai';
  if(r.selection_process==='MINI_KOMPETISI'){
    if(r.status===STATUS.BATAL||r.mini_stage==='BATAL')return 'Kompetisi batal';
    if(r.mini_stage==='GAGAL')return 'Kompetisi gagal';
    if(r.mini_stage==='TAYANG')return 'Sedang ditayangkan';
    if(r.mini_stage==='EVALUASI')return 'Evaluasi pemenang';
    if(r.mini_stage==='HANDOVER'&&!r.reached)return 'Handover PPK';
    if(r.mini_stage==='SIAP_TAYANG')return 'Menunggu penayangan';
  }
  if(r.selection_process==='NEGOSIASI'&&r.nego_stage==='HANDOVER'&&!r.reached)return 'Handover PPK';
  if(r.source_state==='unavailable')return 'Data belum tersedia';
  if(r.reached)return 'INAPROC Berjalan';
  return r.stage===3?'Menunggu INAPROC':r.stage===2?'Reviu Berjalan':'Ditugaskan';
}
function skpLinkHtml_(doc){if(!doc||!doc.url)return '<span class="muted">Belum tersedia</span>';return '<a href="'+skpEsc_(doc.url)+'">'+skpEsc_(doc.name||'Buka dokumen')+'</a>';}
function pokjaSkpPdfHtml_(report){
  const e=skpEsc_,d=skpDate_,pages=[];
  // Satu paket per halaman agar dokumen dan riwayat reviu tetap terbaca.
  if(report.items.length)report.items.forEach(item=>pages.push([item]));else pages.push([]);
  const eventNames={MINI_TAYANG:'Ditayangkan di INAPROC',MINI_PERUBAHAN:'Perubahan kompetisi',MINI_BATAL:'Kompetisi dibatalkan',MINI_GAGAL:'Kompetisi gagal',MINI_EVALUASI:'Evaluasi pemenang',MINI_HANDOVER:'Handover ke PPK',NEGO_HANDOVER:'Handover Negosiasi',NEGO_BATAL:'Negosiasi dibatalkan',RESUBMIT_REVISION:'Tindak lanjut PPK'};
  const itemHtml=r=>{
    const docLinks=(r.documents||[]).map(x=>'<a class="doc-link" href="'+e(x.url)+'">'+e(x.name)+'</a>').join('')||'<span class="muted">Belum ada dokumen persiapan.</span>';
    const processLinks=(r.process_documents||[]).map(x=>'<a class="doc-link" href="'+e(x.url)+'">'+e(x.name)+'</a>').join('')||'<span class="muted">Belum ada dokumen proses.</span>';
    const reviews=(r.review_rounds||[]).map(x=>'<div class="review-row"><b>Reviu ke-'+e(x.round)+' · '+e(x.status)+'</b><span>'+d(x.date,true)+'</span>'+(x.note?'<p>'+e(x.note)+'</p>':'')+'</div>').join('')||'<span class="muted">Belum ada hasil reviu.</span>';
    const milestones=(r.actions||[]).slice(-8).map(x=>'<div class="review-row"><b>'+e(eventNames[x.action]||x.action)+'</b><span>'+d(x.date,true)+'</span>'+(x.note?'<p>'+e(x.note)+'</p>':'')+'</div>').join('')||'<span class="muted">Belum ada tindakan lanjutan.</span>';
    const process=e(r.selection_process==='MINI_KOMPETISI'?'Mini Kompetisi':'Negosiasi');
    return '<article class="package"><div class="package-head"><div><small>RUP '+e(r.kode_rup)+' · '+e(r.request_id)+'</small><h2>'+e(r.nama_paket)+'</h2><p>'+e(r.opd)+' · '+process+'</p></div><span class="status '+(r.reached?'ok':'wait')+'">'+e(skpStatus_(r))+'</span></div><div class="milestones"><div><small>Penugasan</small><b>'+d(r.assigned_at)+'</b><span>'+skpLinkHtml_(r.assignment_document)+'</span></div><div><small>Mulai reviu</small><b>'+d(r.review_started_at)+'</b></div><div><small>Selesai reviu</small><b>'+d(r.review_completed_at)+'</b></div><div><small>INAPROC</small><b>'+e(skpStatus_(r))+'</b>'+(r.order_date?'<span>Pesanan '+d(r.order_date)+'</span>':'')+(r.transaction_count?'<span>'+e(r.transaction_count)+' transaksi</span>':'')+'</div></div><div class="detail-grid"><section><h3>Dokumen Persiapan PPK</h3><div class="doc-list">'+docLinks+'</div></section><section><h3>Dokumen Proses Pemilihan</h3><div class="doc-list">'+processLinks+'</div></section></div><div class="detail-grid"><section><h3>Riwayat Reviu</h3><div class="review-list">'+reviews+'</div></section></div><div class="report-process"><h3>Riwayat Proses Pemilihan</h3><div class="review-list">'+milestones+'</div></div></article>';
  };
  return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Dokumen Laporan Pokja</title><style>@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#19334c;font-size:10px;line-height:1.4;margin:0}.page{page-break-after:always}.page:last-child{page-break-after:auto}.brand{font-size:10px;letter-spacing:1px;color:#376b99;margin:0 0 6px}h1{font-size:21px;margin:0 0 3px;color:#154b78}.subtitle{margin:0 0 13px;color:#61778a}.meta{width:100%;border-collapse:collapse;margin-bottom:9px}.meta td{border:0;padding:2px 0}.summary{padding:8px 11px;background:#edf5fb;border-left:4px solid #2784bf;margin:9px 0 12px}.package{border:1px solid #d8e4ec;border-radius:10px;padding:12px}.package-head{display:flex;justify-content:space-between;gap:20px;border-bottom:1px solid #e2eaf0;padding-bottom:9px}.package-head small{color:#61778a}.package-head h2{font-size:16px;margin:3px 0}.package-head p{margin:0;color:#61778a}.status{height:max-content;border-radius:999px;padding:5px 9px;font-weight:bold;background:#fff4df;color:#915d10}.status.ok{background:#e8f6ef;color:#087a5b}.milestones{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:10px}.milestones>div{border:1px solid #e0e8ee;border-radius:8px;padding:8px;min-height:65px}.milestones small{display:block;color:#6c8292}.milestones b{display:block;margin:3px 0}.milestones span{display:block;font-size:8px;margin-top:3px;color:#61778a}.milestones a,.doc-list a{color:#0b6ca8;text-decoration:underline}.detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.detail-grid section{border:1px solid #e0e8ee;border-radius:8px;padding:9px}.detail-grid h3{font-size:11px;margin:0 0 7px}.doc-list{display:flex;flex-wrap:wrap;gap:5px}.doc-link{display:inline-block;border:1px solid #cfe0ea;border-radius:6px;padding:4px 6px;background:#f6fafc;font-size:8px}.review-list{display:grid;gap:5px}.report-process{margin-top:10px;border:1px solid #e0e8ee;border-radius:8px;padding:9px}.report-process h3{font-size:11px;margin:0 0 7px}.review-row{border-left:3px solid #6eaed3;padding:4px 7px;background:#f7fbfd}.review-row b{font-size:9px}.review-row span{float:right;color:#6c8292;font-size:8px}.review-row p{margin:3px 0 0;color:#435f70;font-size:8px}.muted{color:#778c99}.footer{margin-top:10px;border-top:1px solid #dfe7ef;padding-top:6px;font-size:8px;color:#61778a}.empty{padding:30px 0;color:#61778a}</style></head><body>'+pages.map((items,page)=>'<section class="page"><p class="brand">UKPBJ KOTA BOGOR</p><h1>Dokumen Laporan Pokja</h1><p class="subtitle">Rekap Kegiatan Pemilihan Penyedia</p><table class="meta"><tr><td><b>Nama:</b> '+e(report.user.nama)+'</td><td><b>Periode penugasan:</b> '+d(report.period.from)+' s.d. '+d(report.period.to)+'</td></tr><tr><td><b>Pokja:</b> '+e(report.pokja)+'</td><td><b>Dicetak:</b> '+d(report.generated_at,true)+'</td></tr></table><div class="summary">'+report.counts.assigned+' penugasan &nbsp; | &nbsp; '+report.counts.reviewed+' selesai reviu &nbsp; | &nbsp; '+report.counts.started+' masuk INAPROC</div>'+(items.length?items.map(itemHtml).join(''):'<div class="empty">Belum ada penugasan pada periode ini.</div>')+'<div class="footer">'+e(report.pokja)+' &nbsp; | &nbsp; Halaman '+(page+1)+' dari '+pages.length+'</div></section>').join('')+'</body></html>';
}
function exportPokjaSkpPdf_(user,payload){
  const report=pokjaSkpReport_(user,{...payload,includeHistory:true});
  const pdf=HtmlService.createHtmlOutput(pokjaSkpPdfHtml_(report)).getAs('application/pdf');
  return {fileName:'Dokumen-Laporan-Pokja-'+report.period.from+'-'+report.period.to+'.pdf',mimeType:'application/pdf',base64:Utilities.base64Encode(pdf.getBytes())};
}

function scriptCache_(){try{return typeof CacheService!=='undefined'&&CacheService.getScriptCache?CacheService.getScriptCache():null;}catch(_){return null;}}

// Satu OPD yang memiliki banyak RUP tetap dapat dicache (batas 100 KB/item CacheService).
function readRupCache_(cache,key){
  try{
    const value=cache.get(key);if(!value)return null;
    const head=JSON.parse(value);
    if(Array.isArray(head))return head;
    if(!head||!head.parts||!head.batch||head.parts>40)return null;
    const keys=Array.from({length:head.parts},(_,i)=>key+'_'+head.batch+'_'+i);
    const parts=cache.getAll(keys),text=keys.map(k=>parts[k]);
    if(text.some(x=>typeof x!=='string'))return null;
    const items=JSON.parse(text.join(''));
    return Array.isArray(items)?items:null;
  }catch(_){return null}
}
function writeRupCache_(cache,key,items){
  try{
    const packed=JSON.stringify(items),ttl=PBJWF.RUP_CACHE_SECONDS;
    if(packed.length<=75000){cache.put(key,packed,ttl);return;}
    const chunks=packed.match(/[\s\S]{1,45000}/g)||[];
    if(chunks.length>40)return;
    const batch=Utilities.getUuid().replace(/-/g,'').slice(0,12),entries={};
    chunks.forEach((chunk,i)=>entries[key+'_'+batch+'_'+i]=chunk);
    cache.putAll(entries,ttl);
    cache.put(key,JSON.stringify({batch,parts:chunks.length}),ttl);
  }catch(_){/* Tidak menggagalkan pembacaan RUP bila cache penuh */}
}
// v29.07 — RUP Paket Manual hanya referensi sementara yang didaftarkan Admin.
// DETAILPSW tetap menjadi sumber utama begitu kode RUP tersedia dari SiRUP.
function praDpaSheet2907_(create){
  const root=ss_(),name=PBJWF.SHEETS.PRA_DPA_RUP;
  return root.getSheetByName(name)||(create?ensureSheet_(root,name,PBJ_HEADERS.PBJ_RUP_PRA_DPA):null);
}
function praDpaRup2907_(kodeRup,year){
  const sh=praDpaSheet2907_(false);if(!sh)return null;
  const code=String(kodeRup||'').replace(/\D/g,''),tahun=pbjYear2904_(year,false);
  const rec=rows_(sh).find(r=>Number(r.year)===tahun&&String(r.kode_rup||'')===code);
  if(!rec)return null;
  const pagu=Number(rec.pagu);
  if(!Number.isSafeInteger(pagu)||pagu<=200000000)throw new Error('Pagu sementara Paket Manual tidak valid. Hubungi Admin.');
  return {kodeRup:code,namaPaket:String(rec.nama_paket||''),opd:String(rec.opd||''),program:'',kegiatan:'',subKegiatan:'',jenis:'',cara:'Penyedia',metode:'E-Purchasing',pagu:pagu,pdn:'',sumberDana:'',waktuPemilihan:'',tahun:tahun,praDpa:true,ppkUserId:String(rec.ppk_user_id||'')};
}
// Panggilan ini terjadi hanya setelah Admin meminta pendaftaran; tidak pada login.
function adminCreatePraDpa2907_(user,payload){
  requireRole_(user,['ADMIN']);
  const year=pbjYear2904_(payload.year,false),code=String(payload.kodeRup||'').trim(),opd=String(payload.opd||'').trim();
  const name=String(payload.namaPaket||'').trim(),pagu=Number(payload.pagu),ppkId=String(payload.ppkUserId||'').trim();
  if(!/^\d{7,12}$/.test(code))throw new Error('Kode RUP harus 7–12 digit angka sesuai SiRUP.');
  if(name.length<5||name.length>220)throw new Error('Nama paket sesuai SiRUP wajib diisi (5–220 karakter).');
  if(!Number.isSafeInteger(pagu)||pagu<=200000000)throw new Error('Pagu RUP Paket Manual harus angka rupiah utuh di atas Rp200 juta.');
  const validOpd=rows_(sheet_(PBJWF.SHEETS.MASTER_OPD)).some(r=>truthy_(r.active)&&norm_(r.nama_opd)===norm_(opd));
  if(!validOpd)throw new Error('Satuan kerja tidak ditemukan di master OPD.');
  const assigned=findRow_(sheet_(PBJWF.SHEETS.USERS),'user_id',ppkId)?.obj;
  if(!assigned||assigned.role!=='PPK'||!truthy_(assigned.active)||assigned.deleted_at||norm_(assigned.opd)!==norm_(opd))
    throw new Error('Pilih akun PPK aktif yang terdaftar pada satuan kerja tersebut.');
  const all=rows_(sheet_(PBJWF.SHEETS.REQUESTS));
  if(all.some(r=>pbjRequestYear2904_(r)===year&&String(r.kode_rup)===code))
    throw new Error('Kode RUP ini sudah memiliki permohonan TA '+year+'. Periksa daftar sebelum menambah Paket Manual.');
  const sh=praDpaSheet2907_(true),old=rows_(sh).find(r=>Number(r.year)===year&&String(r.kode_rup)===code);
  if(old&&String(old.request_id||'').trim())throw new Error('Kode RUP sudah pernah didaftarkan sebagai Paket Manual.');
  // Jangan membuat duplikat jika penulisan request pada percobaan sebelumnya terputus.
  if(old&&(norm_(old.opd)!==norm_(opd)||String(old.ppk_user_id)!==ppkId||Number(old.pagu)!==pagu))
    throw new Error('RUP Paket Manual pernah dicatat dengan data berbeda. Periksa sheet PBJ_RUP_PRA_DPA sebelum mengulang.');
  // Jika sumber resmi sudah siap, Admin sebaiknya meminta PPK memakai alur reguler.
  // Untuk pendaftaran awal, pembacaan master yang gagal tidak boleh dianggap "kode tidak ada".
  const rupSource=pbjRupSheet2904_(year);
  const last=rupSource.getLastRow(),headers=rupSource.getRange(1,1,1,rupSource.getLastColumn()).getDisplayValues()[0];
  const codeCol=headers.findIndex(h=>String(h||'').trim().toLowerCase()==='kode rup')+1;
  if(codeCol<1)throw new Error('Header Kode RUP belum tersedia pada DETAILPSW TA '+year+'.');
  if(last>1&&rupSource.getRange(2,codeCol,last-1,1).createTextFinder(code).matchEntireCell(true).findNext())
    throw new Error('Kode RUP sudah tersedia di DETAILPSW TA '+year+'. Gunakan Buat Permohonan biasa.');
  const now=new Date();
  if(!old)appendObj_(sh,{year,kode_rup:code,opd,nama_paket:name,pagu,ppk_user_id:ppkId,created_by:user.user_id,created_at:now,updated_at:now});
  ensureRequestSchema_();
  const id=requestIdForRup_(code),folder=createRequestFolder_(id,{tahun:year,namaPaket:name,kodeRup:code});
  const record={request_id:id,year,kode_rup:code,nama_paket:name,judul_permohonan:name,opd,ppk_user_id:ppkId,
    jenis:'',cara:'Penyedia',metode_pengadaan:'E-Purchasing',metode_epurchasing:'E-Purchasing',pagu,
    status:STATUS.DRAFT,current_round:1,folder_id:folder.getId(),created_at:now,updated_at:now,
    workflow_scheme:'KAJI_ULANG_2026',selection_process:'PERSIAPAN',pra_dpa:true};
  // Nilai HPS tidak diisi dan tidak disisipkan sebagai 0. Kolom hanya ditulis saat PPK melengkapi.
  appendObj_(sheet_(PBJWF.SHEETS.REQUESTS),record);
  const indexYear=headers_(sh).indexOf('year')+1,indexCode=headers_(sh).indexOf('kode_rup')+1;
  const at=sh.getRange(2,1,Math.max(1,sh.getLastRow()-1),sh.getLastColumn()).getValues()
    .findIndex(row=>Number(row[indexYear-1])===year&&String(row[indexCode-1])===code);
  if(at>=0)updateRow_(sh,at+2,{request_id:id,updated_at:now});
  audit_(user,'ADMIN_CREATE_PRA_DPA',id,{year,kodeRup:code,opd,ppkUserId:ppkId,pagu});
  notifyAccountUsers_(record,'PPK','PRA_DPA',{title:'Lengkapi Permohonan Paket Manual',text:'Admin UKPBJ telah mendaftarkan Kode RUP Paket Manual untuk satuan kerja Anda.',next:'Buka daftar permohonan, lengkapi HPS dan dokumen persiapan, kemudian kirim ke Kepala UKPBJ.'},[assigned]);
  return publicRequest_(record);
}
function completePraDpa2907_(user,payload){
  requireRole_(user,['PPK']);
  const id=String(payload.requestId||'').trim(),req=getRequestAuthorized_(user,id);
  if(!truthy_(req.pra_dpa)||!['DRAFT','PERLU_KELENGKAPAN'].includes(String(req.status)))
    throw new Error('Permohonan ini bukan draft Paket Manual yang dapat dilengkapi.');
  const ppkName=String(payload.ppkNama||'').trim(),email=String(payload.ppkEmail||'').trim().toLowerCase();
  const title=String(payload.judulPermohonan||'').trim(),hps=Number(payload.hpsAlokasi);
  if((ppkName.match(/\p{L}/gu)||[]).length<3)throw new Error('Nama PPK minimal 3 huruf.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Email PPK tidak valid.');
  if(title.length<5||title.length>180)throw new Error('Judul permohonan harus 5–180 karakter.');
  if(!Number.isSafeInteger(hps)||hps<100000)throw new Error('HPS harus angka rupiah utuh, minimal Rp100.000.');
  const rup=lookupRup_(req.kode_rup,pbjRequestYear2904_(req));
  if(norm_(rup.opd)!==norm_(req.opd))throw new Error('OPD pada sumber RUP tidak cocok dengan permohonan. Hubungi Admin.');
  const used=rupAllocationTotal_(req.kode_rup,req.request_id,pbjRequestYear2904_(req));
  const remaining=Number(rup.pagu)-used;
  if(hps>remaining)throw new Error('HPS melebihi sisa pagu RUP (Rp'+Math.max(0,remaining).toLocaleString('id-ID')+').');
  if(rup.pagu>=100000000&&hps<100000000&&(payload.hpsSmallConfirmed!==true||String(payload.hpsSmallReason||'').trim().length<10))
    throw new Error('HPS di bawah Rp100 juta wajib dikonfirmasi dan diberi alasan minimal 10 karakter.');
  const now=new Date(),patch={ppk_nama:ppkName,ppk_email:email,judul_permohonan:title,hps_alokasi:hps,
    nama_paket:rup.namaPaket,pagu:rup.pagu,jenis:rup.jenis,cara:rup.cara,metode_pengadaan:rup.metode,
    program:rup.program||'',kegiatan:rup.kegiatan||'',sub_kegiatan:rup.subKegiatan||'',produk_dalam_negeri:rup.pdn||'',
    sumber_dana:rup.sumberDana||'',waktu_pemilihan:rup.waktuPemilihan||'',updated_at:now};
  updateRequest_(id,patch);
  audit_(user,'COMPLETE_PRA_DPA',id,{year:pbjRequestYear2904_(req),hps,source:rup.praDpa?'PRA_DPA_MANUAL':'DETAILPSW',...(hps<100000000?{hpsReviewNote:String(payload.hpsSmallReason||'').trim()}: {})});
  return publicRequest_(getRequest_(id));
}
function rupMasterOptions_(opdFilter,force,year) {
  const tahun=pbjYear2904_(year,false);
  const opdNorm=norm_(opdFilter||'');
  const cache=scriptCache_();
  const cacheKey='PBJ_RUP_DETAILPSW_2904_'+tahun+'_'+Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5,opdNorm||'ALL')).replace(/=+$/,'');
  if(cache&&!force){const hit=readRupCache_(cache,cacheKey);if(hit)return hit;}
  const sh=pbjRupSheet2904_(tahun);
  if(!sh)throw new Error('Sheet DETAILPSW tidak ditemukan.');
  const lastRow=sh.getLastRow(),lastCol=Math.min(13,sh.getLastColumn());
  if(lastRow<2||lastCol<1)return [];
  const data=sh.getRange(1,1,lastRow,lastCol).getDisplayValues();
  const headers=data[0].map(String),idx={};headers.forEach((h,i)=>idx[String(h).trim().toLowerCase()]=i);
  const required=['satuan kerja','kode rup','nama paket','pagu anggaran','metode pemilihan'];
  const missing=required.filter(k=>idx[k]==null);if(missing.length)throw new Error('Kolom DETAILPSW belum lengkap: '+missing.join(', ')+'.');
  const get=(row,name)=>{const i=idx[String(name).toLowerCase()];return i==null?'':String(row[i]??'').trim();};
  const items=[],seen={};
  for(let i=1;i<data.length;i++){
    const row=data[i];
    if(norm_(get(row,'Metode Pemilihan'))!=='epurchasing')continue;
    const pagu=money_(get(row,'Pagu Anggaran'));if(pagu<=200000000)continue;
    const opd=get(row,'Satuan Kerja');if(opdNorm&&norm_(opd)!==opdNorm)continue;
    const kodeRup=get(row,'Kode RUP').replace(/\D/g,'');if(!kodeRup||seen[kodeRup])continue;seen[kodeRup]=true;
    items.push({kodeRup:kodeRup,namaPaket:get(row,'Nama Paket'),opd:opd,program:get(row,'Program'),kegiatan:get(row,'Kegiatan'),subKegiatan:get(row,'Sub Kegiatan'),jenis:get(row,'Jenis Pengadaan'),cara:get(row,'Cara Pengadaan'),metode:get(row,'Metode Pemilihan')||'E-Purchasing',pagu:pagu,pdn:get(row,'Produk Dalam Negeri'),sumberDana:get(row,'Sumber Dana'),waktuPemilihan:get(row,'Waktu Pemilihan'),tahun:tahun});
  }
  items.sort((a,b)=>String(a.namaPaket||'').localeCompare(String(b.namaPaket||''),'id',{sensitivity:'base'})||String(a.kodeRup).localeCompare(String(b.kodeRup)));
  if(cache)writeRupCache_(cache,cacheKey,items);
  return items;
}

function listRupOptions_(user,payload) {
  requireRole_(user,['PPK','ADMIN']);
  const tahun=pbjYear2904_(payload&&payload.year,false);
  const selected=String(payload.method||'').trim();
  const method=norm_(selected);
  if(!method)return {method:'',available:false,items:[],message:'Pilih metode pengadaan terlebih dahulu.'};
  if(method==='tender')return {method:'Tender',available:false,items:[],message:'Pengajuan Tender saat ini belum tersedia.'};
  if(method==='seleksi')return {method:'Seleksi',available:false,items:[],message:'Pengajuan Seleksi saat ini belum tersedia.'};
  if(method!=='epurchasing')throw new Error('Metode pengadaan tidak dikenali.');
  if(user.role==='PPK'&&!String(user.opd||'').trim())throw new Error('Satuan kerja akun belum diatur.');

  let base;
  try{base=rupMasterOptions_(user.role==='PPK'?user.opd:'',payload.force===true,tahun);}
  catch(err){throw new Error('RUP dari DETAILPSW belum dapat dibaca. '+String(err&&err.message||err));}
  const reserved={};
  rows_(sheet_(PBJWF.SHEETS.REQUESTS)).forEach(r=>{
    if(pbjRequestYear2904_(r)!==tahun||['DRAFT','PERLU_KELENGKAPAN','DITOLAK_KEPALA','BATAL'].includes(String(r.status||'')))return;
    const code=String(r.kode_rup||'');reserved[code]=(reserved[code]||0)+rupReservedValue_(r);
  });
  const items=base.map(x=>({...x,sisaPagu:Math.max(0,Number(x.pagu)-Number(reserved[x.kodeRup]||0)),terpakai:Number(reserved[x.kodeRup]||0),activeRequestId:''}));
  const selectable=items.filter(x=>x.sisaPagu>0).length;
  return {method:'E-Purchasing',year:tahun,available:true,items,message:selectable+' RUP TA '+tahun+' memiliki sisa pagu yang dapat digunakan.',source:'DETAILPSW',selectableCount:selectable,activeCount:0};
}

function lookupRup_(kodeRup,year) {
  const tahun=pbjYear2904_(year,false);
  kodeRup=String(kodeRup||'').replace(/\D/g,'');
  if(!kodeRup)throw new Error('Kode RUP belum diisi.');
  const sh=pbjRupSheet2904_(tahun);
  if(!sh)throw new Error('Sheet DETAILPSW tidak ditemukan.');
  const lastCol=Math.min(13,sh.getLastColumn());
  const headers=sh.getRange(1,1,1,lastCol).getDisplayValues()[0].map(String);
  const idx={};headers.forEach((h,i)=>idx[String(h).trim().toLowerCase()]=i);
  const codeCol=(idx['kode rup']==null?-1:idx['kode rup'])+1;
  if(!codeCol)throw new Error('Kolom Kode RUP tidak ditemukan.');
  const finder=sh.getRange(2,codeCol,Math.max(1,sh.getLastRow()-1),1).createTextFinder(kodeRup).matchEntireCell(true).findNext();
  if(!finder){const manual=praDpaRup2907_(kodeRup,tahun);if(manual)return manual;throw new Error('Kode RUP tidak ditemukan.');}
  const raw=sh.getRange(finder.getRow(),1,1,lastCol).getValues()[0];
  const disp=sh.getRange(finder.getRow(),1,1,lastCol).getDisplayValues()[0];
  const get=n=>{const i=idx[String(n).toLowerCase()];return i==null?'':disp[i];};
  const getRaw=n=>{const i=idx[String(n).toLowerCase()];return i==null?'':raw[i];};
  const metode=String(get('Metode Pemilihan')||'').trim();
  const pagu=money_(getRaw('Pagu Anggaran'));
  if(norm_(metode)!=='epurchasing')throw new Error('Permohonan ini hanya untuk paket E-Purchasing.');
  if(pagu<=200000000)throw new Error('Pagu paket harus di atas Rp200 juta.');
  return {
    kodeRup:kodeRup,
    namaPaket:get('Nama Paket'),
    opd:get('Satuan Kerja'),
    program:get('Program'),
    kegiatan:get('Kegiatan'),
    subKegiatan:get('Sub Kegiatan'),
    jenis:get('Jenis Pengadaan'),
    cara:get('Cara Pengadaan'),
    metode:metode,
    pagu:pagu,
    pdn:get('Produk Dalam Negeri'),
    sumberDana:get('Sumber Dana'),
    waktuPemilihan:get('Waktu Pemilihan'),
    tahun:tahun
  };
}

function isKajiWorkflow_(request){return String(request&&request.workflow_scheme||'')==='KAJI_ULANG_2026';}
function requestSelectionProcess_(request){
  const value=String(request&&request.selection_process||'').toUpperCase();
  if(value==='PERSIAPAN')return value;
  if(value==='NEGOSIASI'||value==='MINI_KOMPETISI')return value;
  return ['NON_CONSTRUCTION','CONSTRUCTION'].indexOf(String(request&&request.competition_type||'').toUpperCase())>=0?'MINI_KOMPETISI':'NEGOSIASI';
}
function isNewKaji2817_(request){return isKajiWorkflow_(request)&&Boolean(String(request?.ppk_email||'').trim()&&Number(request?.hps_alokasi)>0);}
function requestedSelectionProcess_(data){
  const value=String(data&&data.selectionProcess||'').trim().toUpperCase();
  if(value&&value!=='NEGOSIASI'&&value!=='MINI_KOMPETISI')throw new Error('Proses permohonan tidak dikenali.');
  return value||(data&&data.competitionType?'MINI_KOMPETISI':'NEGOSIASI');
}
function requestMailTitle_(req){return String(req&&(req.judul_permohonan||req.nama_paket)||'-').trim()||'-';}
function requestMailSubject_(label,req){return 'ORBITA PBJ - '+label+' '+String(req&&req.request_id||'')+' - '+requestMailTitle_(req).slice(0,90);}
function handoverMailBody_(req,processLabel){
  const ppkName=String(req&&req.ppk_nama||'PPK').trim()||'PPK';
  const packageName=requestMailTitle_(req);
  const requestId=String(req&&req.request_id||'-').trim()||'-';
  const kodeRup=String(req&&req.kode_rup||'-').trim()||'-';
  return [
    '',
    '',
    'Hasil pemilihan lewat '+processLabel+' sudah disampaikan. Berikut rincian paketnya:',
    'Nomor Permohonan: '+requestId,
    'Kode RUP: '+kodeRup,
    'Judul Permohonan: '+packageName,
    'Metode Pemilihan: '+requestMailMethod_(req),
    '',
    'Hasil pemilihan sudah disampaikan melalui ORBITA PBJ dan dapat ditindaklanjuti oleh PPK.',
    '',
    'Pengingat PPK: Hasil pemilihan sudah disampaikan. Mohon segera buat Surat Pesanan di katalog.inaproc.id paling lambat 3 hari kerja sejak hari ini agar paket tidak terlambat diproses.',
    '',
    'Buka ORBITA PBJ untuk melihat rincian paket.'
  ].join('\n');
}
function ppkStatusMail_(req,eventKind,detail){
  const ppk=String(req&&req.ppk_nama||'PPK').trim()||'PPK',id=String(req&&req.request_id||'-').trim()||'-';
  const messages={
    KAJI_PERBAIKAN:{title:'Kaji Ulang - Dokumen Persiapan Perlu Perbaikan',message:'Hasil kaji ulang dari Pokja menyatakan dokumen persiapan perlu diperbaiki.',label:'Catatan Kaji Ulang',next:'Cek catatan Pokja dan perbaiki dokumen yang diminta. Setelah selesai, kirim kembali lewat ORBITA PBJ.'},
    MINI_DETAIL:{title:'Lengkapi Detail Mini Kompetisi',message:'Pokja telah menetapkan proses Mini Kompetisi. Detail pemilihan sekarang perlu dilengkapi oleh PPK.',label:'Catatan Pokja',next:'Buka ORBITA PBJ, lengkapi detail Mini Kompetisi dan lokasi pekerjaan, lalu kirim kembali ke Pokja.'},
    REVIU_PERBAIKAN:{title:'Permohonan Dikembalikan untuk Perbaikan',message:'Hasil reviu Pokja menyatakan permohonan perlu diperbaiki sebelum proses dilanjutkan.',label:'Catatan Reviu',next:'Mohon periksa catatan Pokja, lakukan perbaikan yang diminta, lalu kirim kembali permohonan melalui ORBITA PBJ.'},
    MINI_GAGAL:{title:'Mini Kompetisi Dinyatakan Gagal',message:'Mini Kompetisi untuk paket ini dinyatakan gagal oleh Pokja. Permohonan dikembalikan kepada PPK untuk ditindaklanjuti.',label:'Alasan Gagal',next:'Cek alasan gagal dan arahan Pokja di ORBITA PBJ untuk tindak lanjutnya.'},
    MINI_BATAL:{title:'Pemberitahuan Pembatalan Mini Kompetisi',message:'Mini Kompetisi untuk paket ini telah dibatalkan. Proses pemilihan tidak dilanjutkan pada permohonan tersebut.',label:'Alasan Pembatalan',next:'Cek berita acara dan alasan pembatalan di ORBITA PBJ. Jika paket masih dibutuhkan, koordinasikan tindak lanjutnya dengan UKPBJ.'},
    NEGO_BATAL:{title:'Negosiasi Dibatalkan',message:'Negosiasi untuk permohonan ini dibatalkan di INAPROC. Pesanan tidak dapat dipenuhi oleh penyedia.',label:'Alasan Pembatalan',next:'Cek Riwayat Paket di ORBITA dan koordinasikan tindak lanjut dengan Pokja/UKPBJ jika pengadaan masih dibutuhkan.'},
    DITOLAK_KEPALA:{title:'Permohonan Ditolak Kepala UKPBJ',message:'Permohonan pemilihan penyedia ini ditolak oleh Kepala UKPBJ dan tidak dilanjutkan pada pengajuan saat ini.',label:'Alasan Penolakan',next:'Cek alasan penolakan. Kalau paket masih akan diajukan, perbaiki dulu bagian yang diminta lalu gunakan fitur pengajuan ulang di ORBITA PBJ.'}
  };
  const info=messages[eventKind];if(!info)return null;
  const lines=[
    info.message,'',
    'Nomor Permohonan: '+id,
    'Kode RUP: '+String(req&&req.kode_rup||'-'),
    'Metode Pemilihan: '+requestMailMethod_(req),
    'Judul Permohonan: '+requestMailTitle_(req),
    'OPD: '+String(req&&req.opd||'-'),'',
    info.label+': '+(String(detail||'').trim()||'Silakan lihat catatan pada detail permohonan.'),'',
    'Tindak Lanjut: '+info.next,'',
    'Cek detail permohonan di ORBITA PBJ.'
  ];
  return {subject:requestMailSubject_(info.title,req),body:lines.join('\n')};
}
function notifyPpkStatus_(req,eventKind,detail,suffix){
  if(!req||!String(req.ppk_email||'').trim())return;
  const mail=ppkStatusMail_(req,eventKind,detail);
  if(mail)bestEffortMail_(eventKind+':'+req.request_id+(suffix==null?'':':'+String(suffix)),req.ppk_email,mail.subject,mail.body);
}
function requestFormPatch_(data,rup) {
  const q=data.qualifications||data.qualification||{};
  const competitionType=String(data.competitionType||'NON_CONSTRUCTION').toUpperCase();
  const productDetails=Array.isArray(data.productDetails)?data.productDetails:[];
  const constructionDetails=Array.isArray(data.constructionDetails)?data.constructionDetails:[];
  return {
    competition_type:competitionType,
    competition_title:String(data.competitionTitle||rup.namaPaket||'').trim()||rup.namaPaket,
    schedule_start_date:String(data.scheduleStartDate||''),schedule_end_date:String(data.scheduleEndDate||''),
    schedule_start_time:String(data.scheduleStartTime||''),schedule_end_time:String(data.scheduleEndTime||''),
    qualification_json:JSON.stringify(q||{}),
    product_category:competitionType==='CONSTRUCTION'?'':String(data.productCategory||''),
    product_details_json:JSON.stringify(competitionType==='CONSTRUCTION'?[]:productDetails),
    offer_type:competitionType==='CONSTRUCTION'?'':String(data.offerType||'ITEMIZED').toUpperCase(),
    payment_type:competitionType==='CONSTRUCTION'?String(data.paymentType||'SINGLE').toUpperCase():'',
    payment_terms_count:competitionType==='CONSTRUCTION'?(Number(data.paymentTermsCount)||0):'',
    payment_terms_note:competitionType==='CONSTRUCTION'?String(data.paymentTermsNote||''):'',
    construction_details_json:JSON.stringify(competitionType==='CONSTRUCTION'?constructionDetails:[]),
    work_location:String(data.workLocation||''),
    completion_date:String(data.completionDate||'')
  };
}

function saveDraftRequest_(user,payload) {
  requireRole_(user,['PPK','ADMIN']);
  const data=payload.data||{}, requestId=String(payload.requestId||data.requestId||'').trim();
  if(!requestId)return createRequest_(user,data);
  ensureRequestSchema_();
  const req=getRequestAuthorized_(user,requestId);
  if(user.role!=='ADMIN'&&req.ppk_user_id!==user.user_id)throw new Error('Draft bukan milik akun ini.');
  if(user.role!=='ADMIN'&&!['DRAFT','PERLU_KELENGKAPAN',...(isKajiWorkflow_(req)?['PERLU_DETAIL_PPK']:[])].includes(req.status))throw new Error('Detail tidak dapat diubah pada status ini.');
  if(isKajiWorkflow_(req)&&req.status==='PERLU_DETAIL_PPK'&&String(data.kodeRup||req.kode_rup)!==String(req.kode_rup))throw new Error('RUP sudah dikunci setelah Kaji Ulang.');
  const rup=lookupRup_(data.kodeRup||req.kode_rup,pbjRequestYear2904_(req));
  if(user.role==='PPK'&&user.opd&&norm_(user.opd)!==norm_(rup.opd))throw new Error('Kode RUP bukan milik OPD akun ini.');
  if(requestSelectionProcess_(req)!=='MINI_KOMPETISI')throw new Error('Detail ini bukan Mini Kompetisi.');
  if(isKajiWorkflow_(req)&&req.status==='PERLU_DETAIL_PPK'&&!req.method_locked_at)throw new Error('Metode belum ditetapkan Pokja.');
  if(isKajiWorkflow_(req)&&req.status==='PERLU_DETAIL_PPK'&&String(data.competitionType||'').toUpperCase()!==String(req.competition_type||'').toUpperCase())throw new Error('Jenis Mini Kompetisi sudah ditetapkan Pokja dan tidak dapat diubah.');
  const patch={selection_process:'MINI_KOMPETISI',kode_rup:rup.kodeRup,nama_paket:rup.namaPaket,opd:rup.opd,jenis:rup.jenis,cara:rup.cara,metode_pengadaan:rup.metode,metode_epurchasing:'E-Purchasing',pagu:rup.pagu,sumber_dana:rup.sumberDana,waktu_pemilihan:rup.waktuPemilihan,program:rup.program||'',kegiatan:rup.kegiatan||'',sub_kegiatan:rup.subKegiatan||'',produk_dalam_negeri:rup.pdn||'',notes:String(data.notes||req.notes||''),updated_at:new Date(),...requestFormPatch_(data,rup)};
  updateRequest_(requestId,patch);
  audit_(user,'SAVE_DRAFT_REQUEST',requestId,{competitionType:patch.competition_type,productCategory:patch.product_category});
  return publicRequest_(getRequest_(requestId));
}

function deleteRowsPhysicalByPredicate_(sh,predicate){
  const lr=sh.getLastRow(),lc=sh.getLastColumn();if(lr<2||lc<1)return 0;
  const values=sh.getRange(1,1,lr,lc).getValues(),headers=values[0].map(String),matches=[];
  for(let i=1;i<values.length;i++){
    const row=values[i],obj={};headers.forEach((key,j)=>obj[key]=normalizeCell_(row[j]));
    if(predicate(obj))matches.push(i+1);
  }
  if(!matches.length)return 0;
  invalidateShardTable_(sh);
  let end=matches[matches.length-1],start=end,count=0;
  for(let i=matches.length-2;i>=-1;i--){
    const row=i>=0?matches[i]:null;
    if(row!==null&&row===start-1){start=row;continue}
    sh.deleteRows(start,end-start+1);count+=end-start+1;
    if(row!==null){start=end=row}
  }
  return count;
}

function deleteRowsByPredicate_(sh,predicate){
  const name=sh.getName();
  const parts=isShardTable_(name)&&sh.getParent().getId()===PBJWF.DB_ID?shardSheets_(name,sh):[sh];
  let count=0;parts.forEach(part=>{count+=deleteRowsPhysicalByPredicate_(part,predicate);invalidateShardTable_(part);});
  return count;
}

function deleteDraftRequest_(user,payload){
  requireRole_(user,['PPK','ADMIN']);
  const requestId=String(payload.requestId||'').trim();if(!requestId)throw new Error('Permohonan belum dipilih.');
  const hit=getRequestHitAuthorized_(user,requestId),req=hit.obj;
  if(user.role!=='ADMIN'&&req.ppk_user_id!==user.user_id)throw new Error('Draft bukan milik akun ini.');
  if(!['DRAFT','PERLU_KELENGKAPAN'].includes(String(req.status||'')))throw new Error('Hanya permohonan yang masih Draft yang dapat dihapus.');
  if(truthy_(req.pra_dpa))throw new Error('Draft Paket Manual dibuat Admin. Hubungi Admin untuk penanganan pembatalan.');

  const linkedAuditIds=new Set();
  rows_(sheet_(PBJWF.SHEETS.AUDIT)).forEach(a=>{
    if(String(a.request_id||'')===requestId){linkedAuditIds.add(String(a.audit_id||''));return}
    if(String(a.action||'')!=='REAPPLY_REQUEST')return;
    try{const d=JSON.parse(a.detail_json||'{}');if(String(d.newRequestId||'')===requestId)linkedAuditIds.add(String(a.audit_id||''));}catch(_){}
  });

  if(req.folder_id){
    try{DriveApp.getFolderById(String(req.folder_id)).setTrashed(true);}catch(_){}
  }

  deleteRowsByPredicate_(sheet_(PBJWF.SHEETS.DOCS),r=>String(r.request_id||'')===requestId);
  deleteRowsByPredicate_(sheet_(PBJWF.SHEETS.REVIEWS),r=>String(r.request_id||'')===requestId);
  deleteRowsByPredicate_(sheet_(PBJWF.SHEETS.NOTES),r=>String(r.request_id||'')===requestId);
  deleteRowsByPredicate_(sheet_(PBJWF.SHEETS.AUDIT),r=>linkedAuditIds.has(String(r.audit_id||'')));
  deleteRowsByPredicate_(sheet_(PBJWF.SHEETS.REQUESTS),r=>String(r.request_id||'')===requestId);

  audit_(user,'DELETE_DRAFT_REQUEST',requestId,{kodeRup:req.kode_rup,namaPaket:req.nama_paket,previousRequestId:req.previous_request_id||''});
  return {requestId:requestId,deleted:true};
}

function createRequest_(user, data) {
  requireRole_(user,['PPK','ADMIN']);
  const selectionProcess=data.initialPreparation===true?'PERSIAPAN':requestedSelectionProcess_(data);
  if(selectionProcess==='MINI_KOMPETISI'&&!['NON_CONSTRUCTION','CONSTRUCTION'].includes(String(data.competitionType||'').toUpperCase()))throw new Error('Jenis kompetisi belum dipilih.');
  const selectedMethod=String(data.metodePengadaan||data.metodeEpurchasing||'E-Purchasing').trim();
  if(norm_(selectedMethod)!=='epurchasing')throw new Error('Pengajuan '+(selectedMethod||'metode ini')+' saat ini belum tersedia.');
  // Satu kali baca: sekaligus menentukan TA pengajuan ulang dan batas pagu.
  ensureRequestSchema_();
  const allUserRequests=rows_(sheet_(PBJWF.SHEETS.REQUESTS));
  const requestedPrevious=String(data.previousRequestId||'').trim();
  const previousYearRequest=requestedPrevious?allUserRequests.find(r=>String(r.request_id)===requestedPrevious):null;
  const selectedYear=previousYearRequest?pbjRequestYear2904_(previousYearRequest):pbjYear2904_(data.year,false);
  if(previousYearRequest&&data.year!==undefined&&Number(data.year)!==selectedYear)throw new Error('Tahun Anggaran pengajuan ulang harus sama dengan permohonan asal.');
  const rup = lookupRup_(data.kodeRup,selectedYear);
  if(rup.praDpa===true&&!requestedPrevious)throw new Error('RUP Paket Manual sudah didaftarkan Admin. Buka draft pada daftar Permohonan Saya untuk melengkapinya.');
  if (user.role === 'PPK' && user.opd && norm_(user.opd) !== norm_(rup.opd)) throw new Error('Kode RUP bukan milik OPD akun ini.');
  const sameRup=allUserRequests.filter(r=>pbjRequestYear2904_(r)===selectedYear&&String(r.kode_rup)===String(rup.kodeRup));
  const existing = null; // RUP dapat digunakan beberapa permohonan selama masih ada sisa pagu.
  const requestedPreviousId=requestedPrevious;
  let previous=null;
  if(requestedPreviousId){
    previous=sameRup.find(r=>String(r.request_id)===requestedPreviousId);
    if(!previous||!(previous.status===STATUS.DITOLAK_KEPALA || (previous.status===STATUS.BATAL&&Boolean(String(previous.order_cancelled_at||'').trim()))))throw new Error('Pengajuan ulang hanya untuk permohonan yang ditolak Kepala UKPBJ atau pesanan yang dibatalkan PPK setelah Handover.');
    if(previous.status===STATUS.BATAL&&user.role!=='PPK')throw new Error('Hanya PPK pemilik yang dapat mengajukan ulang pesanan yang dibatalkan.');
    if(user.role!=='ADMIN'&&previous.ppk_user_id!==user.user_id)throw new Error('Paket asal pengajuan ulang bukan milik akun ini.');
    const alreadyReapplied=rows_(sheet_(PBJWF.SHEETS.AUDIT)).some(a=>a.request_id===previous.request_id&&a.action==='REAPPLY_REQUEST');
    if(alreadyReapplied)throw new Error('Pengajuan ulang untuk paket ini sudah pernah dibuat.');
    // Metode, RUP dan identitas PPK tetap dari permohonan asal. Judul dan HPS boleh diubah.
    if(norm_(previous.metode_pengadaan||previous.metode_epurchasing)!==norm_(selectedMethod))throw new Error('Metode pengadaan harus mengikuti permohonan sebelumnya.');
    if(!String(previous.ppk_nama||'').trim()||!String(previous.ppk_email||'').trim())throw new Error('Data PPK permohonan sebelumnya belum lengkap. Hubungi admin UKPBJ.');
    const requestedHps=Number(data.hpsAlokasi);
    if(!Number.isSafeInteger(requestedHps)||requestedHps<=0)throw new Error('Total HPS harus lebih dari nol dan dalam rupiah penuh.');
    // Pakai hasil baca RUP di atas agar tidak membaca ulang seluruh Sheet permohonan.
    const allocated=sameRup.reduce((sum,r)=>['DRAFT','PERLU_KELENGKAPAN','DITOLAK_KEPALA','BATAL'].includes(String(r.status||''))?sum:sum+rupReservedValue_(r),0);
    const remaining=Math.max(0,Number(rup.pagu)-allocated);
    if(requestedHps>remaining)throw new Error('Total HPS melebihi sisa pagu RUP ('+remaining.toLocaleString('id-ID')+' tersisa).');
  } else {
    previous=null;
  }
  if (existing) throw new Error('Permohonan masih berjalan.');
  // Validasi sisi server: tidak dapat dilewati dengan mengubah input di browser.
  const validPpkName=String(previous?previous.ppk_nama:data.ppkNama||'').trim();
  if((validPpkName.match(/\p{L}/gu)||[]).length<3)throw new Error('Nama PPK minimal 3 huruf.');
  // Judul hanya label permohonan. Nama paket dan data RUP asli tidak ditimpa.
  // Pengajuan ulang boleh mengganti judul; RUP, metode dan identitas PPK tetap mengikuti asal.
  // Pengajuan ulang berantai boleh memakai judul asal tanpa membolehkan duplikat paket lain.
  const previousChainIds=new Set();
  let parent=previous;
  for(let i=0;i<20&&parent;i++){
    const id=String(parent.request_id||'');
    if(!id||previousChainIds.has(id))break;
    previousChainIds.add(id);
    const parentId=String(parent.previous_request_id||'');
    parent=parentId?allUserRequests.find(x=>String(x.request_id)===parentId):null;
  }
  const requestTitle=String(data.judulPermohonan||((selectionProcess==='MINI_KOMPETISI')?data.competitionTitle:'')||(previous?(previous.judul_permohonan||previous.nama_paket):'')||'').trim();
  const normalizedTitle=t=>String(t||'').normalize('NFKC').replace(/\s+/g,' ').trim().toLowerCase();
  if(user.role==='PPK'&&requestTitle&&allUserRequests.some(r=>pbjRequestYear2904_(r)===selectedYear&&String(r.ppk_user_id||'')===String(user.user_id)&&!previousChainIds.has(String(r.request_id))&&normalizedTitle(r.judul_permohonan||r.nama_paket)===normalizedTitle(requestTitle))){
    throw new Error('Judul permohonan ini sudah pernah dipakai di akun Anda. Gunakan judul yang berbeda.');
  }
  if(selectionProcess==='PERSIAPAN'&&requestTitle.length<5)throw new Error('Judul permohonan minimal 5 karakter.');
  if(requestTitle.length>180)throw new Error('Judul permohonan maksimal 180 karakter.');
  // HPS wajib angka rupiah penuh. Pagu besar dengan HPS di bawah Rp100 juta harus dikonfirmasi dan diberi alasan.
  const hpsAmount=Number(data.hpsAlokasi);
  if(!Number.isSafeInteger(hpsAmount)||hpsAmount<100000)throw new Error('HPS wajib diisi benar, minimal Rp100.000 (bukan Rp3, Rp10, atau Rp30).');
  const allocatedOther=sameRup.reduce((sum,r)=>['DRAFT','PERLU_KELENGKAPAN','DITOLAK_KEPALA','BATAL'].includes(String(r.status||''))?sum:sum+rupReservedValue_(r),0);
  const remainingForNew=Math.max(0,Number(rup.pagu)-allocatedOther);
  if(hpsAmount>remainingForNew)throw new Error('HPS melebihi sisa pagu RUP ('+remainingForNew.toLocaleString('id-ID')+' tersedia).');
  const needsLowReview=Number(rup.pagu)>=100000000&&hpsAmount<100000000;
  if(needsLowReview&&(data.hpsSmallConfirmed!==true||String(data.hpsSmallReason||'').trim().length<10))throw new Error('HPS di bawah Rp100 juta pada pagu besar harus diperiksa dan diberi alasan.');
  const id = requestIdForRup_(rup.kodeRup);
  const folder = createRequestFolder_(id, rup);
  const now = new Date();
  const reusedReport=sameRup.some(r=>rupHasHandover_(r)||Boolean(String(r.order_cancelled_at||'').trim())||['SIAP_PROSES_INAPROC','PROSES_INAPROC','SELESAI'].includes(String(r.status||'')));
  const obj = {report_cutoff_at:reusedReport?now:'',request_id:id,year:rup.tahun||selectedYear,kode_rup:rup.kodeRup,nama_paket:rup.namaPaket,judul_permohonan:requestTitle||rup.namaPaket,opd:rup.opd,ppk_user_id:user.user_id,jenis:rup.jenis,cara:rup.cara,metode_pengadaan:rup.metode,metode_epurchasing:'E-Purchasing',pagu:rup.pagu,sumber_dana:rup.sumberDana,waktu_pemilihan:rup.waktuPemilihan,status:STATUS.DRAFT,current_round:1,folder_id:folder.getId(),created_at:now,updated_at:now,notes:previous?String(previous.notes||''):String(data.notes||''),selection_process:selectionProcess,ppk_nama:previous?String(previous.ppk_nama||''):String(data.ppkNama||'').trim(),ppk_email:previous?String(previous.ppk_email||''):String(data.ppkEmail||'').trim(),hps_alokasi:Number(data.hpsAlokasi)||0,workflow_scheme:selectionProcess==='PERSIAPAN'?'KAJI_ULANG_2026':'',program:rup.program||'',kegiatan:rup.kegiatan||'',sub_kegiatan:rup.subKegiatan||'',produk_dalam_negeri:rup.pdn||'',previous_request_id:previous?previous.request_id:'',...(selectionProcess==='MINI_KOMPETISI'?requestFormPatch_(data,rup):{})};
  appendObj_(sheet_(PBJWF.SHEETS.REQUESTS), obj); audit_(user,'CREATE_REQUEST',id,{kodeRup:rup.kodeRup,previousRequestId:obj.previous_request_id,...(needsLowReview?{hpsReviewNote:String(data.hpsSmallReason||'').trim(),hpsAmount}: {})});
  if(previous){audit_(user,'REAPPLY_REQUEST',previous.request_id,{newRequestId:id});touchRequest_(previous.request_id);}
  return publicRequest_(obj);
}

// ===== v27.9 DIRECT BINARY / RESUMABLE DRIVE UPLOAD =====
// Browser tidak menerima OAuth token. Apps Script hanya membuka resumable session
// dengan token deployer, lalu mengirim session URI sekali pakai ke browser.
function ensureDirectUploadSecret_() {
  const props=PropertiesService.getScriptProperties();
  let secret=props.getProperty('TRAXPBJ_DIRECT_UPLOAD_SECRET');
  if(!secret){secret=[Utilities.getUuid(),Utilities.getUuid(),randomToken_()].join('-');props.setProperty('TRAXPBJ_DIRECT_UPLOAD_SECRET',secret);}
  return secret;
}

function b64WebText_(text){return Utilities.base64EncodeWebSafe(String(text),Utilities.Charset.UTF_8).replace(/=+$/,'');}
function b64WebDecodeText_(text){let s=String(text||'');while(s.length%4)s+='=';return Utilities.newBlob(Utilities.base64DecodeWebSafe(s)).getDataAsString();}
function safeTextEqual_(a,b){a=String(a||'');b=String(b||'');if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function signDirectUploadTicket_(claims){const body=b64WebText_(JSON.stringify(claims));const sig=Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(body,ensureDirectUploadSecret_(),Utilities.Charset.UTF_8)).replace(/=+$/,'');return body+'.'+sig;}
function readDirectUploadTicket_(ticket){const parts=String(ticket||'').split('.');if(parts.length!==2)throw new Error('Sesi upload tidak valid. Ulangi upload.');const expected=Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(parts[0],ensureDirectUploadSecret_(),Utilities.Charset.UTF_8)).replace(/=+$/,'');if(!safeTextEqual_(parts[1],expected))throw new Error('Sesi upload tidak valid. Ulangi upload.');let claims;try{claims=JSON.parse(b64WebDecodeText_(parts[0]));}catch(_){throw new Error('Sesi upload tidak valid. Ulangi upload.');}if(!claims||Number(claims.exp||0)<Date.now())throw new Error('Sesi upload sudah kedaluwarsa. Ulangi upload.');return claims;}

function docTypeLabel_(docType){
  const map={SURAT_PERMOHONAN:'Surat Permohonan E-Purchasing',SK_PPK:'SK Pengangkatan PPK',DPA_ANGGARAN:'Dokumen DPA Anggaran',SCREENSHOT_RUP:'Screenshot RUP',KAK:'KAK - Spesifikasi Teknis',HPS:'HPS',RANCANGAN_KONTRAK:'Rancang Kontrak',SURAT_PERINTAH_POKJA:'Surat Perintah Pokja'};
  return map[String(docType||'')]||String(docType||'Dokumen').replace(/_/g,' ');
}
function fileExtension_(name){const m=String(name||'').match(/(\.[A-Za-z0-9]{1,8})$/);return m?m[1].toLowerCase():'';}
function isPreparationReplacementStage_(req,purpose){return String(purpose||'').toUpperCase()==='DOCUMENT'&&['DRAFT','PERLU_KELENGKAPAN'].includes(String(req&&req.status||''));}
// Nama file sesuai judul per permohonan. Nama RUP tetap disimpan terpisah.
function requestDocumentTitle_(req){
  return String(req&&(req.judul_permohonan||req.nama_paket)||'').trim();
}
function prettyDocumentFileName_(label,packageName,version,sourceName){
  const ext=fileExtension_(sourceName),clean=x=>sanitizeFileName_(String(x||'').replace(/[_]+/g,' ')).replace(/\s+-\s+-+/g,' - ');
  const base=(clean(label)||'Dokumen')+' - '+(clean(packageName)||'Paket');
  const rev=Number(version)>1?' - Revisi '+Number(version):'';
  const maxBase=Math.max(20,150-ext.length-rev.length);
  return base.slice(0,maxBase).trim()+rev+ext;
}

const MINI_DOCS={
  BA_HASIL_REVIU:'Dokumen Persiapan Pengadaan',
  SURAT_PENYAMPAIAN_HASIL:'Surat Penyampaian Hasil Pemilihan',
  BA_PERSETUJUAN_POKJA:'Berita Acara Persetujuan Pokja',
  BA_PERSETUJUAN:'Berita Acara Persetujuan Perubahan Kompetisi',
  BA_PEMBATALAN:'Berita Acara Pembatalan Kompetisi',
  BA_HASIL_EVALUASI:'Berita Acara Hasil Evaluasi Mini Kompetisi',
  SURAT_PENETAPAN_PA_KPA:'Surat Penetapan Pemenang PA/KPA'
};
function kajiDocAllowed_(user,req,type){
  requireRole_(user,['POKJA','ADMIN']);
  return type==='BA_KAJI_ULANG'&&isKajiWorkflow_(req)&&['DITUGASKAN_POKJA','REVIU_POKJA','REVIU_ULANG'].includes(req.status);
}
function miniDocAllowed_(user,req,type){
  requireRole_(user,['POKJA','ADMIN']);
  if(requestSelectionProcess_(req)!=='MINI_KOMPETISI'||!MINI_DOCS[type])throw new Error('Dokumen ini hanya untuk Mini Kompetisi.');
  const stage=String(req.mini_stage||'');
  if(type==='BA_HASIL_REVIU'||type==='BA_PERSETUJUAN_POKJA')return [STATUS.REVIU_POKJA,STATUS.REVIU_ULANG].includes(req.status)||(isKajiWorkflow_(req)&&req.status===STATUS.SIAP_INAPROC&&stage==='SIAP_TAYANG');
  if(req.status!==STATUS.SIAP_INAPROC)return false;
  if(type==='SURAT_PENYAMPAIAN_HASIL')return stage==='EVALUASI';
  if(type==='BA_PERSETUJUAN')return stage==='TAYANG';
  if(type==='BA_PEMBATALAN')return stage==='TAYANG'||stage==='EVALUASI';
  return stage==='TAYANG'||stage==='EVALUASI';
}
function miniRequireDoc_(req,type,since){
  const doc=currentDocs_(req.request_id).find(d=>d.doc_type===type);
  if(!doc||since&&new Date(doc.uploaded_at).getTime()<=new Date(since).getTime())throw new Error(MINI_DOCS[type]+' wajib diunggah untuk tahap ini.');
  return doc;
}
function miniRequireReviewDocs_(req){
  // Reviu ulang dapat memakai BA yang masih aktif. Jangan menolak dokumen
  // hanya karena tanggal unggahnya sebelum kompetisi dinyatakan gagal.
  // BA hasil reviu dan BA persetujuan tetap harus dua dokumen terpisah.
  const docs=currentDocs_(req.request_id);
  ['BA_HASIL_REVIU','BA_PERSETUJUAN_POKJA'].forEach(type=>{
    if(!docs.some(d=>String(d.doc_type)===type))throw new Error(MINI_DOCS[type]+' belum diunggah.');
  });
}
function miniWorkflow_(user,payload){
  requireRole_(user,['POKJA','ADMIN']);
  const req=getRequestAuthorized_(user,payload.requestId),action=String(payload.step||'').toUpperCase(),stage=String(req.mini_stage||'');
  if(requestSelectionProcess_(req)!=='MINI_KOMPETISI')throw new Error('Tahapan ini hanya untuk Mini Kompetisi.');
  if(req.status!==STATUS.SIAP_INAPROC)throw new Error('Tahap pemilihan belum dapat diproses.');
  const note=String(payload.note||'').trim().slice(0,2000),now=new Date(),patch={updated_at:now};
  if(action==='TAYANG'&&stage==='SIAP_TAYANG'){
    patch.mini_stage='TAYANG';patch.mini_tayang_at=now;
  }else if(action==='PERUBAHAN'&&stage==='TAYANG'){
    if(!note)throw new Error('Uraian perubahan wajib diisi.');
    // BA Persetujuan Perubahan tidak wajib, catatan perubahan tetap tersimpan.
    const end=String(payload.scheduleEndDate||'').trim(),completion=String(payload.completionDate||'').trim();
    if(end){if(!/^\d{4}-\d{2}-\d{2}$/.test(end)||end<String(req.schedule_start_date||''))throw new Error('Tanggal akhir penawaran tidak sesuai.');patch.schedule_end_date=end;}
    if(completion){if(!/^\d{4}-\d{2}-\d{2}$/.test(completion)||completion<String(end||req.schedule_end_date||''))throw new Error('Tanggal penyelesaian tidak sesuai.');patch.completion_date=completion;}
    patch.mini_last_change_at=now;
  }else if((action==='BATAL'||action==='GAGAL')&&(stage==='TAYANG'||stage==='EVALUASI')){
    if(!note)throw new Error('Alasan '+(action==='BATAL'?'pembatalan':'gagal kompetisi')+' wajib diisi.');
    if(action==='BATAL')miniRequireDoc_(req,'BA_PEMBATALAN',req.mini_tayang_at);
    if(action==='BATAL'){patch.status=STATUS.BATAL;patch.mini_stage='BATAL';}
    else{patch.status=STATUS.PERLU_PERBAIKAN_PPK;patch.mini_stage='GAGAL';patch.mini_failure_at=now;}
  }else if(action==='EVALUASI'&&stage==='TAYANG'){
    patch.mini_stage='EVALUASI';
  }else if(action==='HANDOVER'&&stage==='EVALUASI'){
    miniRequireDoc_(req,'BA_HASIL_EVALUASI',req.mini_tayang_at);
    if(isNewKaji2817_(req))miniRequireDoc_(req,'SURAT_PENYAMPAIAN_HASIL',null);
    if(Number(req.pagu)>100000000000)miniRequireDoc_(req,'SURAT_PENETAPAN_PA_KPA',req.mini_tayang_at);
    patch.mini_stage='HANDOVER';patch.mini_handover_at=now;
  }else throw new Error('Tahap pemilihan sudah berubah. Perbarui halaman.');
  ensureRequestSchema_();updateRequest_(req.request_id,patch);
  audit_(user,'MINI_'+action,req.request_id,{note:note,round:Number(req.current_round)||1, ...(action==='PERUBAHAN'?{scheduleEndDate:patch.schedule_end_date||'',completionDate:patch.completion_date||''}:{})});
  if(action==='HANDOVER')bestEffortMail_('HANDOVER:'+req.request_id,req.ppk_email,requestMailSubject_('Penyampaian Hasil Pemilihan',req),handoverMailBody_(req,'Mini Kompetisi'));
  if(action==='GAGAL'){
    appendNote_(user,req.request_id,'MINI_KOMPETISI','PERLU_PERBAIKAN',note);
    notifyPpkStatus_(req,'MINI_GAGAL',note,String(now.getTime()));
  }
  if(action==='BATAL')notifyPpkStatus_(req,'MINI_BATAL',note);
  return publicRequest_(getRequest_(req.request_id));
}

// Arsip proses Negosiasi disimpan terpisah dari dokumen Mini Kompetisi.
const NEGO_DOCS={
  SURAT_PENYAMPAIAN_HASIL:'Surat Penyampaian Hasil Pemilihan',
  NEGO_BA_HASIL_REVIU:'Berita Acara Hasil Reviu Dokumen Pemilihan Paket Negosiasi',
  NEGO_BA_HASIL_EVALUASI:'Berita Acara Hasil Evaluasi Kesepakatan Negosiasi Harga',
  NEGO_SURAT_PENETAPAN_PA_KPA:'Surat Penetapan Pemenang PA/KPA'
};
function negoDocAllowed_(user,req,type){
  requireRole_(user,['POKJA','ADMIN']);
  if(requestSelectionProcess_(req)!=='NEGOSIASI'||!NEGO_DOCS[type])throw new Error('Dokumen ini hanya untuk Negosiasi.');
  if(type==='SURAT_PENYAMPAIAN_HASIL')return req.status===STATUS.SIAP_INAPROC&&['SIAP_NEGOSIASI','NEGOSIASI','HASIL_NEGOSIASI'].includes(String(req.nego_stage||''));
  return req.status===STATUS.SIAP_INAPROC&&['SIAP_NEGOSIASI','NEGOSIASI','HASIL_NEGOSIASI'].includes(String(req.nego_stage||''));
}
function negoWorkflow_(user,payload){
  requireRole_(user,['POKJA','ADMIN']);
  const req=getRequestAuthorized_(user,payload.requestId),step=String(payload.step||'').toUpperCase(),stage=String(req.nego_stage||'');
  if(requestSelectionProcess_(req)!=='NEGOSIASI')throw new Error('Tahapan ini hanya untuk Negosiasi.');
  if(req.status!==STATUS.SIAP_INAPROC||!['SIAP_NEGOSIASI','NEGOSIASI','HASIL_NEGOSIASI'].includes(stage)||!['HANDOVER','BATAL'].includes(step))throw new Error('Tahapan Negosiasi sudah berubah. Perbarui halaman.');
  if(step==='BATAL'){
    // ORBITA hanya mencatat pembatalan yang sudah terjadi di INAPROC; tidak membatalkan transaksi INAPROC.
    if(String(payload.reason||'')!=='PESANAN_TIDAK_DAPAT_DIPENUHI')throw new Error('Pilih alasan pembatalan yang sesuai.');
    if(payload.inaprocCancelled!==true)throw new Error('Pastikan Negosiasi sudah dibatalkan di INAPROC.');
    const extra=String(payload.note||'').trim();
    if(extra.length>500)throw new Error('Catatan maksimal 500 karakter.');
    const reason='Pesanan tidak bisa dipenuhi oleh penyedia';
    const explanation=extra?reason+'. '+extra:reason+'.';
    const now=new Date();
    updateRequest_(req.request_id,{status:STATUS.BATAL,nego_stage:'BATAL',updated_at:now});
    audit_(user,'NEGO_BATAL',req.request_id,{reason, note:explanation,source:'INAPROC',round:Number(req.current_round)||1,previousStatus:req.status,previousStage:stage});
    notifyPpkStatus_(req,'NEGO_BATAL',explanation,String(now.getTime()));
    return publicRequest_(getRequest_(req.request_id));
  }
  // Satu pembacaan dokumen aktif untuk semua validasi. Tidak perlu request tambahan ke Sheet.
  const docs=currentDocs_(req.request_id),required=['NEGO_BA_HASIL_REVIU','NEGO_BA_HASIL_EVALUASI'];
  if(Number(req.pagu)>100000000000)required.push('NEGO_SURAT_PENETAPAN_PA_KPA');
  for(const type of required){if(!docs.some(doc=>doc.doc_type===type))throw new Error(NEGO_DOCS[type]+' wajib diunggah sebelum handover ke PPK.');}
  if(isNewKaji2817_(req)&&!docs.some(d=>d.doc_type==='SURAT_PENYAMPAIAN_HASIL'))throw new Error('Unggah Surat Penyampaian Hasil Pemilihan sebelum handover.');
  const now=new Date();ensureRequestSchema_();updateRequest_(req.request_id,{nego_stage:'HANDOVER',nego_handover_at:now,updated_at:now});
  audit_(user,'NEGO_HANDOVER',req.request_id,{round:Number(req.current_round)||1,documents:required});
  bestEffortMail_('HANDOVER:'+req.request_id,req.ppk_email,requestMailSubject_('Penyampaian Hasil Pemilihan',req),handoverMailBody_(req,'Negosiasi'));
  return publicRequest_(getRequest_(req.request_id));
}

function directUploadContext_(user,payload){
  const purpose=String(payload.purpose||'DOCUMENT').toUpperCase();
  const requestId=String(payload.requestId||'').trim();
  const req=purpose==='BROADCAST'?(requireRole_(user,['ADMIN']),{request_id:'',folder_id:getOrCreateChildFolder_(getOrCreateWorkflowFolder_(),'BROADCAST').getId()}):purpose==='SIRUP_LETTER'?(psrAccess_(user,requestId,true),{request_id:requestId,folder_id:psrFolder_().getId()}):getRequestAuthorized_(user,requestId);
  const meta=payload.file||{};
  const safeName=sanitizeFileName_(meta.name||'');
  const mimeType=String(meta.mimeType||'application/octet-stream').slice(0,160);
  const sizeBytes=Number(meta.sizeBytes||0);
  if(!safeName)throw new Error('File belum dipilih.');
  if(!Number.isFinite(sizeBytes)||sizeBytes<=0)throw new Error('File kosong.');
  if(sizeBytes>PBJWF.MAX_FILE_BYTES)throw new Error('Ukuran file maksimal 10 MB.');
  let docType='';
  if(purpose==='SIRUP_LETTER'){
    if(!/\.pdf$/i.test(safeName)||!['application/pdf','application/octet-stream'].includes(mimeType)||sizeBytes>PSR.MAX_PDF)throw new Error('Surat harus PDF maksimal 5 MB.');
    docType='SIRUP_SURAT';
  }else if(purpose==='BROADCAST'){
    if(!/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|jpg|jpeg|png|zip)$/i.test(safeName))throw new Error('Lampiran hanya PDF, Office, gambar, atau ZIP.');
    docType='BROADCAST_ATTACHMENT';
  }else if(purpose==='KAJI_DOCUMENT'){
    docType=String(payload.docType||'');
    if(!kajiDocAllowed_(user,req,docType))throw new Error('Tahap Kaji Ulang belum aktif.');
    if(!/\.(pdf|doc|docx)$/i.test(safeName))throw new Error('BA Kaji Ulang harus PDF, DOC, atau DOCX.');
  }else if(purpose==='DOCUMENT'){
    requireRole_(user,['PPK','ADMIN']);
    if(!['DRAFT','PERLU_KELENGKAPAN','PERLU_PERBAIKAN_PPK'].includes(req.status)&&user.role!=='ADMIN')throw new Error('Dokumen tidak dapat diubah pada status ini.');
    docType=String(payload.docType||'').trim();
    if(!activeDocConfig_().some(x=>x.doc_type===docType))throw new Error('Jenis dokumen tidak dikenali.');
  }else if(purpose==='MINI_DOCUMENT'){
    docType=String(payload.docType||'').trim();
    if(!miniDocAllowed_(user,req,docType))throw new Error('Dokumen tidak dapat diunggah pada tahap ini.');
    if(!/\.(pdf|doc|docx)$/i.test(safeName))throw new Error('Gunakan file PDF, DOC, atau DOCX.');
  }else if(purpose==='NEGO_DOCUMENT'){
    docType=String(payload.docType||'').trim();
    if(!negoDocAllowed_(user,req,docType))throw new Error('Dokumen tidak dapat diunggah pada tahap ini.');
    if(!/\.pdf$/i.test(safeName)||!['application/pdf','application/octet-stream'].includes(mimeType))throw new Error('Dokumen Negosiasi harus PDF maksimal 10 MB.');
  }else if(purpose==='ASSIGNMENT'){
    requireRole_(user,['KEPALA_UKPBJ','ADMIN']);
    if(![STATUS.MENUNGGU_DISPOSISI,STATUS.DIAJUKAN].includes(req.status))throw new Error('Paket belum siap didisposisikan.');
    if(!/\.(pdf|doc|docx)$/i.test(safeName))throw new Error('Surat perintah harus berupa PDF, DOC, atau DOCX.');
    docType='SURAT_PERINTAH_POKJA';
  }else throw new Error('Tujuan upload tidak dikenali.');
  // Tidak mengganti folder dokumen produksi.
  return {purpose:purpose,req:req,docType:docType,safeName:safeName,mimeType:mimeType,sizeBytes:sizeBytes};
}

function beginDirectUpload_(user,payload){
  const ctx=directUploadContext_(user,payload);
  const nonce=Utilities.getUuid().replace(/-/g,'');
  const tempName='TMP_DIRECT_'+nonce+'_'+ctx.safeName;
  const metadata={name:tempName,parents:[String(ctx.req.folder_id)],mimeType:ctx.mimeType};
  const endpoint='https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id%2Cname%2CmimeType%2Csize%2CwebViewLink';
  const response=UrlFetchApp.fetch(endpoint,{method:'post',contentType:'application/json; charset=UTF-8',headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken(),'X-Upload-Content-Type':ctx.mimeType,'X-Upload-Content-Length':String(ctx.sizeBytes)},payload:JSON.stringify(metadata),muteHttpExceptions:true,followRedirects:false});
  const code=response.getResponseCode();
  const headers=response.getAllHeaders?response.getAllHeaders():response.getHeaders();
  const sessionUrl=String(headers.Location||headers.location||'');
  if(code<200||code>=300||!sessionUrl)throw new Error('Google Drive belum dapat membuka sesi upload. Coba lagi.');
  const exp=Date.now()+30*60*1000;
  const ticket=signDirectUploadTicket_({v:2,purpose:ctx.purpose,requestId:ctx.req.request_id,docType:ctx.docType,fileName:ctx.safeName,mimeType:ctx.mimeType,sizeBytes:ctx.sizeBytes,userId:String(user.user_id),folderId:String(ctx.req.folder_id),tempName:tempName,sessionHash:hash_(sessionUrl),nonce:nonce,exp:exp});
  return {mode:'DIRECT_RESUMABLE',sessionUrl:sessionUrl,ticket:ticket,expiresAt:new Date(exp).toISOString(),fileName:ctx.safeName,sizeBytes:ctx.sizeBytes};
}

function directDriveMeta_(f){return {id:f.getId(),name:f.getName(),mimeType:f.getMimeType(),size:String(f.getSize()),webViewLink:f.getUrl()};}
function findDirectTempFile_(claims){
  try{
    const folder=DriveApp.getFolderById(String(claims.folderId||'')),it=folder.getFilesByName(String(claims.tempName||''));
    while(it.hasNext()){
      const f=it.next();if(f.isTrashed&&f.isTrashed())continue;
      if(Number(f.getSize())===Number(claims.sizeBytes))return f;
    }
  }catch(_){ }
  return null;
}
function probeDirectUpload_(user,payload){
  const claims=readDirectUploadTicket_(payload.ticket||'');
  if(String(claims.userId)!==String(user.user_id))throw new Error('Sesi upload bukan milik akun ini.');
  if(String(claims.requestId)!==String(payload.requestId||''))throw new Error('Sesi upload tidak sesuai paket.');
  if(String(claims.purpose)!==String(payload.purpose||''))throw new Error('Sesi upload tidak sesuai proses.');
  const sessionUrl=String(payload.sessionUrl||'').trim();if(!sessionUrl)throw new Error('Sesi upload tidak tersedia.');
  if(!claims.sessionHash||!safeTextEqual_(String(claims.sessionHash),String(hash_(sessionUrl))))throw new Error('Sesi upload tidak valid. Ulangi upload.');
  const ready=findDirectTempFile_(claims);if(ready)return {complete:true,offset:Number(claims.sizeBytes),drive:directDriveMeta_(ready)};
  let response;
  try{response=UrlFetchApp.fetch(sessionUrl,{method:'put',headers:{'Content-Range':'bytes */'+String(claims.sizeBytes)},payload:'',muteHttpExceptions:true,followRedirects:false});}
  catch(_){return {complete:false,offset:0,temporary:true};}
  const code=response.getResponseCode(),headers=response.getAllHeaders?response.getAllHeaders():response.getHeaders();
  if(code>=200&&code<300){
    let data={};try{data=JSON.parse(response.getContentText()||'{}');}catch(_){ }
    if(data&&data.id)return {complete:true,offset:Number(claims.sizeBytes),drive:data};
    const found=findDirectTempFile_(claims);if(found)return {complete:true,offset:Number(claims.sizeBytes),drive:directDriveMeta_(found)};
  }
  if(code===308){const range=String(headers.Range||headers.range||''),m=range.match(/bytes=0-(\d+)/i),offset=m?Number(m[1])+1:0;return {complete:false,offset:offset,code:code};}
  if(code===404||code===410)return {complete:false,offset:0,expired:true,code:code};
  return {complete:false,offset:0,temporary:code>=500||code===429,code:code};
}

function verifyDirectUploadClaims_(user,payload,purpose){
  const claims=readDirectUploadTicket_(payload.ticket||'');
  if(String(claims.userId)!==String(user.user_id))throw new Error('Sesi upload bukan milik akun ini.');
  if(String(claims.purpose)!==String(purpose))throw new Error('Sesi upload tidak sesuai proses.');
  if(String(claims.requestId)!==String(payload.requestId||''))throw new Error('Sesi upload tidak sesuai paket.');
  return claims;
}

// Upload pengganti pada satu tahap memakai nomor versi yang sama.
// Dokumen lama tetap diarsipkan (is_current=false) agar riwayat tidak hilang.
// Setelah permohonan dikirim / dikembalikan untuk putaran baru, nomor versi naik.
function documentVersionForUpload_(all,req,purpose){
  if(!all.length)return 1;
  const maxVersion=all.reduce((n,d)=>Math.max(n,Number(d.version)||0),0);
  const current=all.filter(d=>truthy_(d.is_current)).sort((a,b)=>new Date(b.uploaded_at||0)-new Date(a.uploaded_at||0))[0];
  if(!current)return maxVersion+1;
  let since=null;
  if(purpose==='KAJI_DOCUMENT')since=req.review_started_at;
  else if(purpose==='DOCUMENT'&&req.status==='PERLU_PERBAIKAN_PPK')since=req.review_completed_at||req.review_started_at||req.submitted_at;
  else if(purpose==='MINI_DOCUMENT')since=req.mini_last_change_at||null;
  else if(purpose==='NEGO_DOCUMENT')since=req.nego_started_at||null;
  if(since){
    const boundary=new Date(since).getTime(),uploaded=new Date(current.uploaded_at||0).getTime();
    if(Number.isFinite(boundary)&&Number.isFinite(uploaded)&&uploaded<boundary)return maxVersion+1;
  }
  return maxVersion;
}

function existingDirectDoc_(requestId,fileId){return rows_(sheet_(PBJWF.SHEETS.DOCS)).find(d=>String(d.request_id)===String(requestId)&&String(d.drive_file_id)===String(fileId))||null;}

function getVerifiedDirectDriveFile_(claims,fileId){
  
  fileId=String(fileId||'').trim();if(!fileId)throw new Error('Google Drive tidak mengembalikan ID file.');
  let f,lastErr;
  for(let i=0;i<3&&!f;i++){try{f=DriveApp.getFileById(fileId);}catch(err){lastErr=err;if(i<2)Utilities.sleep(180);}}
  if(!f)throw new Error('File hasil upload belum dapat diverifikasi di Google Drive.'+(lastErr?'':''));
  if(f.isTrashed&&f.isTrashed())throw new Error('File hasil upload sudah tidak tersedia.');
  if(String(f.getName())!==String(claims.tempName))throw new Error('File hasil upload tidak sesuai sesi.');
  if(Number(f.getSize())!==Number(claims.sizeBytes))throw new Error('Ukuran file hasil upload tidak sesuai. Ulangi upload.');
  let parentOk=false;const parents=f.getParents();while(parents.hasNext()){if(String(parents.next().getId())===String(claims.folderId)){parentOk=true;break;}}
  if(!parentOk)throw new Error('Lokasi file hasil upload tidak sesuai paket.');
  return f;
}

function finalizeDirectUpload_(user,payload){
  const uploadPurpose=String(payload.purpose||'DOCUMENT').toUpperCase();
  if(['MINI_DOCUMENT','NEGO_DOCUMENT','KAJI_DOCUMENT'].includes(uploadPurpose))requireRole_(user,['POKJA','ADMIN']);else requireRole_(user,['PPK','ADMIN']);
  const claims=verifyDirectUploadClaims_(user,payload,uploadPurpose);
  if(String(claims.docType)!==String(payload.docType||''))throw new Error('Jenis dokumen tidak sesuai sesi upload.');
  const already=existingDirectDoc_(claims.requestId,payload.driveFileId);if(already)return already;
  
  const driveFile=getVerifiedDirectDriveFile_(claims,payload.driveFileId);
  return withWorkflowLock_(()=>{
    const existing=existingDirectDoc_(claims.requestId,payload.driveFileId);if(existing)return existing;
    const reqHit=getRequestHitAuthorized_(user,claims.requestId),req=reqHit.obj;
    if(uploadPurpose==='KAJI_DOCUMENT'){if(!kajiDocAllowed_(user,req,claims.docType))throw new Error('Tahap Kaji Ulang telah berubah.');}
    else if(uploadPurpose==='MINI_DOCUMENT'){if(!miniDocAllowed_(user,req,claims.docType))throw new Error('Tahap dokumen telah berubah.');}
    else if(uploadPurpose==='NEGO_DOCUMENT'){if(!negoDocAllowed_(user,req,claims.docType))throw new Error('Tahap dokumen telah berubah.');}
    else if(!['DRAFT','PERLU_KELENGKAPAN','PERLU_PERBAIKAN_PPK'].includes(req.status)&&user.role!=='ADMIN')throw new Error('Dokumen tidak dapat diubah pada status ini.');
    const cfg=uploadPurpose==='KAJI_DOCUMENT'?{label:'BA Hasil Reviu Kaji Ulang'}:uploadPurpose==='MINI_DOCUMENT'?{label:MINI_DOCS[claims.docType]}:uploadPurpose==='NEGO_DOCUMENT'?{label:NEGO_DOCS[claims.docType]}:activeDocConfig_().find(x=>x.doc_type===claims.docType);if(!cfg)throw new Error('Jenis dokumen tidak dikenali.');
    const docsSh=sheet_(PBJWF.SHEETS.DOCS);const all=rows_(docsSh).filter(x=>x.request_id===req.request_id&&x.doc_type===claims.docType);
    const current=all.filter(x=>truthy_(x.is_current)).sort((a,b)=>new Date(b.uploaded_at||0)-new Date(a.uploaded_at||0))[0]||null;
    const replaceOnly=isPreparationReplacementStage_(req,uploadPurpose)&&current;
    const version=replaceOnly?Math.max(1,Number(current.version)||1):documentVersionForUpload_(all,req,uploadPurpose);
    const displayName=prettyDocumentFileName_(cfg.label,requestDocumentTitle_(req),version,claims.fileName);
    driveFile.setName(displayName);
    const uploadedAt=new Date();
    let obj;
    if(replaceOnly){
      const hit=findRow_(docsSh,'doc_id',current.doc_id);if(!hit)throw new Error('Dokumen lama tidak ditemukan.');
      const previousFileId=String(current.drive_file_id||'');
      const patch={doc_label:cfg.label,version:version,drive_file_id:driveFile.getId(),drive_url:driveFile.getUrl(),file_name:displayName,mime_type:claims.mimeType,size_bytes:Number(claims.sizeBytes),uploader_user_id:user.user_id,uploaded_at:uploadedAt,is_current:true};
      updateRow_(docsSh,hit.row,patch);
      obj={...current,...patch};
      try{if(previousFileId&&previousFileId!==String(driveFile.getId()))DriveApp.getFileById(previousFileId).setTrashed(true);}catch(_){ }
    }else{
      all.filter(x=>truthy_(x.is_current)).forEach(x=>{const hit=findRow_(docsSh,'doc_id',x.doc_id);if(hit)updateRow_(docsSh,hit.row,{is_current:false});});
      obj={doc_id:id_('DOC'),request_id:req.request_id,doc_type:claims.docType,doc_label:cfg.label,version:version,drive_file_id:driveFile.getId(),drive_url:driveFile.getUrl(),file_name:displayName,mime_type:claims.mimeType,size_bytes:Number(claims.sizeBytes),uploader_user_id:user.user_id,uploaded_at:uploadedAt,is_current:true};
      appendObj_(docsSh,obj);
    }
    const docTouchAt=new Date();updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),reqHit.row,{updated_at:docTouchAt});obj._requestUpdatedAt=docTouchAt.toISOString();obj._audit=audit_(user,'UPLOAD_DOCUMENT',req.request_id,{docType:claims.docType,version:version,fileName:displayName,mode:'DIRECT_RESUMABLE',replacement:all.length>0&&version===Math.max(...all.map(x=>Number(x.version)||0)),initialReplacement:Boolean(replaceOnly)});return obj;
  });
}

function assignPokjaDirect_(user,payload){
  requireRole_(user,['KEPALA_UKPBJ','ADMIN']);
  const claims=verifyDirectUploadClaims_(user,payload,'ASSIGNMENT');
  const existingDoc=existingDirectDoc_(claims.requestId,payload.driveFileId);
  let driveFile=null;if(!existingDoc)driveFile=getVerifiedDirectDriveFile_(claims,payload.driveFileId);
  const assigned=withWorkflowLock_(()=>{
    let req=getRequestAuthorized_(user,claims.requestId);
    let pokja=findRow_(sheet_(PBJWF.SHEETS.POKJA),'pokja_id',String(payload.pokjaId||''));if(!pokja||!truthy_(pokja.obj.active))throw new Error('Pokja tidak aktif atau tidak ditemukan.');assertPokjaSameYear2905_(req,pokja.obj);
    let doc=existingDirectDoc_(claims.requestId,payload.driveFileId);
    if(doc&&String(req.assigned_pokja_id||'')===String(pokja.obj.pokja_id)&&[STATUS.DITUGASKAN_POKJA,STATUS.REVIU_POKJA,STATUS.PERLU_PERBAIKAN_PPK,STATUS.REVIU_ULANG,STATUS.SIAP_INAPROC,STATUS.PROSES_INAPROC,STATUS.SELESAI].includes(req.status))return {...publicRequest_(req),assignment_document:doc};
    if(![STATUS.MENUNGGU_DISPOSISI,STATUS.DIAJUKAN].includes(req.status))throw new Error('Paket belum siap didisposisikan.');
    ensureRequestSchema_();const docsSh=sheet_(PBJWF.SHEETS.DOCS),docType='SURAT_PERINTAH_POKJA';
    if(!doc){const previous=rows_(docsSh).filter(d=>d.request_id===req.request_id&&d.doc_type===docType);const version=previous.reduce((n,d)=>Math.max(n,Number(d.version)||0),0)+1;const displayName=prettyDocumentFileName_('Surat Perintah Pokja',requestDocumentTitle_(req),version,claims.fileName);driveFile.setName(displayName);const now=new Date();doc={doc_id:id_('DOC'),request_id:req.request_id,doc_type:docType,doc_label:'Surat Perintah Pokja',version:version,drive_file_id:driveFile.getId(),drive_url:driveFile.getUrl(),file_name:displayName,mime_type:claims.mimeType,size_bytes:Number(claims.sizeBytes),uploader_user_id:user.user_id,uploaded_at:now,is_current:true};appendObj_(docsSh,doc);previous.filter(d=>truthy_(d.is_current)).forEach(d=>{const hit=findRow_(docsSh,'doc_id',d.doc_id);if(hit)updateRow_(docsSh,hit.row,{is_current:false});});audit_(user,'UPLOAD_DOCUMENT',req.request_id,{docType:docType,version:version,fileName:displayName,mode:'DIRECT_RESUMABLE'});}
    const now=new Date();updateRequest_(req.request_id,{status:STATUS.DITUGASKAN_POKJA,head_user_id:user.user_id,assigned_pokja_id:pokja.obj.pokja_id,assigned_at:now,sop_started_at:now,updated_at:now});appendNote_(user,req.request_id,'DISPOSISI','DITUGASKAN',String(payload.note||('Ditugaskan kepada '+pokja.obj.nama)));audit_(user,'ASSIGN_POKJA',req.request_id,{pokjaId:pokja.obj.pokja_id,pokjaName:pokja.obj.nama,orderDocId:doc.doc_id,sopStartedAt:now.toISOString(),uploadMode:'DIRECT_RESUMABLE'});return {...publicRequest_(getRequest_(req.request_id)),assignment_document:doc};
  });
  notifyPokjaStatus_(assigned,'DISPOSISI',String(payload.note||''),'initial');
  return assigned;
}

function uploadDocument_(user, payload) {
  const purpose=String(payload.purpose||'').toUpperCase(),mini=purpose==='MINI_DOCUMENT',nego=purpose==='NEGO_DOCUMENT',kaji=purpose==='KAJI_DOCUMENT',special=mini||nego||kaji;
  requireRole_(user,special?['POKJA','ADMIN']:['PPK','ADMIN']);
  let req = getRequestAuthorized_(user,payload.requestId);
  if(!special&&!['DRAFT','PERLU_KELENGKAPAN','PERLU_PERBAIKAN_PPK'].includes(req.status) && user.role !== 'ADMIN') throw new Error('Dokumen tidak dapat diubah pada status ini.');
  const docType = String(payload.docType||'').trim();
  if(kaji&&!kajiDocAllowed_(user,req,docType))throw new Error('Tahap Kaji Ulang telah berubah.');
  if(mini&&!miniDocAllowed_(user,req,docType))throw new Error('Dokumen tidak dapat diunggah pada tahap ini.');
  if(nego&&!negoDocAllowed_(user,req,docType))throw new Error('Dokumen tidak dapat diunggah pada tahap ini.');
  if(mini&&!/\.(pdf|doc|docx)$/i.test(String(payload.file?.name||'')))throw new Error('Gunakan file PDF, DOC, atau DOCX.');
  if(nego&&(!/\.pdf$/i.test(String(payload.file?.name||''))||!['application/pdf','application/octet-stream'].includes(String(payload.file?.mimeType||'application/octet-stream'))))throw new Error('Dokumen Negosiasi harus PDF maksimal 10 MB.');
  const cfg = kaji?{label:'BA Hasil Reviu Kaji Ulang'}:mini?{label:MINI_DOCS[docType]}:nego?{label:NEGO_DOCS[docType]}:activeDocConfig_().find(x=>x.doc_type===docType);
  if (!cfg) throw new Error('Jenis dokumen tidak dikenali.');
  const file = payload.file||{};
  const prepared = prepareUpload_(file);

  // Transfer ke Drive dilakukan di luar workflow lock. Upload file adalah proses
  // paling lambat; menahannya di dalam ScriptLock membuat aksi user lain ikut antre.
  const folder = DriveApp.getFolderById(req.folder_id);
  const tempName = id_('TMP')+'_'+prepared.safeName;
  const driveFile = folder.createFile(Utilities.newBlob(prepared.bytes,prepared.mimeType,tempName));

  try {
    return withWorkflowLock_(()=>{
      // Status bisa berubah ketika file sedang ditransfer, jadi validasi ulang tepat
      // sebelum metadata/versi disimpan.
      req = getRequestAuthorized_(user,payload.requestId);
      if(kaji){if(!kajiDocAllowed_(user,req,docType))throw new Error('Tahap Kaji Ulang telah berubah.');}
      else if(mini){if(!miniDocAllowed_(user,req,docType))throw new Error('Tahap dokumen telah berubah.');}
      else if(nego){if(!negoDocAllowed_(user,req,docType))throw new Error('Tahap dokumen telah berubah.');}
      else if (!['DRAFT','PERLU_KELENGKAPAN','PERLU_PERBAIKAN_PPK'].includes(req.status) && user.role !== 'ADMIN') throw new Error('Dokumen tidak dapat diubah pada status ini.');
      const docsSh = sheet_(PBJWF.SHEETS.DOCS);
      const all = rows_(docsSh).filter(x=>x.request_id===req.request_id && x.doc_type===docType);
      const current=all.filter(x=>truthy_(x.is_current)).sort((a,b)=>new Date(b.uploaded_at||0)-new Date(a.uploaded_at||0))[0]||null;
      const replaceOnly=isPreparationReplacementStage_(req,purpose||'DOCUMENT')&&current;
      const version = replaceOnly?Math.max(1,Number(current.version)||1):documentVersionForUpload_(all,req,purpose||'DOCUMENT');
      const finalName=prettyDocumentFileName_(cfg.label,requestDocumentTitle_(req),version,prepared.safeName);
      if (typeof driveFile.setName === 'function') driveFile.setName(finalName);
      const uploadedAt=new Date();
      let obj;
      if(replaceOnly){
        const hit=findRow_(docsSh,'doc_id',current.doc_id);if(!hit)throw new Error('Dokumen lama tidak ditemukan.');
        const previousFileId=String(current.drive_file_id||'');
        const patch={doc_label:cfg.label,version:version,drive_file_id:driveFile.getId(),drive_url:driveFile.getUrl(),file_name:finalName,mime_type:prepared.mimeType,size_bytes:prepared.bytes.length,uploader_user_id:user.user_id,uploaded_at:uploadedAt,is_current:true};
        updateRow_(docsSh,hit.row,patch);
        obj={...current,...patch};
        try{if(previousFileId&&previousFileId!==String(driveFile.getId()))DriveApp.getFileById(previousFileId).setTrashed(true);}catch(_){ }
      }else{
        all.filter(x=>truthy_(x.is_current)).forEach(x=>{const hit=findRow_(docsSh,'doc_id',x.doc_id);if(hit)updateRow_(docsSh,hit.row,{is_current:false});});
        obj = {doc_id:id_('DOC'),request_id:req.request_id,doc_type:docType,doc_label:cfg.label,version:version,drive_file_id:driveFile.getId(),drive_url:driveFile.getUrl(),file_name:finalName,mime_type:prepared.mimeType,size_bytes:prepared.bytes.length,uploader_user_id:user.user_id,uploaded_at:uploadedAt,is_current:true};
        appendObj_(docsSh,obj);
      }
      const docTouchAt=new Date();updateRequest_(req.request_id,{updated_at:docTouchAt});obj._requestUpdatedAt=docTouchAt.toISOString();obj._audit=audit_(user,'UPLOAD_DOCUMENT',req.request_id,{docType:docType,version:version,fileName:finalName,mode:'LEGACY_BASE64',replacement:all.length>0&&version===Math.max(...all.map(x=>Number(x.version)||0)),initialReplacement:Boolean(replaceOnly)});
      return obj;
    });
  } catch(err) {
    try{driveFile.setTrashed(true);}catch(_){ }
    throw err;
  }
}

function prepareUpload_(file) {
  if (!file || !file.base64 || !file.name) throw new Error('File belum dipilih.');
  // Cek panjang base64 dulu supaya payload terlalu besar ditolak sebelum decode.
  if (String(file.base64).length > Math.ceil(PBJWF.MAX_FILE_BYTES/3)*4+8) throw new Error('Ukuran file maksimal 10 MB.');
  const bytes = Utilities.base64Decode(file.base64);
  if (!bytes.length) throw new Error('File kosong.');
  if (bytes.length > PBJWF.MAX_FILE_BYTES) throw new Error('Ukuran file maksimal 10 MB.');
  return {bytes:bytes,safeName:sanitizeFileName_(file.name),mimeType:file.mimeType||'application/octet-stream'};
}

function submitRequest_(user, requestId) {
  requireRole_(user,['PPK','ADMIN']); const req=getRequestAuthorized_(user,requestId);
  if (!['DRAFT','PERLU_KELENGKAPAN'].includes(req.status) && user.role!=='ADMIN') throw new Error('Permohonan belum dapat dikirim pada status ini.');
  if(truthy_(req.pra_dpa)){
    if(!String(req.ppk_nama||'').trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(req.ppk_email||''))||
      !Number.isSafeInteger(Number(req.hps_alokasi))||Number(req.hps_alokasi)<100000)
      throw new Error('Lengkapi nama PPK, email, dan HPS Paket Manual sebelum mengirim permohonan.');
  }
  if(!isKajiWorkflow_(req))assertCompetitionDetails_(req);
  if(isNewKaji2817_(req)){checkRupAllocation_(req);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(req.ppk_email||'')))throw new Error('Isi alamat email PPK yang valid.');}
  assertDocsComplete_(req.request_id);
  const submittedAt=new Date();
  updateRequest_(req.request_id,{status:STATUS.MENUNGGU_DISPOSISI,submitted_at:submittedAt,updated_at:submittedAt});
  audit_(user,'SUBMIT_REQUEST',req.request_id,{to:'KEPALA_UKPBJ',submittedAt:submittedAt.toISOString()});
  // Penerima selalu dibaca dari akun Kepala UKPBJ aktif di Admin, tanpa alamat email tetap.
  // Cukup satu antrean per penerima/permohonan; tidak ada pengiriman ganda dari jalur lama.
  notifyAccountUsers_(req,'KEPALA_UKPBJ','PERMOHONAN_BARU',{title:'Permohonan Baru',text:'Ada permohonan baru dari PPK yang perlu diperiksa Kepala UKPBJ.',next:'Buka ORBITA PBJ untuk memeriksa dokumen persiapan dan melakukan disposisi.'});
  return publicRequest_(getRequest_(req.request_id));
}


function assertCompetitionDetails_(req){
  if(requestSelectionProcess_(req)==='MINI_KOMPETISI'){
    if(isNewKaji2817_(req)){
      const construction=String(req.competition_type||'').toUpperCase()==='CONSTRUCTION';
      let details=[];try{details=JSON.parse((construction?req.construction_details_json:req.product_details_json)||'[]');}catch(_){}
      if(!Array.isArray(details)||!details.length)throw new Error('Tambahkan minimal satu detail '+(construction?'pekerjaan':'produk')+'.');
      if(details.some(d=>!(Number(d&&d.hps)>0)||!(Number(d&&d.qty)>0)||!String(d&&d.unit||'').trim()))throw new Error('Lengkapi HPS, jumlah, dan satuan.');
      if(!construction&&!String(req.product_category||''))throw new Error('Pilih kategori produk.');
      if(!String(req.work_location||'').trim())throw new Error('Isi lokasi pekerjaan.');
      const total=details.reduce((n,d)=>n+(Number(d.hps)||0)*(Number(d.qty)||0),0);
      if(total>Number(req.hps_alokasi||0))throw new Error('Total HPS detail melebihi HPS yang diajukan pada dokumen persiapan.');
      return;
    }
    const competitionType=String(req.competition_type||'NON_CONSTRUCTION').toUpperCase();
    if(!['NON_CONSTRUCTION','CONSTRUCTION'].includes(competitionType))throw new Error('Jenis kompetisi tidak dikenali.');
    if(!String(req.schedule_start_date||'')||!String(req.schedule_end_date||'')||!String(req.schedule_start_time||'')||!String(req.schedule_end_time||''))throw new Error('Jadwal kompetisi belum lengkap.');
    const today=Utilities.formatDate(new Date(),'Asia/Jakarta','yyyy-MM-dd');
    if(requestDateYmd_(req.schedule_start_date)<today)throw new Error('Tanggal mulai sudah lewat. Perbarui jadwal kompetisi sebelum mengirim permohonan.');
    if(requestDateYmd_(req.schedule_end_date)<requestDateYmd_(req.schedule_start_date))throw new Error('Tanggal berakhir tidak boleh sebelum tanggal mulai.');
    let q={};try{q=JSON.parse(req.qualification_json||'{}')}catch(_){};
    const hasQualification=Boolean(q.umk||q.nonUmk||q.mikro||q.kecil||q.menengah||q.besar);
    if(!hasQualification)throw new Error('Kualifikasi penyedia belum dipilih.');
    if(competitionType==='NON_CONSTRUCTION'){
      if(q.umk&&!(q.mikro||q.kecil))throw new Error('Pilih minimal satu jenis UMK.');
      if(q.nonUmk&&!(q.menengah||q.besar))throw new Error('Pilih minimal satu jenis Non-UMK.');
      if(!String(req.product_category||''))throw new Error('Kategori produk belum dipilih.');
      let details=[];try{details=JSON.parse(req.product_details_json||'[]')}catch(_){};
      if(!Array.isArray(details)||!details.length)throw new Error('Tambahkan minimal satu detail produk.');
      if(details.some(d=>!(Number(d&&d.hps)>0)||!(Number(d&&d.qty)>0)||!String(d&&d.unit||'').trim()))throw new Error('Lengkapi HPS, jumlah, dan satuan pada setiap detail produk.');
      const totalProductHps=details.reduce((sum,d)=>sum+((Number(d&&d.hps)||0)*(Number(d&&d.qty)||0)),0);
      const rupPagu=Number(req.pagu)||0;
      if(rupPagu>0&&totalProductHps>rupPagu)throw new Error('Total HPS produk melebihi pagu RUP.');
      const offerType=String(req.offer_type||'ITEMIZED').toUpperCase();
      if(offerType==='NON_ITEMIZED'&&details.length<2)throw new Error('Non-Itemized dapat dipilih setelah detail produk lebih dari satu item.');
      req.offer_type=offerType;
    }else{
      if(!q.kecil&&!q.menengah&&!q.besar)throw new Error('Pilih minimal satu jenis penyedia konstruksi.');
      let details=[];try{details=JSON.parse(req.construction_details_json||'[]')}catch(_){};
      if(!Array.isArray(details)||!details.length)throw new Error('Tambahkan minimal satu detail pekerjaan konstruksi.');
      if(details.some(d=>!String(d&&d.categoryPath||'').trim()||!(Number(d&&d.hps)>0)||!(Number(d&&d.qty)>0)||!String(d&&d.unit||'').trim()))throw new Error('Lengkapi kategori, HPS, jumlah, dan satuan pada setiap detail pekerjaan.');
      const totalConstructionHps=details.reduce((sum,d)=>sum+((Number(d&&d.totalPrice)||((Number(d&&d.hps)||0)*(Number(d&&d.qty)||0))||0)),0);
      const rupPagu=Number(req.pagu)||0;
      if(rupPagu>0&&totalConstructionHps>rupPagu)throw new Error('Total HPS pekerjaan melebihi pagu RUP.');
      const paymentType=String(req.payment_type||'').toUpperCase();
      if(!['SINGLE','TERMIN'].includes(paymentType))throw new Error('Pilih tipe pembayaran.');
      if(paymentType==='TERMIN'&&!(Number(req.payment_terms_count)>0))throw new Error('Isi jumlah termin.');
    }
    if(!String(req.work_location||'').trim())throw new Error('Lokasi pekerjaan belum diisi.');
    if(!String(req.completion_date||''))throw new Error('Tanggal penyelesaian pekerjaan belum dipilih.');
    if(requestDateYmd_(req.completion_date)<requestDateYmd_(req.schedule_end_date))throw new Error('Tanggal penyelesaian pekerjaan tidak boleh sebelum tanggal berakhir kompetisi.');
  }

}
// Undangan kaji ulang dibuat hanya saat Pokja telah ditetapkan. Tidak menambah kolom Sheet.
// PDF tersimpan sebagai dokumen paket; notifikasi dikirim oleh pengirim DATA ORBITA.
function invitationDate_(value){
  const v=String(value||'').trim();
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v))throw new Error('Isi tanggal dan jam undangan.');
  const stamp=new Date(v+':00+07:00');
  if(isNaN(stamp.getTime())||Utilities.formatDate(stamp,'Asia/Jakarta',"yyyy-MM-dd'T'HH:mm")!==v)throw new Error('Tanggal atau jam undangan tidak sesuai.');
  return stamp;
}
function canSendKajiInvitation_(req){
  const invitations=currentDocs_(req.request_id).filter(d=>String(d.doc_type)==='SURAT_UNDANGAN_KAJI_ULANG');
  if(!invitations.length)return true;
  const latest=invitations.reduce((a,b)=>new Date(a.uploaded_at)>new Date(b.uploaded_at)?a:b);
  const events=rows_(sheet_(PBJWF.SHEETS.AUDIT)).filter(x=>x.request_id===req.request_id);
  let lastInvite=-1,lastReturn=-1;
  events.forEach((x,i)=>{if(x.action==='KIRIM_UNDANGAN_KAJI')lastInvite=i;if(x.action==='RESUBMIT_KAJI_REVISION'||x.action==='ADMIN_RETURN_POKJA')lastReturn=i;});
  if(lastReturn<0||lastReturn<=lastInvite)return false;
  // Gunakan timestamp untuk dokumen yang sudah tercatat sebelum pembaruan ini.
  return new Date(events[lastReturn].created_at).getTime()>new Date(latest.uploaded_at).getTime();
}
function sendKajiInvitation_(user,payload){
  requireRole_(user,['POKJA','ADMIN']);
  const req=getRequestAuthorized_(user,payload.requestId);
  if(!isKajiWorkflow_(req)||!['DITUGASKAN_POKJA','REVIU_POKJA','REVIU_ULANG'].includes(String(req.status||'')))throw new Error('Undangan hanya dapat dikirim setelah disposisi dan sebelum Kaji Ulang selesai.');
  if(!req.assigned_pokja_id)throw new Error('Pokja belum ditetapkan oleh Kepala UKPBJ.');
  if(!canSendKajiInvitation_(req))throw new Error('Undangan Kaji Ulang sudah dikirim. Undangan baru hanya dapat dibuat setelah PPK mengirim kembali perbaikan Kaji Ulang.');
  const email=String(req.ppk_email||'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Email PPK belum tersedia. Minta PPK melengkapinya sebelum mengirim undangan.');
  const start=invitationDate_(payload.start),end=invitationDate_(payload.end);
  if(end.getTime()<=start.getTime())throw new Error('Jam selesai harus setelah jam mulai.');
  const method=String(payload.method||'').trim().toUpperCase();
  if(!['OFFLINE','ONLINE'].includes(method))throw new Error('Pilih mekanisme undangan Offline atau Online.');
  const place=String(payload.place||'').trim(),provided=String(payload.provided||'').trim(),attendees=String(payload.attendees||'').trim(),attachment=String(payload.attachment||'').trim();
  if(!place||!provided||!attendees)throw new Error('Isi tempat/tautan, dokumen yang disiapkan, dan peserta yang harus hadir.');
  if([place,provided,attendees,attachment].some(x=>x.length>1000))throw new Error('Isian undangan maksimal 1.000 karakter per bagian.');
  const sh=sheet_(PBJWF.SHEETS.DOCS),old=currentDocs_(req.request_id).filter(d=>String(d.doc_type)==='SURAT_UNDANGAN_KAJI_ULANG');
  const version=rows_(sh).filter(d=>d.request_id===req.request_id&&d.doc_type==='SURAT_UNDANGAN_KAJI_ULANG').reduce((m,d)=>Math.max(m,Number(d.version)||0),0)+1;
  const pokja=findRow_(sheet_(PBJWF.SHEETS.POKJA),'pokja_id',req.assigned_pokja_id)?.obj;
  const sender=String(pokja?.nama||'Pokja Pemilihan'),ppk=String(req.ppk_nama||'PPK');
  const prettyTime=x=>Utilities.formatDate(x,'Asia/Jakarta','dd MMMM yyyy, HH:mm')+' WIB';
  const timeLabel=prettyTime(start)+' s.d. '+prettyTime(end);
  const subject=requestMailSubject_('Undangan Kaji Ulang',req);
  const values=[['Nomor Permohonan',req.request_id],['Kode RUP',req.kode_rup],['Nama Paket',req.nama_paket],['Metode Pengadaan',req.metode_pengadaan||'E-Purchasing'],['Waktu',timeLabel],['Tempat / Tautan',place],['Mekanisme',method==='OFFLINE'?'Offline':'Online'],['Yang Harus Disiapkan',provided],['Yang Harus Hadir',attendees],['Lampiran',attachment||'-']];
  // Buat surat PDF sekali, hanya ketika tombol Kirim Undangan ditekan.
  let temp=null,file=null,registered=false;
  try{
    const document=DocumentApp.create('Undangan Kaji Ulang - '+req.request_id);
    temp=DriveApp.getFileById(document.getId());
    const body=document.getBody();
    const INK='#15334A',MUTED='#516779',RED='#BA2027',PALE='#F4F8FB';
    body.setMarginTop(39).setMarginBottom(42).setMarginLeft(49).setMarginRight(49);
    // Kop surat memakai favicon resmi ORBITA yang disertakan di kode, tanpa request tambahan.
    const head=body.appendTable([['','']]);head.setBorderWidth(0);
    const imgCell=head.getCell(0,0),textCell=head.getCell(0,1);
    imgCell.setWidth(78);textCell.setWidth(400);
    const logo=Utilities.newBlob(Utilities.base64Decode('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'),'image/png','logo-pemkot-bogor.png');
    const mark=imgCell.getChild(0).asParagraph().appendInlineImage(logo);
    mark.setWidth(56).setHeight(73);
    const h0=textCell.getChild(0).asParagraph();
    h0.appendText('PEMERINTAH KOTA BOGOR').setBold(true).setFontFamily('Arial').setFontSize(12).setForegroundColor(INK);
    h0.setSpacingAfter(1);
    const h1=textCell.appendParagraph('SEKRETARIAT DAERAH');
    h1.editAsText().setBold(true).setFontFamily('Arial').setFontSize(11).setForegroundColor(INK);
    h1.setSpacingAfter(1);
    const h2=textCell.appendParagraph('BAGIAN PENGADAAN BARANG/JASA');
    h2.editAsText().setBold(true).setFontFamily('Arial').setFontSize(11).setForegroundColor(RED);
    const sub=textCell.appendParagraph('Bagian Pengadaan Barang/Jasa  •  ORBITA PBJ');
    sub.editAsText().setFontFamily('Arial').setFontSize(8).setForegroundColor(MUTED);
    sub.setSpacingBefore(2);
    const addr=textCell.appendParagraph('Jl. Ir. H. Juanda No. 10 Kota Bogor 16121');
    addr.editAsText().setFontFamily('Arial').setFontSize(8).setForegroundColor(MUTED);
    addr.setSpacingBefore(2);
    const rule=body.appendParagraph('________________________________________________________________________________');
    rule.editAsText().setFontFamily('Arial').setFontSize(8).setForegroundColor(RED);
    rule.setSpacingBefore(0).setSpacingAfter(13);
    const title=body.appendParagraph('UNDANGAN KAJI ULANG DOKUMEN PERSIAPAN');
    title.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setSpacingAfter(3);
    title.editAsText().setBold(true).setFontFamily('Arial').setFontSize(12).setForegroundColor(INK);
    const ref=body.appendParagraph('Referensi permohonan: '+req.request_id);
    ref.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setSpacingAfter(16);
    ref.editAsText().setFontFamily('Arial').setFontSize(9).setForegroundColor(MUTED);
    const textLine=(str,after)=>{const p=body.appendParagraph(str);p.setSpacingAfter(after==null?7:after);p.editAsText().setFontFamily('Arial').setFontSize(10).setForegroundColor(INK);return p;};
    const today=Utilities.formatDate(new Date(),'Asia/Jakarta','dd MMMM yyyy');
    const issued=textLine('Bogor, '+today,15);
    issued.setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    textLine('Yth. Bapak/Ibu '+ppk,1);
    textLine(req.opd,2);
    textLine('di Tempat',15);
    textLine('Sehubungan dengan pelaksanaan proses pemilihan penyedia untuk paket tersebut, kami mengundang Bapak/Ibu untuk mengikuti kegiatan Kaji Ulang Dokumen Persiapan dengan rincian sebagai berikut:',13);
    const entries=[['Nomor Permohonan',req.request_id],['Kode RUP',req.kode_rup],['Nama Paket',req.nama_paket],['Metode Pengadaan',req.metode_pengadaan||'E-Purchasing'],['Waktu',timeLabel],['Tempat / Tautan',place],['Mekanisme',method==='OFFLINE'?'Offline':'Online'],['Dokumen yang Disiapkan',provided],['Peserta yang Hadir',attendees],['Lampiran',attachment||'-']];
    const details=body.appendTable(entries.map(row=>row.map(x=>String(x==null?'':x))));
    details.setBorderColor('#D4E0E9').setBorderWidth(0.65);
    for(let ri=0;ri<entries.length;ri++){
      const left=details.getCell(ri,0),right=details.getCell(ri,1);
      left.setWidth(145).setBackgroundColor(PALE);right.setWidth(335);
      [left,right].forEach(cell=>{cell.setPaddingTop(4).setPaddingBottom(4).setPaddingLeft(8).setPaddingRight(8);const cp=cell.getChild(0).asParagraph();cp.setSpacingBefore(0).setSpacingAfter(0);cp.editAsText().setFontFamily('Arial').setFontSize(9).setForegroundColor(INK);});
      left.getChild(0).asParagraph().editAsText().setBold(true);
    }
    body.appendParagraph(' ').setSpacingAfter(0);
    textLine('Dimohon hadir sesuai jadwal dan menyiapkan dokumen yang diperlukan untuk kelancaran Kaji Ulang.',12);
    textLine('Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.',22);
    const signed=textLine('Pokja Pemilihan',2);signed.setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    signed.editAsText().setBold(true);
    const signedBy=textLine(sender,4);signedBy.setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    const bottom=body.appendParagraph('Dokumen ini diterbitkan melalui ORBITA PBJ Kota Bogor.');
    bottom.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setSpacingBefore(18);
    bottom.editAsText().setFontFamily('Arial').setFontSize(8).setForegroundColor(MUTED);
    document.saveAndClose();
    file=DriveApp.getFolderById(req.folder_id).createFile(temp.getAs(MimeType.PDF));
    file.setName(prettyDocumentFileName_('Surat Undangan Kaji Ulang',requestDocumentTitle_(req),version,'.pdf'));
    const doc={doc_id:id_('DOC'),request_id:req.request_id,doc_type:'SURAT_UNDANGAN_KAJI_ULANG',doc_label:'Surat Undangan Kaji Ulang',version:version,drive_file_id:file.getId(),drive_url:file.getUrl(),file_name:file.getName(),mime_type:'application/pdf',size_bytes:file.getSize(),uploader_user_id:user.user_id,uploaded_at:new Date(),is_current:true};
    appendObj_(sh,doc);registered=true;
    old.forEach(d=>{const hit=findRow_(sh,'doc_id',d.doc_id);if(hit)updateRow_(sh,hit.row,{is_current:false});});
    audit_(user,'KIRIM_UNDANGAN_KAJI',req.request_id,{docType:doc.doc_type,docId:doc.doc_id,fileName:doc.file_name,version:version,start:payload.start,end:payload.end,method:method,place:place,provided:provided,attendees:attendees,attachment:attachment,round:Number(req.current_round)||1});
    touchRequest_(req.request_id);
    const message=['Yth. Bapak/Ibu '+ppk+',','','Pokja Pemilihan mengundang Bapak/Ibu untuk mengikuti Kaji Ulang Dokumen Persiapan.','','Judul Permohonan: '+requestMailTitle_(req),...values.map(row=>row[0]+': '+row[1]),'', 'Surat undangan (PDF): '+file.getUrl(),'', 'Mohon hadir sesuai jadwal dan membawa dokumen yang diperlukan.','', 'Undangan ini dikirim melalui ORBITA PBJ Kota Bogor.'].join('\n');
    const queued=bestEffortMail_('KAJI_UNDANGAN:'+req.request_id+':'+version,email,subject,message);
    return {document:doc,email_queued:queued!==false,request:publicRequest_(getRequest_(req.request_id))};
  }catch(error){if(file&&!registered)try{file.setTrashed(true);}catch(_){}throw error;}
  finally{if(temp)try{temp.setTrashed(true);}catch(_){}}
}

// v29.17: Satu sumber validasi BA putaran untuk detail dan penyimpanan.
// BA putaran lama tetap tersimpan sebagai riwayat; tidak boleh otomatis dianggap BA baru.
function kajiBaValidPutaran2917_(req,doc){
  if(!doc||!truthy_(doc.is_current))return false;
  if((Number(req.current_round)||1)<=1)return true;
  const mulai=new Date(req.review_started_at||0).getTime();
  const unggah=new Date(doc.uploaded_at||0).getTime();
  return Number.isFinite(mulai)&&mulai>0&&Number.isFinite(unggah)&&unggah>=mulai;
}
function kajiBaAktif2917_(docs){
  return (docs||[]).filter(d=>String(d.doc_type)==='BA_KAJI_ULANG'&&truthy_(d.is_current))
    .sort((a,b)=>new Date(b.uploaded_at||0)-new Date(a.uploaded_at||0)||Number(b.version)-Number(a.version))[0]||null;
}
function submitKajiUlang_(user,payload){
  requireRole_(user,['POKJA','ADMIN']);
  const req=getRequestAuthorized_(user,payload.requestId);
  if(!isKajiWorkflow_(req)||!['DITUGASKAN_POKJA','REVIU_POKJA','REVIU_ULANG'].includes(req.status))throw new Error('Kaji Ulang belum dapat diproses.');
  const decision=String(payload.decision||'').toUpperCase(),method=String(payload.selectionProcess||'').toUpperCase(),competitionType=String(payload.competitionType||'').toUpperCase(),date=String(payload.date||'').trim(),note=String(payload.note||'').trim();
  if(!['PERBAIKAN','LANJUT'].includes(decision))throw new Error('Pilih hasil Kaji Ulang.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date)))throw new Error('Isi tanggal Kaji Ulang.');
  if(decision==='PERBAIKAN'&&!note)throw new Error('Isi catatan perbaikan.');
  if(decision==='LANJUT'&&!['NEGOSIASI','MINI_KOMPETISI'].includes(method))throw new Error('Pilih proses pemilihan.');
  if(decision==='LANJUT'&&method==='MINI_KOMPETISI'&&['NON_CONSTRUCTION','CONSTRUCTION'].indexOf(competitionType)<0)throw new Error('Pilih jenis Mini Kompetisi.');
  const doc=kajiBaAktif2917_(currentDocs_(req.request_id));
  if(!kajiBaValidPutaran2917_(req,doc))throw new Error('BA Kaji Ulang putaran '+(Number(req.current_round)||1)+' belum diunggah. Pilih Unggah BA Putaran Ini, tunggu unggahan berhasil, lalu simpan hasilnya.');
  const detailMode=String(payload.miniDetailMode||'LANGSUNG').toUpperCase();
  if(decision==='LANJUT'&&method==='MINI_KOMPETISI'&&detailMode==='PPK')throw new Error('Menu Minta PPK Lengkapi Detail masih dalam pengembangan. Pilih Langsung ke Penayangan.');
  if(decision==='LANJUT'&&method==='MINI_KOMPETISI'&&!['PPK','LANGSUNG'].includes(detailMode))throw new Error('Pilih tindak lanjut detail Mini Kompetisi.');
  const now=new Date(),patch={kaji_ulang_date:date,kaji_ulang_result:decision,kaji_ulang_note:note,review_completed_at:now,updated_at:now};
  if(decision==='PERBAIKAN'){patch.status=STATUS.PERLU_PERBAIKAN_PPK;}
  else if(method==='NEGOSIASI'){patch.status=STATUS.SIAP_INAPROC;patch.selection_process=method;patch.method_locked_at=now;patch.details_submitted_at=now;patch.competition_type='';patch.mini_stage='';patch.nego_stage='SIAP_NEGOSIASI';}
  else{patch.status=detailMode==='LANGSUNG'?STATUS.SIAP_INAPROC:STATUS.PERLU_DETAIL_PPK;patch.selection_process=method;patch.method_locked_at=now;patch.competition_type=competitionType;patch.mini_stage=detailMode==='LANGSUNG'?'SIAP_TAYANG':'';patch.nego_stage='';if(detailMode==='LANGSUNG')patch.details_submitted_at=now;}
  updateRequest_(req.request_id,patch);
  const methodLabel=method==='NEGOSIASI'?'Negosiasi':competitionType==='CONSTRUCTION'?'Mini Kompetisi (Pekerjaan Konstruksi)':'Mini Kompetisi (Barang/Jasa Lainnya)';
  appendNote_(user,req.request_id,'KAJI_ULANG',decision,note||('Dilanjutkan ke '+methodLabel));
  audit_(user,'KAJI_ULANG_'+decision,req.request_id,{round:Number(req.current_round)||1,date:date,method:decision==='LANJUT'?method:'',competitionType:decision==='LANJUT'?competitionType:'',docId:doc.doc_id,note:note,miniDetailMode:decision==='LANJUT'&&method==='MINI_KOMPETISI'?detailMode:''});
  if(decision==='PERBAIKAN')notifyPpkStatus_(req,'KAJI_PERBAIKAN',note,Number(req.current_round)||1);
  else if(method==='MINI_KOMPETISI'&&detailMode==='PPK')notifyPpkStatus_(req,'MINI_DETAIL',note,Number(req.current_round)||1);
  return requestDetail_(user,req.request_id,true);
}
function completeKajiDetails_(user,payload){
  requireRole_(user,['PPK','ADMIN']);
  const req=getRequestAuthorized_(user,payload.requestId);
  if(!isKajiWorkflow_(req)||req.status!==STATUS.PERLU_DETAIL_PPK||!req.method_locked_at)throw new Error('Detail pemilihan belum dapat dikirim.');
  if(!['NEGOSIASI','MINI_KOMPETISI'].includes(requestSelectionProcess_(req)))throw new Error('Metode belum ditetapkan Pokja.');
  if(requestSelectionProcess_(req)==='MINI_KOMPETISI')assertCompetitionDetails_(req);
  if(isNewKaji2817_(req))checkRupAllocation_(req);assertDocsComplete_(req.request_id);
  const now=new Date(),mini=requestSelectionProcess_(req)==='MINI_KOMPETISI';
  const ppkNote=String(payload.notes||'').trim();if(ppkNote.length>2000)throw new Error('Catatan maksimal 2.000 karakter.');
  updateRequest_(req.request_id,{status:STATUS.SIAP_INAPROC,notes:ppkNote||req.notes||'',details_submitted_at:now,updated_at:now,...(mini?{mini_stage:'SIAP_TAYANG',mini_tayang_at:''}:{nego_stage:'SIAP_NEGOSIASI'})});
  appendNote_(user,req.request_id,'DETAIL_PEMILIHAN','DIKIRIM',mini?'Detail Mini Kompetisi dilengkapi.':'Detail Negosiasi dikonfirmasi.');
  audit_(user,'SUBMIT_KAJI_DETAILS',req.request_id,{selectionProcess:requestSelectionProcess_(req),competitionType:req.competition_type||''});
  if(mini)notifyPokjaStatus_(req,'PPK_DETAIL_LENGKAP',ppkNote,Number(req.current_round)||1);
  return publicRequest_(getRequest_(req.request_id));
}

function assignPokja_(user,payload) {
  requireRole_(user,['KEPALA_UKPBJ','ADMIN']);
  let req=getRequestAuthorized_(user,payload.requestId);
  if (![STATUS.MENUNGGU_DISPOSISI,STATUS.DIAJUKAN].includes(req.status)) throw new Error('Paket belum siap didisposisikan.');
  let pokja=findRow_(sheet_(PBJWF.SHEETS.POKJA),'pokja_id',String(payload.pokjaId||''));
  if(!pokja||!truthy_(pokja.obj.active)) throw new Error('Pokja tidak aktif atau tidak ditemukan.');
  assertPokjaSameYear2905_(req,pokja.obj);
  const file=payload.file||{};
  if(!/\.(pdf|doc|docx)$/i.test(String(file.name||''))) throw new Error('Surat perintah harus berupa PDF, DOC, atau DOCX.');
  const prepared=prepareUpload_(file);

  // Seperti upload dokumen biasa, kirim file ke Drive tanpa menahan workflow lock.
  const tempName=id_('TMP')+'_SURAT_PERINTAH_POKJA_'+prepared.safeName;
  const driveFile=DriveApp.getFolderById(req.folder_id).createFile(Utilities.newBlob(prepared.bytes,prepared.mimeType,tempName));

  try {
    const assigned=withWorkflowLock_(()=>{
      req=getRequestAuthorized_(user,payload.requestId);
      if (![STATUS.MENUNGGU_DISPOSISI,STATUS.DIAJUKAN].includes(req.status)) throw new Error('Paket belum siap didisposisikan.');
      pokja=findRow_(sheet_(PBJWF.SHEETS.POKJA),'pokja_id',String(payload.pokjaId||''));
      if(!pokja||!truthy_(pokja.obj.active)) throw new Error('Pokja tidak aktif atau tidak ditemukan.');
  assertPokjaSameYear2905_(req,pokja.obj);
      ensureRequestSchema_();
      const docsSh=sheet_(PBJWF.SHEETS.DOCS),docType='SURAT_PERINTAH_POKJA';
      const previous=rows_(docsSh).filter(d=>d.request_id===req.request_id&&d.doc_type===docType);
      const version=previous.reduce((n,d)=>Math.max(n,Number(d.version)||0),0)+1;
      const now=new Date();
      const displayName=prettyDocumentFileName_('Surat Perintah Pokja',requestDocumentTitle_(req),version,prepared.safeName);if(typeof driveFile.setName==='function')driveFile.setName(displayName);
      const doc={doc_id:id_('DOC'),request_id:req.request_id,doc_type:docType,doc_label:'Surat Perintah Pokja',version:version,drive_file_id:driveFile.getId(),drive_url:driveFile.getUrl(),file_name:displayName,mime_type:prepared.mimeType,size_bytes:prepared.bytes.length,uploader_user_id:user.user_id,uploaded_at:now,is_current:true};
      appendObj_(docsSh,doc);
      previous.filter(d=>truthy_(d.is_current)).forEach(d=>{const hit=findRow_(docsSh,'doc_id',d.doc_id);if(hit)updateRow_(docsSh,hit.row,{is_current:false});});
      // The SOP clock starts only after the letter is saved, at successful disposition.
      updateRequest_(req.request_id,{status:STATUS.DITUGASKAN_POKJA,head_user_id:user.user_id,assigned_pokja_id:pokja.obj.pokja_id,assigned_at:now,sop_started_at:now,updated_at:now});
      appendNote_(user,req.request_id,'DISPOSISI','DITUGASKAN',String(payload.note||('Ditugaskan kepada '+pokja.obj.nama)));
      audit_(user,'UPLOAD_DOCUMENT',req.request_id,{docType:docType,version:version,fileName:displayName});
      audit_(user,'ASSIGN_POKJA',req.request_id,{pokjaId:pokja.obj.pokja_id,pokjaName:pokja.obj.nama,orderDocId:doc.doc_id,sopStartedAt:now.toISOString()});
      return {...publicRequest_(getRequest_(req.request_id)),assignment_document:doc};
    });
    notifyPokjaStatus_({...req,...assigned},'DISPOSISI',String(payload.note||''),'initial');
    return assigned;
  } catch(err) {
    try{if(!String(req.assigned_pokja_id||''))driveFile.setTrashed(true);}catch(_){ }
    throw err;
  }
}

function rejectRequest_(user,payload) {
  requireRole_(user,['KEPALA_UKPBJ','ADMIN']);
  const req=getRequestAuthorized_(user,payload.requestId);
  if(![STATUS.MENUNGGU_DISPOSISI,STATUS.DIAJUKAN].includes(req.status)) throw new Error('Penolakan hanya untuk paket yang menunggu disposisi.');
  const reason=String(payload.reason||'').trim();
  if(!reason) throw new Error('Keterangan penolakan wajib diisi.');
  ensureRequestSchema_();
  const now=new Date();
  updateRequest_(req.request_id,{status:STATUS.DITOLAK_KEPALA,head_user_id:user.user_id,rejected_reason:reason,rejected_at:now,rejected_by:user.user_id,updated_at:now});
  appendNote_(user,req.request_id,'DISPOSISI','DITOLAK_KEPALA',reason);
  audit_(user,'REJECT_REQUEST',req.request_id,{reason:reason});
  notifyPpkStatus_(req,'DITOLAK_KEPALA',reason);
  return publicRequest_(getRequest_(req.request_id));
}

function startReview_(user, requestId) {
  requireRole_(user,['POKJA','ADMIN']); const req=getRequestAuthorized_(user,requestId);
  if (![STATUS.DITUGASKAN_POKJA,STATUS.REVIU_ULANG].includes(req.status) && user.role!=='ADMIN') throw new Error('Paket belum dapat direviu.');
  updateRequest_(req.request_id,{status:STATUS.REVIU_POKJA,review_started_at:req.review_started_at||new Date(),updated_at:new Date()});
  audit_(user,'START_REVIEW',req.request_id,{round:Number(req.current_round)||1});
  return publicRequest_(getRequest_(req.request_id));
}

function saveReview_(user,payload) {
  requireRole_(user,['POKJA','ADMIN']);
  throw new Error('Gunakan reviu paket. Muat ulang halaman.');
}

function packageDocSnapshot_(requestId){
  return JSON.stringify(currentDocs_(requestId).filter(d=>d.doc_type!=='SURAT_PERINTAH_POKJA'&&!MINI_DOCS[d.doc_type]&&!NEGO_DOCS[d.doc_type]).map(d=>String(d.doc_id)).sort());
}
function packageReview_(requestId,round){return currentRoundReviews_(requestId,round).find(r=>r.doc_type==='__PAKET__')||null;}
function requireActiveReview_(req){if(![STATUS.REVIU_POKJA,STATUS.REVIU_ULANG].includes(req.status))throw new Error('Reviu belum aktif.');}
function checkedPackageReview_(req){
  const review=packageReview_(req.request_id,Number(req.current_round)||1);
  if(!review)throw new Error('Simpan hasil reviu paket terlebih dahulu.');
  if(review.doc_id!==packageDocSnapshot_(req.request_id))throw new Error('Dokumen berubah. Periksa dan simpan kembali hasil reviu paket.');
  return review;
}
function reviewDecisionKey_(review){return hash_(JSON.stringify([review.review_id,review.status,review.note||'',review.doc_id]));}
function ensureSubmissionAudit_(user,req,review,action){
  const sh=sheet_(PBJWF.SHEETS.AUDIT),id='CONFIRM_'+action+'_'+reviewDecisionKey_(review);
  if(findRow_(sh,'audit_id',id))return false;
  appendObj_(sh,{audit_id:id,created_at:new Date(),user_id:user.user_id,role:user.role,action:action,request_id:req.request_id,detail_json:JSON.stringify({round:Number(req.current_round)||1,status:review.status,scope:'PAKET'})});return true;
}
function submitPackageReview_(user,payload){
  requireRole_(user,['POKJA','ADMIN']);
  const req=getRequestAuthorized_(user,payload.requestId),status=String(payload.status||'').toUpperCase(),note=String(payload.note||'').trim();
  if (!['SESUAI','PERLU_PERBAIKAN'].includes(status))throw new Error('Pilih hasil reviu paket.');
  if(status==='PERLU_PERBAIKAN'&&!note)throw new Error('Isi catatan perbaikan terlebih dahulu.');
  if(status==='SESUAI'&&requestSelectionProcess_(req)==='MINI_KOMPETISI')ensureRequestSchema_();
  if(status==='SESUAI'&&requestSelectionProcess_(req)==='NEGOSIASI')ensureRequestSchema_();
  const target=status==='SESUAI'?STATUS.SIAP_INAPROC:STATUS.PERLU_PERBAIKAN_PPK;
  const returnedToPpk=status==='PERLU_PERBAIKAN'&&req.status!==target;
  let saved=packageReview_(req.request_id,Number(req.current_round)||1);
  const same=saved&&saved.status===status&&String(saved.note||'')===note&&saved.reviewer_user_id===user.user_id&&saved.doc_id===packageDocSnapshot_(req.request_id);
  if(req.status!==target||!same)requireActiveReview_(req);
  if(!same&&payload.expectedUpdatedAt&&new Date(payload.expectedUpdatedAt).getTime()!==new Date(req.updated_at).getTime())throw new Error('Data paket sudah berubah. Perbarui detail sebelum menyimpan reviu.');
  assertDocsComplete_(req.request_id);
  if(!same){savePackageReview_(user,payload,false);saved=packageReview_(req.request_id,Number(req.current_round)||1);}
  // Stable IDs let retries complete interrupted notes/audit without duplication.
  let changed=ensureSubmissionAudit_(user,req,saved,'SAVE_PACKAGE_REVIEW');
  const noteId='CONFIRM_NOTE_'+reviewDecisionKey_(saved),notes=sheet_(PBJWF.SHEETS.NOTES);
  if(!findRow_(notes,'note_id',noteId)){
    appendObj_(notes,{note_id:noteId,request_id:req.request_id,phase:'REVIU_POKJA',author_user_id:user.user_id,status:status,note:note||'Dokumen persiapan sesuai. Paket siap diproses.',created_at:new Date()});changed=true;
  }
  if(req.status!==target){updateRequest_(req.request_id,{status:target,...(status==='SESUAI'?{review_completed_at:new Date()}:{}),...(status==='SESUAI'&&requestSelectionProcess_(req)==='MINI_KOMPETISI'?{mini_stage:'TAYANG',mini_tayang_at:new Date(),mini_last_change_at:'',mini_handover_at:''}:{}),...(status==='SESUAI'&&requestSelectionProcess_(req)==='NEGOSIASI'?{nego_stage:'SIAP_NEGOSIASI',nego_started_at:'',nego_handover_at:''}:{}),updated_at:new Date()});changed=true;}
  changed=ensureSubmissionAudit_(user,req,saved,status==='SESUAI'?'COMPLETE_REVIEW':'SEND_REVISION')||changed;
  if(status==='SESUAI'&&requestSelectionProcess_(req)==='MINI_KOMPETISI')changed=ensureSubmissionAudit_(user,req,saved,'MINI_TAYANG')||changed;
  if(changed)touchRequest_(req.request_id);
  if(returnedToPpk)notifyPpkStatus_(req,'REVIU_PERBAIKAN',note,Number(req.current_round)||1);
  return requestDetail_(user,req.request_id,true);
}

function savePackageReview_(user,payload,includeDetail=true){
  requireRole_(user,['POKJA','ADMIN']);const req=getRequestAuthorized_(user,payload.requestId);requireActiveReview_(req);
  const status=String(payload.status||'').toUpperCase(),note=String(payload.note||'').trim();
  if(!['SESUAI','PERLU_PERBAIKAN'].includes(status))throw new Error('Pilih hasil reviu paket.');
  if(status==='PERLU_PERBAIKAN'&&!note)throw new Error('Catatan perbaikan wajib diisi.');
  assertDocsComplete_(req.request_id);
  const snapshot=packageDocSnapshot_(req.request_id);if(snapshot==='[]')throw new Error('Dokumen persiapan belum tersedia.');
  const round=Number(req.current_round)||1,sh=sheet_(PBJWF.SHEETS.REVIEWS),old=packageReview_(req.request_id,round),now=new Date();
  const patch={doc_id:snapshot,reviewer_user_id:user.user_id,status:status,note:note,updated_at:now};
  if(old){const hit=findRow_(sh,'review_id',old.review_id);updateRow_(sh,hit.row,patch);}
  else appendObj_(sh,{review_id:id_('RVW'),request_id:req.request_id,round:round,doc_type:'__PAKET__',created_at:now,...patch});
  touchRequest_(req.request_id);if(includeDetail)audit_(user,'SAVE_PACKAGE_REVIEW',req.request_id,{round:round,status:status});else ensureSubmissionAudit_(user,req,packageReview_(req.request_id,round),'SAVE_PACKAGE_REVIEW');
  return includeDetail?requestDetail_(user,req.request_id):null;
}
function sendRevision_(user,requestId){
  requireRole_(user,['POKJA','ADMIN']);const req=getRequestAuthorized_(user,requestId);requireActiveReview_(req);
  const review=checkedPackageReview_(req);if(review.status!=='PERLU_PERBAIKAN'||!String(review.note||'').trim())throw new Error('Isi hasil dan catatan perbaikan paket terlebih dahulu.');
  updateRequest_(req.request_id,{status:STATUS.PERLU_PERBAIKAN_PPK,updated_at:new Date()});
  appendNote_(user,req.request_id,'REVIU_POKJA','PERLU_PERBAIKAN',review.note);
  audit_(user,'SEND_REVISION',req.request_id,{round:Number(req.current_round)||1,scope:'PAKET'});
  notifyPpkStatus_(req,'REVIU_PERBAIKAN',review.note,Number(req.current_round)||1);
  return publicRequest_(getRequest_(req.request_id));
}
function resubmitRevision_(user,payload){
  requireRole_(user,['PPK','ADMIN']);
  const input=typeof payload==='string'?{requestId:payload}:(payload||{});
  const req=getRequestAuthorized_(user,input.requestId);
  if(req.status!==STATUS.PERLU_PERBAIKAN_PPK)throw new Error('Paket tidak sedang menunggu perbaikan PPK.');
  // Dokumen wajib pada pengajuan awal harus tetap tersedia; unggah ulang bukan syarat reviu ulang.
  assertDocsComplete_(req.request_id);
  if(isKajiWorkflow_(req)){
    const note=String(input.note||'').trim(),prev=Number(req.current_round)||1;
    if(!note)throw new Error('Catatan PPK untuk Pokja wajib diisi sebelum mengirim ulang.');
    if(characterCount_(note)<5)throw new Error('Catatan PPK minimal 5 karakter.');
    if(note.length>2000)throw new Error('Catatan maksimal 2.000 karakter.');
    if(note)appendNote_(user,req.request_id,'PERBAIKAN_PPK','DIKIRIM_KE_POKJA',note);
    updateRequest_(req.request_id,{status:STATUS.REVIU_ULANG,current_round:prev+1,review_started_at:new Date(),updated_at:new Date()});
    audit_(user,'RESUBMIT_KAJI_REVISION',req.request_id,{round:prev+1,note:note});
    notifyPokjaStatus_(req,'PPK_KIRIM_ULANG',note,prev+1);
    return publicRequest_(getRequest_(req.request_id));
  }
  const note=String(input.note||'').trim();
  if(note.length>2000)throw new Error('Catatan maksimal 2.000 karakter.');
  const prev=Number(req.current_round)||1,review=packageReview_(req.request_id,prev);
  let hasRevision=false;
  if(review){
    hasRevision=review.doc_id!==packageDocSnapshot_(req.request_id);
  }else{
    // Reviu lama dapat menyimpan catatan per dokumen, bukan reviu keseluruhan paket.
    const requested=currentRoundReviews_(req.request_id,prev).filter(x=>x.status==='PERLU_PERBAIKAN');
    if(!requested.length&&req.mini_stage!=='GAGAL')throw new Error('Catatan perbaikan belum tersedia.');
    const docs=currentDocs_(req.request_id);
    hasRevision=requested.some(rv=>docs.some(d=>d.doc_type===rv.doc_type&&d.doc_id!==rv.doc_id));
  }
  if(!hasRevision&&!note&&req.mini_stage!=='GAGAL')throw new Error('Isi catatan PPK atau unggah dokumen revisi sebelum mengirim ke Pokja.');
  const next=prev+1;
  if(note)appendNote_(user,req.request_id,'PERBAIKAN_PPK','DIKIRIM_KE_POKJA',note);
  updateRequest_(req.request_id,{status:STATUS.REVIU_ULANG,current_round:next,...(req.mini_stage==='GAGAL'?{mini_stage:'REVIU_ULANG'}:{}),updated_at:new Date()});
  audit_(user,'RESUBMIT_REVISION',req.request_id,{round:next,previousRound:prev,hasDocumentRevision:hasRevision,note:note});
  notifyPokjaStatus_(req,'PPK_KIRIM_ULANG',note,next);
  return publicRequest_(getRequest_(req.request_id));
}

function completeReview_(user,requestId){
  requireRole_(user,['POKJA','ADMIN']);const req=getRequestAuthorized_(user,requestId);requireActiveReview_(req);
  assertDocsComplete_(req.request_id);const review=checkedPackageReview_(req);
  if(review.status!=='SESUAI')throw new Error('Paket masih perlu perbaikan.');
  if(requestSelectionProcess_(req)==='MINI_KOMPETISI')ensureRequestSchema_();
  if(requestSelectionProcess_(req)==='NEGOSIASI')ensureRequestSchema_();
  updateRequest_(req.request_id,{status:STATUS.SIAP_INAPROC,review_completed_at:new Date(),...(requestSelectionProcess_(req)==='MINI_KOMPETISI'?{mini_stage:'SIAP_TAYANG',mini_tayang_at:'',mini_handover_at:''}:{}),...(requestSelectionProcess_(req)==='NEGOSIASI'?{nego_stage:'SIAP_NEGOSIASI',nego_started_at:'',nego_handover_at:''}:{}),updated_at:new Date()});
  appendNote_(user,req.request_id,'REVIU_POKJA','SESUAI',review.note||'Dokumen persiapan sesuai. Paket siap diproses.');
  audit_(user,'COMPLETE_REVIEW',req.request_id,{round:Number(req.current_round)||1});return publicRequest_(getRequest_(req.request_id));
}

function startInaproc_(user,payload) {
  requireRole_(user,['POKJA','ADMIN']);getRequestAuthorized_(user,payload.requestId);
  throw new Error('Progres INAPROC diperbarui otomatis dari sheet Report. Perbarui halaman untuk melihatnya.');
}

function completeRequest_(user,payload) {
  requireRole_(user,['POKJA','ADMIN']);getRequestAuthorized_(user,payload.requestId);
  throw new Error('Status selesai mengikuti sheet Report secara otomatis.');
}

function adminSearchRupRequests_(user,payload){
  requireRole_(user,['ADMIN']);
  const term=String(payload.term||'').trim().toLowerCase();
  if(term.length<3||term.length>120)throw new Error('Isi pencarian minimal 3 karakter.');
  // Dibaca hanya saat admin mencari, bukan ketika membuka halaman admin.
  const active=rows_(sheet_(PBJWF.SHEETS.REQUESTS)).filter(r=>{
    if(['DRAFT','DITOLAK_KEPALA','BATAL','SELESAI'].includes(String(r.status||'')))return false;
    return [r.request_id,r.kode_rup,r.judul_permohonan,r.nama_paket,r.opd].some(x=>String(x||'').toLowerCase().includes(term));
  }).sort((a,b)=>String(b.updated_at||'').localeCompare(String(a.updated_at||''))).slice(0,25);
  return active.map(r=>({request_id:String(r.request_id),kode_rup:String(r.kode_rup),judul_permohonan:String(r.judul_permohonan||''),nama_paket:String(r.nama_paket||''),opd:String(r.opd||''),status:String(r.status||'')}));
}
function adminUpdateRequestRup_(user,payload){
  requireRole_(user,['ADMIN']);
  const id=String(payload.requestId||'').trim(),newCode=String(payload.newCode||'').trim();
  if(!/^\d{6,20}$/.test(newCode))throw new Error('Kode RUP baru tidak valid.');
  const hit=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id',id);
  if(!hit)throw new Error('Permohonan tidak ditemukan.');
  const req=hit.obj,oldCode=String(req.kode_rup||'');
  if(oldCode!==String(payload.oldCode||''))throw new Error('Kode RUP sudah berubah. Perbarui daftar lebih dahulu.');
  if(oldCode===newCode)throw new Error('Kode RUP baru masih sama.');
  if(['DRAFT','DITOLAK_KEPALA','BATAL','SELESAI'].includes(String(req.status||'')))throw new Error('Hanya permohonan berjalan yang dapat diperbarui.');
  const newRup=lookupRup_(newCode,pbjRequestYear2904_(req));
  if(norm_(newRup.opd)!==norm_(req.opd))throw new Error('Kode RUP baru harus milik OPD yang sama.');
  const used=rupAllocationTotal_(newCode,id,pbjRequestYear2904_(req)),needed=rupReservedValue_(req);
  if(needed+used>Number(newRup.pagu))throw new Error('Sisa pagu pada RUP baru tidak cukup untuk HPS permohonan ini.');
  // Hanya ganti kode dan sumber pagu. Nomor, judul, dokumen dan tahap tetap utuh.
  updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),hit.row,{kode_rup:newCode,pagu:Number(newRup.pagu),updated_at:new Date()});
  audit_(user,'ADMIN_UPDATE_RUP',id,{oldCode:oldCode,newCode:newCode,oldPagu:Number(req.pagu)||0,newPagu:Number(newRup.pagu)||0});
  return {request_id:id,kode_rup:newCode,previous_kode_rup:oldCode,pagu:Number(newRup.pagu)};
}

// v28.80 — Koreksi Admin terkontrol. Tidak dijalankan otomatis saat login.
// Metode RUP dari SiRUP tidak boleh dimanipulasi; proses pemilihan ulang ditetapkan Pokja lewat Kaji Ulang.
function adminCorrectionSnapshot_(r){return {
  request_id:String(r.request_id||''),kode_rup:String(r.kode_rup||''),judul_permohonan:String(r.judul_permohonan||r.nama_paket||''),
  opd:String(r.opd||''),status:String(r.status||''),selection_process:requestSelectionProcess_(r),
  competition_type:String(r.competition_type||''),mini_stage:String(r.mini_stage||''),nego_stage:String(r.nego_stage||''),
  assigned_pokja_id:String(r.assigned_pokja_id||''),current_round:Number(r.current_round)||1,
  updated_at:String(r.updated_at||''),method_locked_at:String(r.method_locked_at||''),pagu:Number(r.pagu)||0,hps_alokasi:Number(r.hps_alokasi)||0,realisasi_admin:rupHasAdminRealization_(r)?Number(r.realisasi_admin):null,realisasi_admin_at:String(r.realisasi_admin_at||''),pagu_terpakai:rupConsumesAllocation_(r)?rupReservedValue_(r):0,can_adjust_realisasi:rupHasHandover_(r),ppk_nama:String(r.ppk_nama||''),ppk_email:String(r.ppk_email||''),notes:String(r.notes||'')
};}
function adminSearchCorrections_(user,payload){
  requireRole_(user,['ADMIN']);
  const term=String(payload.term||'').trim().toLowerCase();
  if(term.length<3||term.length>120)throw new Error('Isi pencarian minimal 3 karakter.');
  // Hanya ketika tombol Cari ditekan; hasil dibatasi agar tetap ringan.
  return rows_(sheet_(PBJWF.SHEETS.REQUESTS)).filter(r=>
    [r.request_id,r.kode_rup,r.judul_permohonan,r.nama_paket,r.opd].some(x=>String(x||'').toLowerCase().includes(term))
  ).slice(-40).map(adminCorrectionSnapshot_);
}
function adminCorrectionGuard_(user,payload,options){
  requireRole_(user,['ADMIN']);
  const id=String(payload.requestId||'').trim();
  if(!/^P-[A-Za-z0-9-]{4,70}$/.test(id))throw new Error('Nomor permohonan tidak valid.');
  const hit=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id',id);
  if(!hit)throw new Error('Permohonan tidak ditemukan.');
  const req=hit.obj;
  if(String(req.status||'')!==String(payload.expectedStatus||'') ||
     String(req.mini_stage||'')!==String(payload.expectedMiniStage||'') ||
     String(req.competition_type||'')!==String(payload.expectedCompetitionType||'') ||
     requestSelectionProcess_(req)!==String(payload.expectedSelectionProcess||'') ||
     String(req.updated_at||'')!==String(payload.expectedUpdatedAt||''))
    throw new Error('Data permohonan sudah berubah. Cari ulang sebelum menyimpan koreksi.');
  if((options?.allowDraft?['DITOLAK_KEPALA','BATAL','SELESAI']:['DRAFT','PERLU_KELENGKAPAN','DITOLAK_KEPALA','BATAL','SELESAI']).includes(String(req.status||'')))
    throw new Error('Permohonan pada tahap ini tidak dapat dikoreksi lewat menu ini.');
  const note=String(payload.reason||'').trim();
  if(note.length<10||note.length>1000)throw new Error('Isi alasan koreksi minimal 10 dan maksimal 1.000 karakter.');
  return {hit,req,note};
}
function adminEditRequestData_(user,payload){
  const {hit,req,note}=adminCorrectionGuard_(user,payload,{allowDraft:true});
  const d=payload.editedData||{};
  const title=String(d.judulPermohonan||'').trim(),name=String(d.ppkNama||'').trim(),email=String(d.ppkEmail||'').trim(),hps=Number(d.hpsAlokasi),notes=String(d.notes??'').trim();
  if(title.length<5||title.length>180)throw new Error('Judul permohonan harus 5–180 karakter.');
  if((name.match(/\p{L}/gu)||[]).length<3)throw new Error('Nama PPK minimal 3 huruf.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Email PPK tidak valid.');
  if(!Number.isSafeInteger(hps)||hps<100000)throw new Error('HPS minimal Rp100.000 dan wajib angka rupiah penuh.');
  if(notes.length>2000)throw new Error('Catatan maksimal 2.000 karakter.');
  const oldHps=Number(req.hps_alokasi)||0;
  if(oldHps!==hps){
    if(payload.externalConfirmed!==true)throw new Error('Konfirmasi pemeriksaan HPS dan data INAPROC sebelum menyimpan.');
    // Pagu RUP tidak bisa dilampaui walaupun admin mengubah nominal HPS.
    const other=rupAllocationTotal_(req.kode_rup,req.request_id,pbjRequestYear2904_(req));
    const proposedReservation=rupHasHandover_(req)&&rupHasAdminRealization_(req)?Number(req.realisasi_admin):hps;
    if(proposedReservation>Math.max(0,Number(req.pagu)-other)||hps>Number(req.pagu))throw new Error('HPS melebihi sisa pagu RUP setelah menghitung permohonan lain.');
    if(Number(req.pagu)>=100000000&&hps<100000000&&note.length<10)throw new Error('HPS kecil pada pagu besar harus dijelaskan.');
  }
  const before={judul_permohonan:String(req.judul_permohonan||''),ppk_nama:String(req.ppk_nama||''),ppk_email:String(req.ppk_email||''),hps_alokasi:oldHps,notes:String(req.notes||'')};
  const after={judul_permohonan:title,ppk_nama:name,ppk_email:email,hps_alokasi:hps,notes};
  if(Object.keys(after).every(k=>String(before[k])===String(after[k])))throw new Error('Belum ada data yang diubah.');
  updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),hit.row,{...after,updated_at:new Date()});
  audit_(user,'ADMIN_EDIT_REQUEST_DATA',req.request_id,{note,before,after,oldStatus:req.status,round:req.current_round});
  appendNote_(user,req.request_id,'PERBAIKAN_ADMIN','KOREKSI_DATA',note);
  return adminCorrectionSnapshot_(getRequest_(req.request_id));
}
// v29.28: sesudah Handover PPK, Admin dapat mengunci alokasi pada nilai
// realisasi terverifikasi. Report hanya bukti keberadaan transaksi per RUP,
// bukan bukti otomatis bahwa seluruh transaksi milik permohonan yang sama.
function adminSetRealization_(user,payload,reportSource){
  requireRole_(user,['ADMIN']);
  const id=String(payload.requestId||'').trim();
  if(!/^P-[A-Za-z0-9-]{4,70}$/.test(id))throw new Error('Nomor permohonan tidak valid.');
  const sh=sheet_(PBJWF.SHEETS.REQUESTS),hit=findRow_(sh,'request_id',id);
  if(!hit)throw new Error('Permohonan tidak ditemukan.');
  const req=hit.obj;
  if(String(req.updated_at||'')!==String(payload.expectedUpdatedAt||''))throw new Error('Permohonan telah berubah. Cari ulang sebelum menyimpan.');
  if(!rupHasHandover_(req))throw new Error('Penyesuaian realisasi hanya dapat dilakukan setelah Handover PPK.');
  if(payload.confirmed!==true)throw new Error('Periksa data transaksi INAPROC sebelum menyimpan realisasi.');
  const amount=Number(payload.realisasi);
  if(!Number.isSafeInteger(amount)||amount<=0)throw new Error('Nilai realisasi harus rupiah penuh dan lebih dari nol.');
  const reason=String(payload.reason||'').trim();
  if(reason.length<10||reason.length>1000)throw new Error('Isi dasar penyesuaian minimal 10 karakter dan maksimal 1.000 karakter.');
  const reference=String(payload.reference||'').trim();
  if(reference.length<4||reference.length>160)throw new Error('Isi nomor pesanan atau referensi transaksi INAPROC.');
  const report=reportSource||readInaprocReport_();
  if(report.state!=='ready')throw new Error('Sheet Report belum dapat dibaca. Penyesuaian dibatalkan.');
  const p=inaprocProgress_(req,report,false);
  if(p.state!=='ready'||p.count<1||p.missing_values>0)throw new Error('Pilih dulu transaksi INAPROC yang sesuai dengan permohonan ini melalui tombol Atur Transaksi.');
  if(!(Number(p.total)>0)||amount>Number(p.total))throw new Error('Nominal melebihi total transaksi INAPROC yang sudah dipilih untuk permohonan ini.');
  // HPS tetap utuh, kuota tidak boleh melebihi pagu ketika ada permohonan lain.
  const master=lookupRup_(req.kode_rup,pbjRequestYear2904_(req)),max=Number(master.pagu)||0;
  if(max<=0||amount>max)throw new Error('Realisasi melebihi pagu RUP.');
  const other=rupAllocationTotal_(req.kode_rup,id,pbjRequestYear2904_(req));
  if(other+amount>max)throw new Error('Pagu RUP tidak cukup. Total alokasi permohonan lain Rp'+other.toLocaleString('id-ID')+'.');
  const before=rupReservedValue_(req);
  if(rupHasAdminRealization_(req)&&Number(req.realisasi_admin)===amount)throw new Error('Realisasi yang dimasukkan sama dengan sebelumnya.');
  // Menambah kolom hanya bila perlu; baris di shard lama di-update di tempat asalnya.
  const physical=pbjResolveRow_(sh,hit.row);
  if(!['realisasi_admin','realisasi_admin_at','realisasi_admin_by','realisasi_admin_note'].every(k=>headers_(physical.sheet).includes(k)))
    ensureSheet_(physical.sheet.getParent(),physical.sheet.getName(),PBJ_HEADERS.PBJ_PERMOHONAN);
  const now=new Date();
  updateRow_(sh,hit.row,{realisasi_admin:amount,realisasi_admin_at:now,realisasi_admin_by:user.user_id,realisasi_admin_note:reason+' | Referensi: '+reference,updated_at:now});
  audit_(user,'ADMIN_SESUAIKAN_REALISASI',id,{kodeRup:req.kode_rup,hpsAwal:Number(req.hps_alokasi)||0,paguRup:max,alokasiSebelumnya:before,realisasiLama:rupHasAdminRealization_(req)?Number(req.realisasi_admin):null,realisasiBaru:amount,sisaPagu:max-other-amount,referensi:reference,catatan:reason,reportCount:p.count,reportTotal:p.total});
  appendNote_(user,id,'PENYESUAIAN_PAGU','REALISASI_ADMIN','Pagu terpakai disesuaikan: Rp'+before.toLocaleString('id-ID')+' → Rp'+amount.toLocaleString('id-ID')+'. Referensi: '+reference+'. '+reason);
  const updated=getRequest_(id);
  return {...adminCorrectionSnapshot_(updated),pagu_terpakai:rupReservedValue_(updated),sisa_pagu_rup:max-other-amount};
}
function adminCorrectCompetition_(user,payload){
  const {hit,req,note}=adminCorrectionGuard_(user,payload);
  const newType=String(payload.competitionType||'').toUpperCase().trim();
  if(requestSelectionProcess_(req)!=='MINI_KOMPETISI')throw new Error('Koreksi jenis hanya untuk proses Mini Kompetisi.');
  if(!['CONSTRUCTION','NON_CONSTRUCTION'].includes(newType))throw new Error('Jenis Mini Kompetisi tidak dikenali.');
  if(newType===String(req.competition_type||''))throw new Error('Jenis Mini Kompetisi masih sama.');
  if(['HANDOVER','GAGAL','BATAL'].includes(String(req.mini_stage||'')))throw new Error('Tahap sudah ditutup. Koordinasikan dulu perbaikannya.');
  if(String(req.mini_stage||'')==='TAYANG' && payload.externalConfirmed!==true)
    throw new Error('Pastikan jenis kompetisi sudah sesuai dengan penayangan di INAPROC.');
  const before=adminCorrectionSnapshot_(req),now=new Date();
  updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),hit.row,{competition_type:newType,updated_at:now});
  audit_(user,'ADMIN_CORRECT_COMPETITION',req.request_id,{note,oldType:before.competition_type,newType,selectionProcess:before.selection_process,oldStatus:before.status,round:before.current_round});
  appendNote_(user,req.request_id,'PERBAIKAN_ADMIN','KOREKSI_JENIS',note);
  return adminCorrectionSnapshot_(getRequest_(req.request_id));
}
function adminReturnToPokja_(user,payload){
  const {hit,req,note}=adminCorrectionGuard_(user,payload);
  if(!isKajiWorkflow_(req)||!String(req.assigned_pokja_id||''))throw new Error('Permohonan ini belum mempunyai alur Kaji Ulang dan Pokja tujuan.');
  if(!['SIAP_PROSES_INAPROC','REVIU_POKJA','REVIU_ULANG','PERLU_DETAIL_PPK'].includes(String(req.status||'')))
    throw new Error('Tahap paket ini tidak bisa dikembalikan ke Pokja melalui menu koreksi.');
  if(['TAYANG','EVALUASI','HANDOVER','BATAL','GAGAL'].includes(String(req.mini_stage||'')) ||
     ['NEGOSIASI','HASIL_NEGOSIASI','HANDOVER'].includes(String(req.nego_stage||'')) || String(req.inaproc_code||''))
    throw new Error('Proses sudah berjalan di INAPROC. Selesaikan penanganan proses eksternal dahulu; sistem tidak mengembalikan otomatis.');
  const before=adminCorrectionSnapshot_(req),now=new Date(),nextRound=(Number(req.current_round)||1)+1;
  // Data dan dokumen lama tidak dihapus. BA putaran sebelumnya tidak otomatis berlaku untuk putaran baru.
  updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),hit.row,{
    status:STATUS.REVIU_ULANG,current_round:nextRound,review_started_at:now,review_completed_at:'',
    kaji_ulang_date:'',kaji_ulang_result:'',kaji_ulang_note:'',method_locked_at:'',details_submitted_at:'',
    selection_process:'PERSIAPAN',competition_type:'',mini_stage:'',nego_stage:'',
    mini_tayang_at:'',mini_handover_at:'',mini_failure_at:'',mini_last_change_at:'',nego_started_at:'',nego_handover_at:'',updated_at:now
  });
  audit_(user,'ADMIN_RETURN_POKJA',req.request_id,{note,oldStatus:before.status,oldProcess:before.selection_process,oldType:before.competition_type,oldMiniStage:before.mini_stage,oldNegoStage:before.nego_stage,oldRound:before.current_round,newRound:nextRound,newStatus:STATUS.REVIU_ULANG});
  appendNote_(user,req.request_id,'PERBAIKAN_ADMIN','KEMBALI_KE_POKJA',note);
  const current=getRequest_(req.request_id);
  try{notifyPokjaStatus_(current,'ADMIN_RETURN',note,nextRound);}catch(e){Logger.log('Notifikasi pengembalian tertunda: '+String(e));}
  return adminCorrectionSnapshot_(current);
}

function adminList_(user) {
  requireRole_(user,['ADMIN']);ensureUserEmailSchema_();
  const users=rows_(sheet_(PBJWF.SHEETS.USERS)).filter(u=>String(u.role||'')!=='VERIFIKATOR_UKPBJ'&&!String(u.deleted_at||''));
  const teams=rows_(sheet_(PBJWF.SHEETS.POKJA)).filter(t=>truthy_(t.active));
  // Baca keanggotaan Pokja sekali untuk semua akun, bukan satu request Sheet per akun.
  const memberships=pokjaMembershipIndex_(users,teams);
  const publicUsers=users.map(u=>({...publicUser_(u),pokja_ids:u.role==='POKJA'?[...(memberships.get(String(u.user_id))||[])]:[],email:u.email||''}));
  return {users:publicUsers,pokja:listPokjaCapacity_().map(p=>({...p,year:pokjaYear2905_(p)})),docConfig:activeDocConfig_(true),opdMaster:rows_(sheet_(PBJWF.SHEETS.MASTER_OPD)).filter(x=>truthy_(x.active)).sort((a,b)=>Number(a.sort||999)-Number(b.sort||999))};
}

function adminSaveUser_(user,data) {
  pastikanDatabaseProduksiORBITA_();
  requireRole_(user,['ADMIN']);ensureUserEmailSchema_();
  const username=String(data.username||'').trim().toLowerCase(), role=String(data.role||'').toUpperCase();
  if(!username||!String(data.nama||'').trim()||!ROLES.includes(role))throw new Error('Username, nama, dan role wajib diisi.');
  if(role==='PPK'){const opd=String(data.opd||'').trim();if(!opd)throw new Error('Satuan kerja PPK wajib dipilih.');const valid=rows_(sheet_(PBJWF.SHEETS.MASTER_OPD)).some(x=>truthy_(x.active)&&String(x.nama_opd||'')===opd);if(!valid)throw new Error('Satuan kerja tidak ada pada master.');}
  const email=String(data.email||'').trim().toLowerCase();
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Alamat email tidak valid.');
  const selected=role==='POKJA'?[...new Set((Array.isArray(data.pokjaIds)?data.pokjaIds:[data.pokjaId]).map(String).filter(Boolean))]:[];
  if(selected.length){const allowed=new Set(rows_(sheet_(PBJWF.SHEETS.POKJA)).filter(p=>truthy_(p.active)).map(p=>String(p.pokja_id)));if(selected.some(id=>!allowed.has(id)))throw new Error('Ada Pokja yang tidak tersedia.');}
  const primary=selected[0]||'';
  const sh=sheet_(PBJWF.SHEETS.USERS); const byId=data.userId?findRow_(sh,'user_id',data.userId):null; const byName=findRow_(sh,'username',username);
  if(byName&&(!byId||byName.obj.user_id!==byId.obj.user_id))throw new Error('Username sudah digunakan.');
  if(byId){updateRow_(sh,byId.row,{username,nama:String(data.nama).trim(),role,opd:String(data.opd||''),pokja_id:primary,email,active:data.active!==false,updated_at:new Date()});savePokjaMemberships_(byId.obj.user_id,selected);revokeUserSessions_(byId.obj.user_id);audit_(user,'ADMIN_UPDATE_USER','',{targetUser:byId.obj.user_id,pokjaIds:selected});return {...publicUser_(findRow_(sh,'user_id',byId.obj.user_id).obj),email};}
  const password=String(data.password||''); if(password.length<6)throw new Error('Password awal minimal 6 karakter.'); const salt=randomToken_().slice(0,24);
  const obj={user_id:id_('USR'),username:username,password_hash:hashPassword_(password,salt),salt:salt,nama:String(data.nama).trim(),role:role,opd:String(data.opd||''),pokja_id:primary,email:email,active:data.active!==false,created_at:new Date(),updated_at:new Date(),last_login:''};appendObj_(sh,obj);savePokjaMemberships_(obj.user_id,selected);audit_(user,'ADMIN_CREATE_USER','',{targetUser:obj.user_id,role:role});return {...publicUser_(obj),email:email};
}

function adminDeleteUser_(user,payload){
  requireRole_(user,['ADMIN']);const id=String(payload.userId||'').trim();
  if(!id||id===String(user.user_id))throw new Error('Akun Admin yang sedang digunakan tidak dapat dihapus.');
  const sh=sheet_(PBJWF.SHEETS.USERS),hit=findRow_(sh,'user_id',id);
  if(!hit||String(hit.obj.deleted_at||''))throw new Error('Akun tidak ditemukan.');
  if(hit.obj.role==='ADMIN'&&rows_(sh).filter(u=>u.role==='ADMIN'&&truthy_(u.active)&&!u.deleted_at).length<=1)throw new Error('Admin terakhir tidak bisa dihapus.');
  ensureSheet_(ss_(),PBJWF.SHEETS.USERS,PBJ_HEADERS.PBJ_USERS);
  updateRow_(sheet_(PBJWF.SHEETS.USERS),hit.row,{active:false,deleted_at:new Date(),updated_at:new Date()});
  revokeUserSessions_(id);audit_(user,'ADMIN_DELETE_USER','',{targetUser:id,username:hit.obj.username});
  return true;
}

function adminResetPassword_(user,payload) {
  requireRole_(user,['ADMIN']); const sh=sheet_(PBJWF.SHEETS.USERS); const hit=findRow_(sh,'user_id',String(payload.userId||'')); if(!hit)throw new Error('User tidak ditemukan.');
  const password=String(payload.password||'');if(password.length<6)throw new Error('Password minimal 6 karakter.');const salt=randomToken_().slice(0,24);updateRow_(sh,hit.row,{salt:salt,password_hash:hashPassword_(password,salt),updated_at:new Date()});revokeUserSessions_(hit.obj.user_id);audit_(user,'ADMIN_RESET_PASSWORD','',{targetUser:hit.obj.user_id});return true;
}

function adminSavePokja_(user,data) {
  requireRole_(user,['ADMIN']);
  // Menambah kolom di paling kanan; baris lama tidak dipindah atau diubah.
  const sh=ensureSheet_(ss_(),PBJWF.SHEETS.POKJA,PBJ_HEADERS.PBJ_POKJA);
  const id=String(data.pokjaId||'').trim(),name=String(data.nama||'').trim();
  if(!name)throw new Error('Nama Pokja wajib diisi.');
  const year=pbjYear2904_(data.year===undefined?2026:data.year,false);
  const cap=Math.max(1,Number(data.capacityMax)||8);
  let obj;
  if(id){
    const hit=findRow_(sh,'pokja_id',id);
    if(!hit)throw new Error('Pokja tidak ditemukan.');
    const previousYear=pokjaYear2905_(hit.obj);
    if(previousYear!==year)throw new Error('Tahun Anggaran Pokja tidak dapat diubah karena dapat merusak penugasan lama. Buat Pokja baru untuk TA '+year+'.');
    updateRow_(sh,hit.row,{nama:name,capacity_max:cap,active:data.active!==false,updated_at:new Date()});
    obj=findRow_(sh,'pokja_id',id).obj;
  }else{
    // Nama Pokja 1 boleh sama di dua tahun; tidak boleh ganda di tahun yang sama.
    const duplicate=rows_(sh).some(p=>pokjaYear2905_(p)===year&&String(p.nama||'').trim().toLowerCase()===name.toLowerCase());
    if(duplicate)throw new Error('Nama Pokja TA '+year+' sudah ada.');
    obj={pokja_id:id_('PKJ'),nama:name,capacity_max:cap,active:data.active!==false,year:year,created_at:new Date(),updated_at:new Date()};
    appendObj_(sh,obj);
  }
  audit_(user,'ADMIN_SAVE_POKJA','',{pokjaId:obj.pokja_id,year:year});
  return {...obj,year:year};
}

function adminSaveDocConfig_(user,data) {
  requireRole_(user,['ADMIN']); const sh=sheet_(PBJWF.SHEETS.DOC_CONFIG); const type=String(data.docType||'').trim().toUpperCase().replace(/[^A-Z0-9_]+/g,'_').replace(/^_+|_+$/g,'');
  const label=String(data.label||'').trim();if(!type)throw new Error('Kode dokumen wajib diisi.');if(!label)throw new Error('Nama dokumen wajib diisi.');if(type==='SURAT_PERINTAH_POKJA')throw new Error('Surat Perintah Pokja diatur oleh alur disposisi.');
  const hit=findRow_(sh,'doc_type',type); const obj={doc_type:type,label:label,required:data.required!==false,scope:String(data.scope||'ALL'),sort:Number(data.sort)||99,active:data.active!==false};
  if(hit)updateRow_(sh,hit.row,obj);else appendObj_(sh,obj);clearDocConfigCache_();audit_(user,'ADMIN_SAVE_DOC_CONFIG','',{docType:type,label:label,active:obj.active});return obj;
}

function adminDeleteDocConfig_(user,payload) {
  requireRole_(user,['ADMIN']);const sh=sheet_(PBJWF.SHEETS.DOC_CONFIG);const type=String(payload.docType||'').trim().toUpperCase();if(!type)throw new Error('Dokumen belum dipilih.');
  const hit=findRow_(sh,'doc_type',type);if(!hit)throw new Error('Dokumen tidak ditemukan.');if(type==='SURAT_PERINTAH_POKJA')throw new Error('Surat Perintah Pokja tidak dapat dihapus dari sini.');
  updateRow_(sh,hit.row,{active:false});clearDocConfigCache_();audit_(user,'ADMIN_DELETE_DOC_CONFIG','',{docType:type,label:hit.obj.label||type});return {...hit.obj,active:false};
}

function adminAudit_(user,payload) { requireRole_(user,['ADMIN']); const limit=Math.min(500,Math.max(20,Number(payload.limit)||150));return rows_(sheet_(PBJWF.SHEETS.AUDIT)).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,limit); }

// Indeks keanggotaan seluruh akun dibuat sekali per eksekusi.
// Sumber kebenaran: PBJ_POKJA_MEMBERS + pokja_id lama pada akun (kompatibilitas).
function pokjaMembershipIndex_(users,teams){
  const activeIds=new Set((teams||[]).filter(t=>truthy_(t.active)).map(t=>String(t.pokja_id||'')));
  const byUser=new Map();
  (users||[]).forEach(u=>{
    if(String(u.role||'')!=='POKJA')return;
    const ids=new Set(),primary=String(u.pokja_id||'').trim();
    if(activeIds.has(primary))ids.add(primary);
    byUser.set(String(u.user_id||''),ids);
  });
  if(byUser.size){
    rows_(sheet_(PBJWF.SHEETS.MEMBERS)).forEach(m=>{
      if(!truthy_(m.active))return;
      const ids=byUser.get(String(m.user_id||'')),id=String(m.pokja_id||'').trim();
      if(ids&&activeIds.has(id))ids.add(id);
    });
  }
  return byUser;
}
function listPokjaCapacity_(requestRows,yearFilter='ALL') {
  const teams=rows_(sheet_(PBJWF.SHEETS.POKJA)).filter(t=>truthy_(t.active)&&(yearFilter==='ALL'||pokjaYear2905_(t)===Number(yearFilter)));
  const teamYearById=new Map(teams.map(t=>[String(t.pokja_id),pokjaYear2905_(t)]));
  let reqs=requestRows;
  if(!Array.isArray(reqs)){
    const stored=rows_(sheet_(PBJWF.SHEETS.REQUESTS));
    const report=stored.some(reportEligible_)?readInaprocReport_():null;
    reqs=stored.map(r=>requestWithReport_(r,report));
  }
  const users=rows_(sheet_(PBJWF.SHEETS.USERS));
  const memberships=pokjaMembershipIndex_(users,teams);
  const activeStatuses=new Set([STATUS.DITUGASKAN_POKJA,STATUS.REVIU_POKJA,STATUS.PERLU_PERBAIKAN_PPK,STATUS.REVIU_ULANG,STATUS.PERLU_DETAIL_PPK,STATUS.SIAP_INAPROC,STATUS.PROSES_INAPROC]);
  const counts=new Map(),members=new Map();
  teams.forEach(t=>{const id=String(t.pokja_id);counts.set(id,{active:0,done:0});members.set(id,[]);});
  (reqs||[]).forEach(r=>{
    const id=String(r.assigned_pokja_id||''),bucket=counts.get(id);if(!bucket||teamYearById.get(id)!==pbjRequestYear2904_(r))return;
    // Handover berarti pekerjaan Pokja telah selesai. Jangan ikut
    // menghitungnya sebagai aktif walau status INAPROC masih berjalan.
    if(rupHasHandover_(r))bucket.done++;
    else if(activeStatuses.has(r.status))bucket.active++;
  });
  users.forEach(u=>{
    if(u.role!=='POKJA'||!truthy_(u.active)||u.deleted_at)return;
    const profile=publicUser_(u);
    for(const id of memberships.get(String(u.user_id))||[]){const arr=members.get(id);if(arr)arr.push(profile);}
  });
  return teams.map(t=>{
    const id=String(t.pokja_id),count=counts.get(id),max=Math.max(1,Number(t.capacity_max)||8);
    return {...t,year:pokjaYear2905_(t),activeCount:count.active,doneCount:count.done,totalCount:count.active+count.done,remaining:Math.max(0,max-count.active),loadPct:Math.min(100,count.active/max*100),members:members.get(id)};
  });
}

function getRequestHitAuthorized_(user,requestId){const hit=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id',String(requestId||''));const req=hit&&hit.obj;if(!req)throw new Error('Permohonan tidak ditemukan.');if(user.role==='PPK'&&req.ppk_user_id!==user.user_id)throw new Error('Permohonan bukan milik akun ini.');if(user.role==='KEPALA_UKPBJ'&&['DRAFT','PERLU_KELENGKAPAN'].includes(String(req.status||'')))throw new Error('Permohonan belum dikirim oleh PPK.');if(user.role==='POKJA'&&!pokjaAssignedTo2914_(user,req)&&!pokjaCanReadLinkedRequest_(user,req))throw new Error('Paket tidak ditugaskan ke Pokja akun ini.');return hit;}
function getRequestAuthorized_(user,requestId) {return getRequestHitAuthorized_(user,requestId).obj;}
function getRequest_(id){const hit=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id',String(id||''));return hit?hit.obj:null;}
function updateRequest_(id,patch){const hit=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id',id);if(!hit)throw new Error('Permohonan tidak ditemukan.');updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),hit.row,patch);}
function touchRequest_(id){updateRequest_(id,{updated_at:new Date()});}
function setRequestStatus_(user,id,status,detail){updateRequest_(id,{status:status,updated_at:new Date()});audit_(user,'STATUS_'+status,id,detail||{});}
function currentDocs_(requestId){return rows_(sheet_(PBJWF.SHEETS.DOCS)).filter(x=>x.request_id===requestId&&truthy_(x.is_current));}
function currentRoundReviews_(requestId,round){return rows_(sheet_(PBJWF.SHEETS.REVIEWS)).filter(x=>x.request_id===requestId&&Number(x.round)===Number(round));}
function assertDocsComplete_(requestId){const req=getRequest_(requestId),newTypes=['SK_PPK','DPA_ANGGARAN','SCREENSHOT_RUP'];const required=activeDocConfig_().filter(x=>truthy_(x.required)&&(isNewKaji2817_(req)||!newTypes.includes(x.doc_type)));const docs=currentDocs_(requestId);const missing=required.filter(c=>!docs.some(d=>d.doc_type===c.doc_type));if(missing.length)throw new Error('Dokumen belum lengkap: '+missing.map(x=>x.label).join(', '));}
function assertReviewCoverage_(requestId,round){const required=activeDocConfig_().filter(x=>truthy_(x.required));const docs=currentDocs_(requestId);const rev=currentRoundReviews_(requestId,round);const missing=[];required.forEach(c=>{const d=docs.find(x=>x.doc_type===c.doc_type);if(!d){missing.push(c.label);return;}const r=rev.find(x=>x.doc_id===d.doc_id);if(!r)missing.push(c.label);});if(missing.length)throw new Error('Reviu belum lengkap: '+missing.join(', '));}
function assertReviewComplete_(requestId,round){assertReviewCoverage_(requestId,round);const bad=currentRoundReviews_(requestId,round).filter(x=>x.status==='PERLU_PERBAIKAN');if(bad.length)throw new Error('Masih ada dokumen yang perlu diperbaiki: '+bad.map(x=>x.doc_type).join(', '));}

/** Notifikasi memakai audit proses yang sudah tersedia, tanpa menambah write pada alur pemilihan. */
// Daftar ini khusus pemberitahuan tindak lanjut, bukan semua aktivitas paket.
// Pembagian role di sini juga digunakan untuk validasi baca di readNotification_.
const PBJ_NOTIFICATION_EVENTS = {
  SUBMIT_REQUEST:['Permohonan masuk','KEPALA_UKPBJ'],
  ASSIGN_POKJA:['Pokja telah ditetapkan','POKJA'],
  REJECT_REQUEST:['Permohonan ditolak','PPK'],
  KIRIM_UNDANGAN_KAJI:['Undangan Kaji Ulang','PPK'],
  KAJI_ULANG_LANJUT:['Hasil Kaji Ulang sesuai','PPK'],
  KAJI_ULANG_PERBAIKAN:['Dokumen perlu diperbaiki','PPK'],
  KAJI_ULANG_TIDAK_SESUAI:['Dokumen perlu diperbaiki','PPK'],
  SEND_REVISION:['Perbaikan dokumen diperlukan','PPK'],
  RESUBMIT_REVISION:['Perbaikan dokumen dikirim','POKJA'],
  RESUBMIT_KAJI_REVISION:['Tindak lanjut Kaji Ulang','POKJA'],
  SUBMIT_KAJI_DETAILS:['Detail pemilihan dikirim','POKJA'],
  MINI_GAGAL:['Mini Kompetisi gagal','PPK'],
  MINI_BATAL:['Mini Kompetisi dibatalkan','PPK'],
  MINI_HANDOVER:['Handover Mini Kompetisi','PPK'],
  NEGO_HANDOVER:['Handover Negosiasi','PPK'],
  NEGO_BATAL:['Negosiasi dibatalkan','PPK'],
  STATUS_DITOLAK_KEPALA:['Permohonan ditolak','PPK']
};
function notificationSheets_(){
  const db=ss_();
  const a=db.getSheetByName(PBJWF.SHEETS.NOTIFICATIONS)||ensureSheet_(db,PBJWF.SHEETS.NOTIFICATIONS,PBJ_HEADERS.PBJ_NOTIFIKASI);
  const b=db.getSheetByName(PBJWF.SHEETS.NOTIFICATION_READS)||ensureSheet_(db,PBJWF.SHEETS.NOTIFICATION_READS,PBJ_HEADERS.PBJ_NOTIFIKASI_BACA);
  return {broadcast:a,reads:b};
}
// Hanya mengambil ekor log: tidak membaca ulang seluruh riwayat audit tiap membuka lonceng.
function notificationTailPhysical_(sh,limit){
  const end=sh.getLastRow(),last=sh.getLastColumn();if(end<2||limit<1)return [];
  const count=Math.min(end-1,limit),headers=headers_(sh);
  return sh.getRange(end-count+1,1,count,last).getValues().reverse().map(r=>{
    const obj={};headers.forEach((k,i)=>obj[k]=normalizeCell_(r[i]));return obj;
  });
}
function notificationTail_(sh,limit){
  if(sh.getName()!==PBJWF.SHEETS.AUDIT||sh.getParent().getId()!==PBJWF.DB_ID)return notificationTailPhysical_(sh,limit);
  const out=[],parts=shardSheets_(sh.getName(),sh);
  for(let i=parts.length-1;i>=0&&out.length<limit;i--)out.push(...notificationTailPhysical_(parts[i],limit-out.length));
  return out;
}
function notificationVisible_(user,req){
  if(!req)return false;
  if(user.role==='PPK')return String(req.ppk_user_id||'')===String(user.user_id);
  if(user.role==='POKJA')return pokjaAssignedTo2914_(user,req);
  if(user.role==='KEPALA_UKPBJ')return !['DRAFT','PERLU_KELENGKAPAN'].includes(String(req.status||''));
  return ['ADMIN','PIMPINAN','PENGAWAS'].includes(user.role);
}
function notificationCandidates_(user,options={}){
  const sh=notificationSheets_();
  // Riwayat penuh hanya dibaca bila menu Notifikasi dibuka; lonceng tetap ringan.
  const archive=options.archive===true;
  const published=notificationTail_(sh.broadcast,archive?Math.max(0,sh.broadcast.getLastRow()-1):160).filter(n=>String(n.active).toLowerCase()!=='false');
  const auditSheet=sheet_(PBJWF.SHEETS.AUDIT);
  const audit=notificationTail_(auditSheet,archive?shardSheets_(PBJWF.SHEETS.AUDIT,auditSheet).reduce((n,t)=>n+Math.max(0,t.getLastRow()-1),0):360);
  const role=String(user.role||''),userId=String(user.user_id||'');
  const filteredAudit=audit.filter(a=>a.request_id&&PBJ_NOTIFICATION_EVENTS[a.action]&&String(a.user_id)!==userId&&PBJ_NOTIFICATION_EVENTS[a.action][1].split(',').includes(role));
  const wantsRequests=filteredAudit.length||published.some(n=>n.request_id);
  let requests={};if(wantsRequests){rows_(sheet_(PBJWF.SHEETS.REQUESTS)).forEach(r=>requests[String(r.request_id)]=r);}
  const result=[];
  published.forEach(n=>{
    let roles=[];try{roles=JSON.parse(String(n.target_roles||'[]'));}catch(_){roles=[]}
    if(!Array.isArray(roles)||!roles.includes(role))return;
    const id=String(n.request_id||'');if(id&&!notificationVisible_(user,requests[id]))return;
    result.push({id:String(n.notification_id),created_at:n.created_at,type:'broadcast',title:String(n.title||'Pengumuman'),message:String(n.message||''),request_id:id,attachment_name:String(n.attachment_name||''),attachment_url:String(n.attachment_url||''),attachments_json:String(n.attachments_json||'')});
  });
  filteredAudit.forEach(a=>{
    const req=requests[String(a.request_id||'')];if(!notificationVisible_(user,req))return;
    const conf=PBJ_NOTIFICATION_EVENTS[a.action];
    result.push({id:String(a.audit_id),created_at:a.created_at,type:'permohonan',title:conf[0],message:String(req.judul_permohonan||req.nama_paket||req.request_id||'').slice(0,180),request_id:String(a.request_id)});
  });
  result.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  return archive?result:result.slice(0,85);
}
function listNotifications_(user,payload={}){
  const available=notificationCandidates_(user,{archive:payload.archive===true});
  const sheet=notificationSheets_().reads,row=findRow_(sheet,'user_id',user.user_id);
  let seen=[];try{seen=JSON.parse(String(row&&row.obj.read_ids_json||'[]'));}catch(_){seen=[]}
  const marks=new Set(Array.isArray(seen)?seen:[]);
  const items=available.map(x=>({...x,read:marks.has(x.id)}));
  return {items:items,unread:items.reduce((n,x)=>n+(x.read?0:1),0)};
}
function readNotification_(user,payload){
  const id=String(payload.id||'').trim();if(!id||id.length>120)throw new Error('Notifikasi tidak valid.');
  // Pastikan notifikasi milik akun ini sebelum menyimpan status baca.
  // Cari tepat satu baris berdasarkan ID; tidak perlu memuat ulang seluruh log ketika menandai dibaca.
  let target=null;
  if(id.indexOf('BC-')===0){
    const item=findRow_(notificationSheets_().broadcast,'notification_id',id);
    if(item&&String(item.obj.active).toLowerCase()!=='false'){
      let roles=[];try{roles=JSON.parse(String(item.obj.target_roles||'[]'));}catch(_){}
      if(Array.isArray(roles)&&roles.includes(user.role))target=item.obj;
    }
  }else{
    const item=findRow_(sheet_(PBJWF.SHEETS.AUDIT),'audit_id',id);
    if(item&&PBJ_NOTIFICATION_EVENTS[item.obj.action]&&String(item.obj.user_id)!==String(user.user_id)&&PBJ_NOTIFICATION_EVENTS[item.obj.action][1].split(',').includes(user.role))target=item.obj;
  }
  if(!target)throw new Error('Notifikasi tidak ditemukan atau tidak dapat diakses.');
  if(target.request_id){
    const found=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id',String(target.request_id));
    if(!found||!notificationVisible_(user,found.obj))throw new Error('Tidak memiliki akses ke permohonan.');
  }
  const sh=notificationSheets_().reads,hit=findRow_(sh,'user_id',user.user_id);
  let ids=[];try{ids=JSON.parse(String(hit&&hit.obj.read_ids_json||'[]'));}catch(_){ids=[]}
  if(!Array.isArray(ids))ids=[];
  if(!ids.includes(id)){
    ids.push(id);const obj={user_id:user.user_id,read_ids_json:JSON.stringify(ids.slice(-450)),updated_at:new Date()};
    if(hit)updateRow_(sh,hit.row,obj);else appendObj_(sh,obj);
  }
  return {id:id,read:true};
}
function sendBroadcast_(user,payload){
  requireRole_(user,['ADMIN']);
  const title=String(payload.title||'').trim(),message=String(payload.message||'').trim();
  const targets=payload.roles;
  if(!title||title.length>120||!message||message.length>1400)throw new Error('Isi judul (maks. 120) dan pesan (maks. 1.400 karakter).');
  if(!Array.isArray(targets)||!targets.length||targets.some(r=>!ROLES.includes(r))||new Set(targets).size!==targets.length)throw new Error('Pilih role penerima yang sesuai.');
  const requestId=String(payload.requestId||'').trim();
  if(requestId&&!getRequest_(requestId))throw new Error('ID permohonan tidak ditemukan.');
  const sh=notificationSheets_().broadcast;
  // nonce mencegah broadcast ganda bila pengguna menekan kirim beberapa kali / retry jaringan.
  const nonce=String(payload.clientId||'').trim();if(!/^[a-zA-Z0-9_-]{8,100}$/.test(nonce))throw new Error('Kunci pengiriman tidak valid.');
  const notifId='BC-'+nonce;
  const prior=findRow_(sh,'notification_id',notifId);
  if(prior)return {notification_id:notifId,duplicate:true};
  // Mendukung payload lama (1 lampiran) dan baru (maksimal 5 lampiran).
  const supplied=Array.isArray(payload.attachments)?payload.attachments:(payload.attachment?[payload.attachment]:[]);
  if(supplied.length>5)throw new Error('Maksimal 5 lampiran per broadcast.');
  const seenIds=new Set(),attachments=[];
  supplied.forEach(item=>{
    const claims=verifyDirectUploadClaims_(user,{ticket:item.ticket,requestId:''},'BROADCAST');
    if(String(claims.docType)!=='BROADCAST_ATTACHMENT')throw new Error('Lampiran broadcast tidak valid.');
    const fileId=String(item.driveFileId||'');
    if(seenIds.has(fileId))throw new Error('File lampiran tidak boleh sama.');seenIds.add(fileId);
    const driveFile=getVerifiedDirectDriveFile_(claims,fileId),safeName=sanitizeFileName_(claims.fileName||'Lampiran');
    try{driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);}catch(e){throw new Error('Lampiran belum dapat dibagikan. Periksa izin folder Drive.');}
    driveFile.setName(safeName);
    attachments.push({name:safeName,url:driveFile.getUrl(),fileId:driveFile.getId()});
  });
  const first=attachments[0]||{};
  // Kolom lama tetap diisi untuk kompatibilitas, daftar baru tersimpan sebagai JSON.
  if(attachments.length&&typeof sh.getLastColumn==='function'&&!headers_(sh).includes('attachments_json'))ensureSheet_(ss_(),PBJWF.SHEETS.NOTIFICATIONS,PBJ_HEADERS.PBJ_NOTIFIKASI);
  const obj={notification_id:notifId,created_at:new Date(),created_by:user.user_id,title:title,message:message,target_roles:JSON.stringify(targets),request_id:requestId,active:true,
    attachment_name:first.name||'',attachment_url:first.url||'',attachment_file_id:first.fileId||'',attachments_json:JSON.stringify(attachments)};
  appendObj_(sh,obj);
  return {notification_id:notifId,duplicate:false,attachment_name:first.name||'',attachment_count:attachments.length};
}

function publicUser_(u){return{user_id:u.user_id,username:u.username,nama:u.nama,role:u.role,opd:u.opd||'',pokja_id:u.pokja_id||'',pokja_ids:Array.isArray(u.pokja_ids)?u.pokja_ids:(u.pokja_id?[String(u.pokja_id)]:[]),active:truthy_(u.active),last_login:u.last_login||''};}
function requestDateYmd_(value){
  if(!value)return '';
  if(value instanceof Date)return Number.isFinite(value.getTime())?Utilities.formatDate(value,'Asia/Jakarta','yyyy-MM-dd'):'';
  const raw=String(value).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(raw))return raw;
  const d=new Date(raw);return isNaN(d.getTime())?'':Utilities.formatDate(d,'Asia/Jakarta','yyyy-MM-dd');
}
function requestTimeHHmm_(value){
  if(!value)return '';
  if(value instanceof Date)return Number.isFinite(value.getTime())?Utilities.formatDate(value,'Asia/Jakarta','HH:mm'):'';
  const raw=String(value).trim();if(/^\d{2}:\d{2}/.test(raw))return raw.slice(0,5);
  const d=new Date(raw);if(isNaN(d.getTime()))return '';
  if(d.getUTCFullYear()<1902){const m=(d.getUTCHours()*60+d.getUTCMinutes()+420)%1440;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
  return Utilities.formatDate(d,'Asia/Jakarta','HH:mm');
}
function publicRequest_(r){return{request_id:r.request_id,year:r.year,kode_rup:r.kode_rup,nama_paket:r.nama_paket,judul_permohonan:r.judul_permohonan||r.nama_paket||'',opd:r.opd,ppk_user_id:r.ppk_user_id,jenis:r.jenis,cara:r.cara,metode_pengadaan:r.metode_pengadaan,metode_epurchasing:r.metode_epurchasing,pagu:Number(r.pagu)||0,sumber_dana:r.sumber_dana,waktu_pemilihan:r.waktu_pemilihan,status:r.status,inaproc_version:r.inaproc_version||'',inaproc_progress:r.inaproc_progress||null,current_round:Number(r.current_round)||1,review_started_at:r.review_started_at||'',assigned_pokja_id:r.assigned_pokja_id||'',assigned_at:r.assigned_at||'',sop_started_at:r.sop_started_at||'',rejected_reason:r.rejected_reason||'',rejected_at:r.rejected_at||'',rejected_by:r.rejected_by||'',previous_request_id:r.previous_request_id||'',inaproc_code:r.inaproc_code||'',winner_name:r.winner_name||'',result_value:Number(r.result_value)||0,result_date:r.result_date||'',created_at:r.created_at||'',updated_at:r.updated_at||'',notes:r.notes||'',ppk_nama:r.ppk_nama||'',ppk_email:r.ppk_email||'',hps_alokasi:Number(r.hps_alokasi)||0,realisasi_admin:rupHasAdminRealization_(r)?Number(r.realisasi_admin):null,realisasi_admin_at:r.realisasi_admin_at||'',realisasi_admin_note:r.realisasi_admin_note||'',order_cancelled_at:r.order_cancelled_at||'',order_cancel_reference:r.order_cancel_reference||'',order_cancel_reason:r.order_cancel_reason||'',can_ppk_cancel_order:ppkOrderCancelEligible2918_(r),pagu_terpakai:rupConsumesAllocation_(r)?rupReservedValue_(r):0,can_adjust_realisasi:rupHasHandover_(r),program:r.program||'',kegiatan:r.kegiatan||'',sub_kegiatan:r.sub_kegiatan||'',produk_dalam_negeri:r.produk_dalam_negeri||'',selection_process:requestSelectionProcess_(r),workflow_scheme:r.workflow_scheme||'',kaji_ulang_date:requestDateYmd_(r.kaji_ulang_date),kaji_ulang_result:r.kaji_ulang_result||'',kaji_ulang_note:r.kaji_ulang_note||'',method_locked_at:r.method_locked_at||'',details_submitted_at:r.details_submitted_at||'',competition_type:r.competition_type||'',competition_title:r.competition_title||r.nama_paket||'',schedule_start_date:requestDateYmd_(r.schedule_start_date),schedule_end_date:requestDateYmd_(r.schedule_end_date),schedule_start_time:requestTimeHHmm_(r.schedule_start_time),schedule_end_time:requestTimeHHmm_(r.schedule_end_time),qualification_json:r.qualification_json||'',product_category:r.product_category||'',product_details_json:r.product_details_json||'',offer_type:r.offer_type||'',payment_type:r.payment_type||'',payment_terms_count:Number(r.payment_terms_count)||0,payment_terms_note:r.payment_terms_note||'',construction_details_json:r.construction_details_json||'',work_location:r.work_location||'',completion_date:requestDateYmd_(r.completion_date),submitted_at:r.submitted_at||'',mini_stage:r.mini_stage||'',mini_tayang_at:r.mini_tayang_at||'',mini_handover_at:r.mini_handover_at||'',mini_failure_at:r.mini_failure_at||'',mini_last_change_at:r.mini_last_change_at||'',nego_stage:r.nego_stage||'',nego_started_at:r.nego_started_at||'',nego_handover_at:r.nego_handover_at||'',pra_dpa:truthy_(r.pra_dpa),pra_dpa_ready:truthy_(r.pra_dpa)&&Number(r.hps_alokasi)>0&&Boolean(String(r.ppk_nama||'').trim())&&Boolean(String(r.ppk_email||'').trim())};}
function clearDocConfigCache_(){try{scriptCache_()?.remove('pbj_doc_config_active_v1');}catch(_){}}
function activeDocConfig_(includeInactive){if(!includeInactive){try{const cached=scriptCache_()?.get('pbj_doc_config_active_v1');if(cached)return JSON.parse(cached);}catch(_){}}let r=rows_(sheet_(PBJWF.SHEETS.DOC_CONFIG));r=r.filter(x=>x.doc_type!=='SURAT_PERINTAH_POKJA');if(!includeInactive)r=r.filter(x=>truthy_(x.active));r=r.sort((a,b)=>Number(a.sort)-Number(b.sort));if(!includeInactive)try{scriptCache_()?.put('pbj_doc_config_active_v1',JSON.stringify(r),60);}catch(_){}return r;}
function appendNote_(user,requestId,phase,status,note){appendObj_(sheet_(PBJWF.SHEETS.NOTES),{note_id:id_('NTE'),request_id:requestId,phase:phase,author_user_id:user.user_id,status:status,note:String(note||''),created_at:new Date()});}
function audit_(user,action,requestId,detail){const obj={audit_id:id_('AUD'),created_at:new Date(),user_id:user&&user.user_id||'',role:user&&user.role||'',action:action,request_id:requestId||'',detail_json:JSON.stringify(detail||{})};appendObj_(sheet_(PBJWF.SHEETS.AUDIT),obj);return obj;}
function requireRole_(user,allowed){if(!allowed.includes(user.role))throw new Error('Akun tidak mempunyai kewenangan untuk aksi ini.');}

function createRequestFolder_(id,rup){const root=getOrCreateWorkflowFolder_();const year=String(rup.tahun||new Date().getFullYear());const yf=getOrCreateChildFolder_(root,year);return yf.createFolder(sanitizeFileName_(id+' - '+String(rup.namaPaket||rup.kodeRup).slice(0,90)));}
function getOrCreateWorkflowFolder_(){const root=DriveApp.getFolderById(PBJWF.ROOT_DRIVE_ID);const it=root.getFoldersByName(PBJWF.FOLDER_NAME);return it.hasNext()?it.next():root.createFolder(PBJWF.FOLDER_NAME);}
function getOrCreateChildFolder_(parent,name){const it=parent.getFoldersByName(name);return it.hasNext()?it.next():parent.createFolder(name);}
function sanitizeFileName_(s){return String(s||'file').replace(/[\\/:*?"<>|#%{}~&]/g,'_').replace(/\s+/g,' ').trim().slice(0,160);}

/** Jalankan satu kali setelah memperbarui backend. Data lama tidak diubah. */
function setupNotifikasiV2844(){
  const ss=ss_();
  ensureSheet_(ss,PBJWF.SHEETS.NOTIFICATIONS,PBJ_HEADERS.PBJ_NOTIFIKASI);
  ensureSheet_(ss,PBJWF.SHEETS.NOTIFICATION_READS,PBJ_HEADERS.PBJ_NOTIFIKASI_BACA);
  return 'Notifikasi dan lampiran broadcast siap. Data lama tetap utuh.';
}
function setupNotifikasiV2837(){
  const ss=ss_();
  ensureSheet_(ss,PBJWF.SHEETS.NOTIFICATIONS,PBJ_HEADERS.PBJ_NOTIFIKASI);
  ensureSheet_(ss,PBJWF.SHEETS.NOTIFICATION_READS,PBJ_HEADERS.PBJ_NOTIFIKASI_BACA);
  return 'Notifikasi ORBITA siap.';
}

function seedDocConfig_(ss){const sh=ensureSheet_(ss,PBJWF.SHEETS.DOC_CONFIG,PBJ_HEADERS.PBJ_DOK_CONFIG);if(sh.getLastRow()>1)return;[
  ['SURAT_PERMOHONAN','Surat Permohonan E-Purchasing',true,'ALL',10,true],['SK_PPK','SK Pengangkatan PPK',true,'ALL',12,true],['DPA_ANGGARAN','Dokumen DPA Anggaran',true,'ALL',14,true],['SCREENSHOT_RUP','Screenshot RUP',false,'ALL',16,true],['KAK','KAK / Spesifikasi Teknis',true,'ALL',20,true],['HPS','HPS',true,'ALL',30,true],['RANCANGAN_KONTRAK','Rancang Kontrak',true,'ALL',40,true]
 ].forEach(r=>sh.appendRow(r));}
function setSetting_(key,value){const sh=sheet_(PBJWF.SHEETS.SETTINGS);const hit=findRow_(sh,'key',key);const obj={key:key,value:String(value),updated_at:new Date()};if(hit)updateRow_(sh,hit.row,obj);else appendObj_(sh,obj);}

let PBJWF_SS_CACHE=null;
function ss_(){return PBJ_DB_TEST_CONTEXT?PBJ_DB_TEST_CONTEXT.root:ssProduction_();}
function ssProduction_(){pastikanDatabaseProduksiORBITA_();return PBJWF_SS_CACHE||(PBJWF_SS_CACHE=SpreadsheetApp.openById(PBJWF.DB_ID));}
let PBJWF_MAIL_SS_CACHE=null;
function mailSs_(){pastikanDatabaseProduksiORBITA_();return PBJWF_MAIL_SS_CACHE||(PBJWF_MAIL_SS_CACHE=SpreadsheetApp.openById(PBJWF.MAIL_DB_ID));}
function ensureEmailQueueStorage_(){return emailEnsureProduksiStore_();}
function emailQueueSheet_(){return emailActiveQueueProduksi_(false);}
function sheet_(name){
  if(name===PBJWF.SHEETS.MAIL_QUEUE)return emailQueueSheet_();
  const sh=ss_().getSheetByName(name);
  if(!sh)throw new Error('Sheet '+name+' belum ada. Jalankan setupPemilihanPBJ().');
  return sh;
}
function ensureSheet_(ss,name,headers){
  let sh=ss.getSheetByName(name);if(!sh)sh=ss.insertSheet(name);
  const existing=sh.getLastRow()?sh.getRange(1,1,1,Math.max(1,sh.getLastColumn())).getDisplayValues()[0].map(String):[];
  const missing=headers.filter(h=>!existing.includes(h));
  const start=existing.length+1, needed=existing.length+missing.length;
  if(sh.getMaxColumns()<needed)sh.insertColumnsAfter(sh.getMaxColumns(),needed-sh.getMaxColumns());
  if(missing.length)sh.getRange(1,start,1,missing.length).setValues([missing]);
  delete PBJ_HEADER_CACHE[pbjPhysicalKey_(sh)];invalidateShardTable_(sh);sh.setFrozenRows(1);return sh;
}
// ===== v28.57 - ROTASI OTOMATIS DATABASE TRANSAKSI =====
// Database induk TIDAK dipindahkan. Login, sesi, master OPD/Pokja, kategori,
// pengaturan, Report, antrean email dan Drive tetap pada lokasi semula.
// Spreadsheet baru hanya menampung lima tab transaksi di bawah ini.
// Semua transaksi lama tetap dapat dibaca/diubah dari lokasi aslinya.
var PBJ_DB_LOCKED=false;
var PBJ_READ_CACHE={},PBJ_HEADER_CACHE={},PBJ_HIT_CACHE={},PBJ_SHARD_SS_CACHE={};
var PBJ_DB_SHARD_LIST_CACHE=null,PBJ_DB_WRITE_CHECKED=false;
// Pengujian menggunakan konteks sementara per-eksekusi. Jangan menyimpan
// ID/properti pengujian di Script Properties database produksi.
var PBJ_DB_TEST_CONTEXT=null;
function pbjRootDbId_(){return PBJ_DB_TEST_CONTEXT?PBJ_DB_TEST_CONTEXT.root.getId():PBJWF.DB_ID;}
function pbjRotationProperties_(){return PBJ_DB_TEST_CONTEXT?PBJ_DB_TEST_CONTEXT.properties:PropertiesService.getScriptProperties();}
function pbjRotationCreateSpreadsheet_(name){
  if(PBJ_DB_TEST_CONTEXT&&PBJ_DB_TEST_CONTEXT.failCreate)throw new Error('SIMULASI: pembuatan spreadsheet baru gagal.');
  const ss=SpreadsheetApp.create(name);
  if(PBJ_DB_TEST_CONTEXT)PBJ_DB_TEST_CONTEXT.createdIds.push(ss.getId());
  return ss;
}

const PBJ_DB_TABLES=[PBJWF.SHEETS.REQUESTS,PBJWF.SHEETS.DOCS,PBJWF.SHEETS.REVIEWS,PBJWF.SHEETS.NOTES,PBJWF.SHEETS.AUDIT];
const PBJ_DB_REGISTRY='PBJ_DB_SHARDS';
const PBJ_DB_LOCATOR='PBJ_DB_REQUEST_LOCATOR';
const PBJ_DB_REGISTRY_HEADERS=['spreadsheet_id','status','created_at','remarks'];
const PBJ_DB_ACTIVE_PROP='ORBITA_DB_ACTIVE_V1';
const PBJ_DB_EVER_PROP='ORBITA_DB_EVER_ROTATED_V1';
const PBJ_DB_MANIFEST_CACHE='ORBITA_DB_SHARD_IDS_V1';
// Batas operasional sengaja jauh di bawah batas Google Sheets.
// Baris kosong yang dialokasikan dan semua tab dalam satu file turut dihitung.
const PBJ_DB_LIMIT={PBJ_PERMOHONAN:3000,PBJ_DOKUMEN:12000,PBJ_REVIU:14000,PBJ_CATATAN:14000,PBJ_AUDIT_LOG:30000};
const PBJ_DB_MAX_ALLOCATED_CELLS=2500000;
function isShardTable_(name){return PBJ_DB_TABLES.indexOf(name)>=0;}
function pbjPhysicalKey_(sh){return 'PHYSICAL:'+sh.getParent().getId()+':'+sh.getName();}
function invalidateShardTable_(sh){
  const name=sh.getName();delete PBJ_READ_CACHE[name];delete PBJ_READ_CACHE[pbjPhysicalKey_(sh)];
  // Hasil cari row hanya berlaku selama satu eksekusi; buang setelah perubahan struktur.
  PBJ_HIT_CACHE={};
  // Ubah versi sinkronisasi juga saat paket lama diedit di shard arsip.
  // Hanya satu operasi cache, tanpa tambahan baca spreadsheet.
  if(isShardTable_(name)&&!PBJ_DB_TEST_CONTEXT)try{CacheService.getScriptCache().put('orbita_prod_sync_version_v1',String(Date.now()),1800);}catch(_){}
}
function shardRegistryIds_(){
  if(PBJ_DB_SHARD_LIST_CACHE)return PBJ_DB_SHARD_LIST_CACHE.slice();
  const props=pbjRotationProperties_(),active=props.getProperty(PBJ_DB_ACTIVE_PROP);
  if(!active){if(props.getProperty(PBJ_DB_EVER_PROP)==='1')throw new Error('Lokasi database ORBITA hilang. Hubungi administrator; data tidak dihapus.');return PBJ_DB_SHARD_LIST_CACHE=[];}
  try{
    const cache=PBJ_DB_TEST_CONTEXT?null:CacheService.getScriptCache(),cached=cache&&cache.get(PBJ_DB_MANIFEST_CACHE);
    if(cached){const list=JSON.parse(cached);if(Array.isArray(list)&&list.includes(active))return PBJ_DB_SHARD_LIST_CACHE=list.slice();}
  }catch(_){}
  // Registry di induk adalah sumber informasi shard yang sudah diaktifkan.
  // Jika gagal dibaca: fail CLOSED, jangan tampilkan hasil yang seolah lengkap.
  const registry=ss_().getSheetByName(PBJ_DB_REGISTRY);
  if(!registry)throw new Error('Daftar database ORBITA tidak ditemukan. Hubungi administrator.');
  const end=registry.getLastRow();
  const list=end<2?[]:registry.getRange(2,1,end-1,2).getValues().filter(r=>r[0]&&String(r[1])==='READY').map(r=>String(r[0]));
  if(!list.includes(active))throw new Error('Database ORBITA belum sinkron. Penyimpanan dihentikan agar data tidak salah lokasi.');
  PBJ_DB_SHARD_LIST_CACHE=list;
  if(!PBJ_DB_TEST_CONTEXT)try{CacheService.getScriptCache().put(PBJ_DB_MANIFEST_CACHE,JSON.stringify(list),240);}catch(_){}
  return list.slice();
}
function shardSpreadsheet_(id){
  if(String(id)===String(pbjRootDbId_()))return ss_();
  return PBJ_SHARD_SS_CACHE[id]||(PBJ_SHARD_SS_CACHE[id]=SpreadsheetApp.openById(id));
}
function shardSheets_(name,base){
  if(!isShardTable_(name))return [base||sheet_(name)];
  const out=[base||sheet_(name)];
  shardRegistryIds_().forEach(id=>{
    const sh=shardSpreadsheet_(id).getSheetByName(name);
    if(!sh)throw new Error('Struktur database ORBITA tidak lengkap: '+name+'.');
    out.push(sh);
  });
  return out;
}
function rowsPhysical_(sh){
  const key=pbjPhysicalKey_(sh);
  if(PBJ_READ_CACHE[key])return PBJ_READ_CACHE[key];
  const lr=sh.getLastRow(),lc=sh.getLastColumn();if(lr<2||lc<1)return PBJ_READ_CACHE[key]=[];
  const vals=sh.getRange(1,1,lr,lc).getValues(),h=vals.shift().map(String);
  const data=[];const name=sh.getName(),pk={PBJ_PERMOHONAN:'request_id',PBJ_DOKUMEN:'doc_id',PBJ_REVIU:'review_id'}[name];
  const ix=pk?h.indexOf(pk):-1,id=sh.getParent().getId();
  vals.forEach((row,n)=>{
    if(!row.some(v=>v!==''&&v!=null))return;
    const o={};h.forEach((k,i)=>o[k]=normalizeCell_(row[i]));data.push(o);
    if(ix>=0&&row[ix])PBJ_HIT_CACHE[name+'|'+pk+'|'+String(row[ix])]={id:id,row:n+2};
  });
  return PBJ_READ_CACHE[key]=data;
}
function rows_(sh){
  const name=sh.getName();
  // Semua pemanggil lama cukup memakai rows_(sheet_(...)).
  // Di belakang layar lima tab transaksi dibaca sebagai satu tabel logis.
  if(isShardTable_(name)&&sh.getParent().getId()===pbjRootDbId_()){
    if(PBJ_READ_CACHE[name])return PBJ_READ_CACHE[name];
    const out=[];shardSheets_(name,sh).forEach(part=>rowsPhysical_(part).forEach(row=>out.push(row)));
    return PBJ_READ_CACHE[name]=out;
  }
  return rowsPhysical_(sh);
}
function normalizeCell_(v){if(v instanceof Date)return Number.isFinite(v.getTime())?v.toISOString():'';return v;}
function headers_(sh){
  const key=pbjPhysicalKey_(sh);
  if(PBJ_HEADER_CACHE[key])return PBJ_HEADER_CACHE[key];
  return PBJ_HEADER_CACHE[key]=sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0].map(String);
}
function pbjFindPhysical_(sh,key,value){
  const h=headers_(sh),idx=h.indexOf(key);if(idx<0)return null;
  const lr=sh.getLastRow();if(lr<2)return null;
  const finder=sh.getRange(2,idx+1,lr-1,1).createTextFinder(String(value)).matchEntireCell(true).findNext();
  if(!finder)return null;
  const row=finder.getRow(),vals=sh.getRange(row,1,1,h.length).getValues()[0],obj={};
  h.forEach((k,i)=>obj[k]=normalizeCell_(vals[i]));return {row:row,obj:obj};
}
// Token row virtual hanya di dalam memori Apps Script, tidak disimpan ke spreadsheet.
// updateRow_ menulis pada spreadsheet tempat record tersebut benar-benar ditemukan.
function pbjEncodeRow_(id,row){return '__ORBITA_ROW__'+id+'#'+row;}
function pbjResolveRow_(sh,row){
  if(typeof row==='string'&&row.indexOf('__ORBITA_ROW__')===0){
    const m=/^__ORBITA_ROW__([^#]+)#(\d+)$/.exec(row);
    if(!m)throw new Error('Referensi baris database tidak valid.');
    const id=m[1];if(!shardRegistryIds_().includes(id))throw new Error('Lokasi data tidak lagi terdaftar.');
    const part=shardSpreadsheet_(id).getSheetByName(sh.getName());
    if(!part)throw new Error('Tab database tidak ditemukan.');
    return {sheet:part,row:Number(m[2])};
  }
  return {sheet:sh,row:row};
}
function findRow_(sh,key,value){
  const name=sh.getName(),root=isShardTable_(name)&&sh.getParent().getId()===pbjRootDbId_();
  if(!root)return pbjFindPhysical_(sh,key,value);
  const cacheKey=name+'|'+key+'|'+String(value),hint=PBJ_HIT_CACHE[cacheKey];
  if(hint){const physical=hint.id===pbjRootDbId_()?sh:shardSpreadsheet_(hint.id).getSheetByName(name);
    const h=headers_(physical),vals=physical.getRange(hint.row,1,1,h.length).getValues()[0],obj={};
    h.forEach((k,i)=>obj[k]=normalizeCell_(vals[i]));
    if(String(obj[key])===String(value))return {row:hint.id===pbjRootDbId_()?hint.row:pbjEncodeRow_(hint.id,hint.row),obj:obj};
  }
  // Locator mempercepat akses permohonan baru tanpa membuka semua shard.
  // Indeks hanya petunjuk, bukan sumber data: kalau hilang, pencarian lengkap tetap berjalan.
  if(name===PBJWF.SHEETS.REQUESTS&&key==='request_id'){
    const locator=ss_().getSheetByName(PBJ_DB_LOCATOR);
    if(locator){try{
      const loc=pbjFindPhysical_(locator,'request_id',value);
      const targetId=loc&&String(loc.obj.spreadsheet_id||'');
      if(targetId&&shardRegistryIds_().includes(targetId)){
        const target=shardSpreadsheet_(targetId).getSheetByName(name);
        const found=target&&pbjFindPhysical_(target,key,value);
        if(found){PBJ_HIT_CACHE[cacheKey]={id:targetId,row:found.row};return {row:pbjEncodeRow_(targetId,found.row),obj:found.obj};}
      }
    }catch(error){Logger.log('Locator permohonan tidak tersedia: '+String(error));}}
  }
  for(const part of shardSheets_(name,sh)){
    const hit=pbjFindPhysical_(part,key,value);if(!hit)continue;
    const id=part.getParent().getId();PBJ_HIT_CACHE[cacheKey]={id:id,row:hit.row};
    return {row:id===pbjRootDbId_()?hit.row:pbjEncodeRow_(id,hit.row),obj:hit.obj};
  }
  return null;
}
function pbjAllocatedCells_(ss){
  return ss.getSheets().reduce((sum,sh)=>sum+sh.getMaxRows()*sh.getMaxColumns(),0);
}
function pbjSourceNearLimit_(ss){
  const base=ss.getId()===pbjRootDbId_();
  // Induk mempunyai master statis besar: hanya tab transaksi yang memicu rotasi.
  // Tetap periksa total keseluruhan file agar tidak menabrak limit Google Sheets.
  if(pbjAllocatedCells_(ss)>= (PBJ_DB_TEST_CONTEXT?900000:(base?14000000:PBJ_DB_MAX_ALLOCATED_CELLS)))return true;
  const limits=PBJ_DB_TEST_CONTEXT?PBJ_DB_TEST_CONTEXT.limits:PBJ_DB_LIMIT;
  return PBJ_DB_TABLES.some(name=>{const sh=ss.getSheetByName(name);return sh&&sh.getLastRow()>=limits[name];});
}
function pbjCreateReadyShard_(){
  const props=pbjRotationProperties_(),oldId=props.getProperty(PBJ_DB_ACTIVE_PROP)||pbjRootDbId_();
  const old=shardSpreadsheet_(oldId);
  if(!pbjSourceNearLimit_(old))return oldId;
  // Tulis di bawah ScriptLock yang sama dengan alur pengajuan/reviu;
  // tidak mengunci transfer upload ke Google Drive.
  const name='ORBITA_PRODUKSI_TRANSAKSI_'+Utilities.formatDate(new Date(),'Asia/Jakarta','yyyyMMdd_HHmmss');
  const created=pbjRotationCreateSpreadsheet_(name);
  try{
    // File milik akun deployer Apps Script. Upayakan tempatkan pada folder induk.
    // Bila DriveApp.moveTo tidak diizinkan, file tetap aman pada My Drive.
    PBJ_DB_TABLES.forEach((tab,i)=>{
      const sh=i===0?created.getSheets()[0].setName(tab):created.insertSheet(tab);
      const h=PBJ_HEADERS[tab];
      if(sh.getMaxColumns()<h.length)sh.insertColumnsAfter(sh.getMaxColumns(),h.length-sh.getMaxColumns());
      sh.getRange(1,1,1,h.length).setValues([h]);sh.setFrozenRows(1);
    });
    SpreadsheetApp.flush();
    // Validasi semua tab dan header sebelum shard pernah dipakai menulis.
    PBJ_DB_TABLES.forEach(tab=>{const sh=created.getSheetByName(tab),h=headers_(sh);
      if(!sh||PBJ_HEADERS[tab].some(c=>!h.includes(c)))throw new Error('Validasi tab gagal: '+tab);
    });
    // Indeks tidak menyimpan data bisnis dan boleh dibangun ulang saat diperlukan.
    ensureSheet_(ss_(),PBJ_DB_LOCATOR,['request_id','spreadsheet_id','created_at']);
    const registry=ensureSheet_(ss_(),PBJ_DB_REGISTRY,PBJ_DB_REGISTRY_HEADERS);
    registry.appendRow([created.getId(),'READY',new Date(),'Dibuat otomatis; transaksi lama tetap tersedia']);
    SpreadsheetApp.flush();
    // COMMIT paling akhir: shard telah terdaftar dan siap menampung data.
    props.setProperty(PBJ_DB_EVER_PROP,'1');
    props.setProperty(PBJ_DB_ACTIVE_PROP,created.getId());
    PBJ_DB_SHARD_LIST_CACHE=null;PBJ_DB_WRITE_CHECKED=true;
    if(!PBJ_DB_TEST_CONTEXT)try{CacheService.getScriptCache().remove(PBJ_DB_MANIFEST_CACHE);}catch(_){}
    PBJ_SHARD_SS_CACHE[created.getId()]=created;
    return created.getId();
  }catch(error){
    // Jika gagal sebelum commit, ID aktif tetap mengarah ke file lama.
    // File baru bisa dipakai sebagai arsip diagnostik, tapi tidak pernah dianggap aktif.
    throw new Error('Pergantian database dibatalkan; tidak ada data yang dipindahkan. '+String(error.message||error));
  }
}
function pbjActiveWriteSheet_(name){
  // Cek kuota maksimal sekali per eksekusi, dan hanya saat sedang memegang
  // workflow lock. Pengecekan dicache agar tidak menambah waktu upload.
  const props=pbjRotationProperties_();
  if(PBJ_DB_LOCKED&&!PBJ_DB_WRITE_CHECKED){
    PBJ_DB_WRITE_CHECKED=true;
    const cache=PBJ_DB_TEST_CONTEXT?null:CacheService.getScriptCache(),key='ORBITA_DB_QUOTA_OK_V1';
    if(!cache||!cache.get(key)){
      const activeId=props.getProperty(PBJ_DB_ACTIVE_PROP)||pbjRootDbId_();
      if(pbjSourceNearLimit_(shardSpreadsheet_(activeId)))pbjCreateReadyShard_();
      else if(cache)try{cache.put(key,'1',180);}catch(_){}
    }
  }
  const id=props.getProperty(PBJ_DB_ACTIVE_PROP);
  if(!id)return sheet_(name);
  // Validasi manifest menghindari silent-write ke file yang belum di-commit.
  if(!shardRegistryIds_().includes(id))throw new Error('Database baru belum terdaftar. Penyimpanan dihentikan agar data aman.');
  const sh=shardSpreadsheet_(id).getSheetByName(name);
  if(!sh)throw new Error('Tab penyimpanan '+name+' tidak ditemukan.');
  return sh;
}
function appendObj_(sh,obj){
  const target=isShardTable_(sh.getName())&&sh.getParent().getId()===pbjRootDbId_()?pbjActiveWriteSheet_(sh.getName()):sh;
  // Bila di versi berikutnya ada kolom tambahan, shard diperbarui otomatis,
  // tanpa menyentuh atau menyalin data yang sudah ada.
  let h=headers_(target);
  if(isShardTable_(target.getName())&&PBJ_HEADERS[target.getName()].some(k=>!h.includes(k))){
    ensureSheet_(target.getParent(),target.getName(),PBJ_HEADERS[target.getName()]);
    h=headers_(target);
  }
  // v29.03: siapkan format angka HPS SEBELUM appendRow. Format tanggal
  // dari baris lama tidak boleh diwariskan ke permohonan yang baru dibuat.
  const isRequest=target.getName()===PBJWF.SHEETS.REQUESTS;
  const hpsIndex=isRequest?h.indexOf('hps_alokasi'):-1;
  if(hpsIndex>=0&&Object.prototype.hasOwnProperty.call(obj,'hps_alokasi')){
    const hps=pbjHpsNumeric2903_(obj.hps_alokasi);
    const nextRow=target.getLastRow()+1;
    if(nextRow>target.getMaxRows())target.insertRowsAfter(target.getMaxRows(),nextRow-target.getMaxRows());
    target.getRange(nextRow,hpsIndex+1).setNumberFormat('0');
    obj={...obj,hps_alokasi:hps};
  }
  target.appendRow(h.map(k=>obj[k]==null?'':obj[k]));
  invalidateShardTable_(target);
  if(target.getName()===PBJWF.SHEETS.REQUESTS&&target.getParent().getId()!==pbjRootDbId_()&&obj.request_id){
    // Append indeks hanya saat paket baru dibuat, bukan saat setiap upload.
    // Kegagalan indeks tidak boleh membatalkan paket yang sudah tersimpan.
    try{
      const loc=ss_().getSheetByName(PBJ_DB_LOCATOR);if(!loc)throw new Error('Tab indeks belum tersedia.');
      loc.appendRow([String(obj.request_id),target.getParent().getId(),new Date()]);
    }catch(error){Logger.log('Indeks permohonan perlu diperiksa: '+String(error));}
  }
}
// v29.03: HPS harus angka rupiah utuh. Sel tanggal tidak boleh diteruskan
// sebagai HPS sewaktu permohonan diperbarui, termasuk pada shard rotasi.
function pbjHpsNumeric2903_(value){
  if(value instanceof Date)throw new Error('HPS tidak boleh berupa tanggal.');
  const n=Number(value);
  if(!Number.isSafeInteger(n)||n<=0)throw new Error('HPS wajib angka rupiah positif yang valid.');
  return n;
}
function updateRow_(sh,row,patch){
  const dest=pbjResolveRow_(sh,row),target=dest.sheet;
  let h=headers_(target);
  if(isShardTable_(target.getName())&&Object.keys(patch).some(k=>PBJ_HEADERS[target.getName()].includes(k)&&!h.includes(k))){
    ensureSheet_(target.getParent(),target.getName(),PBJ_HEADERS[target.getName()]);h=headers_(target);
  }
  if(target.getName()===PBJWF.SHEETS.REQUESTS){
    // Patch per kolom: update status/reviu/upload tidak boleh membaca dan
    // menuliskan ulang HPS atau 81 kolom lain yang sedang tidak diubah.
    const changes=[];
    Object.keys(patch).forEach(k=>{
      const index=h.indexOf(k);
      if(index<0)return; // sama dengan perilaku versi sebelumnya
      const value=k==='hps_alokasi'?pbjHpsNumeric2903_(patch[k]):patch[k];
      changes.push({index,value});
    });
    if(!changes.length)return;
    changes.sort((a,b)=>a.index-b.index);
    const idCol=h.indexOf('request_id');
    if(idCol<0)throw new Error('Header request_id tidak tersedia. Pembaruan dibatalkan.');
    // Cek referensi baris sebelum penulisan, termasuk pada database rotasi.
    // Request ID tidak boleh berganti lewat fungsi pembaruan parsial.
    const expected=Object.prototype.hasOwnProperty.call(patch,'request_id')?String(patch.request_id||''):'';
    const currentId=String(target.getRange(dest.row,idCol+1).getDisplayValue()||'').trim();
    if(!currentId||(expected&&expected!==currentId))throw new Error('Nomor permohonan pada baris berubah. Pembaruan dibatalkan.');
    const hpsChange=changes.find(x=>h[x.index]==='hps_alokasi');
    if(hpsChange)target.getRange(dest.row,hpsChange.index+1).setNumberFormat('0');
    // Gabungkan hanya kolom yang bersebelahan; tidak ada getValues satu baris.
    let group=[changes[0]];
    const writeGroup=()=>target.getRange(dest.row,group[0].index+1,1,group.length).setValues([group.map(x=>x.value)]);
    for(let i=1;i<changes.length;i++){
      if(changes[i].index===group[group.length-1].index+1)group.push(changes[i]);
      else{writeGroup();group=[changes[i]];}
    }
    writeGroup();
    if(hpsChange){
      SpreadsheetApp.flush();
      const actual=target.getRange(dest.row,hpsChange.index+1).getValue();
      if(typeof actual!=='number'||actual!==hpsChange.value)
        throw new Error('Nilai HPS yang tersimpan tidak cocok. Periksa format kolom HPS.');
    }
    invalidateShardTable_(target);
    return;
  }
  // Tabel lain tetap memakai mekanisme lama agar tidak memengaruhi modul lain.
  const vals=target.getRange(dest.row,1,1,h.length).getValues()[0];
  h.forEach((k,i)=>{if(Object.prototype.hasOwnProperty.call(patch,k))vals[i]=patch[k]});
  target.getRange(dest.row,1,1,h.length).setValues([vals]);invalidateShardTable_(target);
}
// v29.03: pemulihan SATU paket yang sudah terbukti rusak pada BX8.
// Tidak otomatis dijalankan ketika login/refresh. Jalankan hanya sekali dari
// editor Apps Script SETELAH backend baru di-deploy dan backup spreadsheet dibuat.
// Nilai dipilih dari koreksi Admin terakhir yang tercatat pada PBJ_AUDIT_LOG,
// bukan menebak dari pagu ataupun menyalin angka tanggal yang rusak.
function pulihkanHpsLampuBulbV2903(){return withWorkflowLock_(()=>{
  const id='P-68098206-01';
  const root=sheet_(PBJWF.SHEETS.REQUESTS);
  const hit=findRow_(root,'request_id',id);
  if(!hit)throw new Error('Paket pemulihan tidak ditemukan: '+id);
  const dest=pbjResolveRow_(root,hit.row),sh=dest.sheet,h=headers_(sh);
  const idCol=h.indexOf('request_id'),hpsCol=h.indexOf('hps_alokasi');
  if(idCol<0||hpsCol<0)throw new Error('Header ID/HPS tidak ditemukan.');
  if(String(sh.getRange(dest.row,idCol+1).getDisplayValue()||'').trim()!==id)
    throw new Error('Identitas baris berubah, pemulihan dibatalkan.');
  const cell=sh.getRange(dest.row,hpsCol+1);
  const oldValue=cell.getValue(),oldDisplay=cell.getDisplayValue(),oldFormat=cell.getNumberFormat();
  const existing=hpsAngkaPositif2893_(oldValue);
  const related=rows_(sheet_(PBJWF.SHEETS.AUDIT))
    .filter(r=>String(r.request_id||'')===id&&String(r.action||'')==='ADMIN_EDIT_REQUEST_DATA');
  const valid=[];
  related.forEach(r=>{
    let detail;try{detail=JSON.parse(String(r.detail_json||'{}'));}catch(_){return;}
    const nominal=hpsAngkaPositif2893_(detail&&detail.after&&detail.after.hps_alokasi);
    if(nominal===null)return;
    valid.push({nominal,createdAt:String(r.created_at||''),auditId:String(r.audit_id||'')});
  });
  if(valid.length<2)throw new Error('Riwayat koreksi HPS belum cukup untuk pemulihan otomatis.');
  const amounts=[...new Set(valid.map(r=>r.nominal))];
  if(amounts.length!==1)throw new Error('Nilai koreksi Admin tidak konsisten; butuh pemeriksaan manual.');
  const nominal=amounts[0];
  if(existing!==null&&oldFormat&&!/[dmy]/i.test(oldFormat)){
    if(existing!==nominal)throw new Error('HPS sekarang berbeda dari riwayat koreksi. Pemulihan otomatis dibatalkan.');
    return {ok:true,diubah:false,requestId:id,hps:existing,keterangan:'HPS sudah benar, tidak ditimpa.'};
  }
  const pagu=Number(hit.obj.pagu);
  if(!Number.isSafeInteger(pagu)||nominal>pagu)
    throw new Error('HPS hasil audit melebihi pagu atau pagu tidak valid.');
  const evidence={nilaiSebelumnya:hpsStr2893_(oldValue),tampilanSebelumnya:oldDisplay,
    formatSebelumnya:oldFormat,nominalAudit:nominal,jumlahRiwayat:valid.length,
    spreadsheetId:sh.getParent().getId(),baris:dest.row,kolom:hpsCol+1};
  // Arsip sebelum koreksi disimpan sebelum melakukan perubahan data.
  audit_({user_id:'PEMULIHAN_V2903',role:'SYSTEM'},'HPS_RECOVERY_BACKUP',id,evidence);
  cell.setNumberFormat('0');cell.setValue(nominal);
  SpreadsheetApp.flush();
  const verified=cell.getValue();
  if(typeof verified!=='number'||verified!==nominal)
    throw new Error('Verifikasi nominal sesudah pemulihan gagal.');
  updateRow_(root,hit.row,{updated_at:new Date()});
  audit_({user_id:'PEMULIHAN_V2903',role:'SYSTEM'},'HPS_RECOVERED',id,{...evidence,nominalTersimpan:nominal});
  return {ok:true,diubah:true,requestId:id,hps:nominal,sheet:sh.getName(),baris:dest.row};
});}

function adminDatabaseHealth_(user){
  requireRole_(user,['ADMIN']);
  const ids=[pbjRootDbId_()].concat(shardRegistryIds_());
  const active=pbjRotationProperties_().getProperty(PBJ_DB_ACTIVE_PROP)||pbjRootDbId_();
  return {automatic:true,active,limitRows:PBJ_DB_LIMIT.PBJ_PERMOHONAN,
    jumlahDatabase:ids.length,
    databases:ids.map(id=>{const ss=shardSpreadsheet_(id);return {id,title:ss.getName(),aktif:id===active,
      kind:id===pbjRootDbId_()?'INDUK':'TRANSAKSI',cells:pbjAllocatedCells_(ss),
      tables:PBJ_DB_TABLES.map(name=>({name,rows:Math.max(0,(ss.getSheetByName(name)?.getLastRow()||1)-1)}))};})};
}
// v28.64: Monitoring admin bersifat on-demand, tidak di-fetch pada login.
function adminDbFindRequest_(user,payload){
  requireRole_(user,['ADMIN']);
  const requestId=String(payload.requestId||'').trim();
  if(!requestId||requestId.length>120)throw new Error('Isi nomor permohonan yang valid.');
  const root=ss_(),known=shardRegistryIds_();let targetId=root.getId();
  const loc=root.getSheetByName(PBJ_DB_LOCATOR);
  if(loc&&loc.getLastRow()>1){
    const hit=loc.getRange(2,1,loc.getLastRow()-1,1).createTextFinder(requestId).matchEntireCell(true).findNext();
    if(hit){const found=String(loc.getRange(hit.getRow(),2).getValue()||'');
      if(found!==targetId&&!known.includes(found))throw new Error('Lokasi paket tercatat di luar registry. Tidak membuka file tak dikenal.');
      targetId=found;
    }
  }
  const sheet=shardSpreadsheet_(targetId).getSheetByName(PBJWF.SHEETS.REQUESTS);
  let found=sheet?pbjFindPhysical_(sheet,'request_id',requestId):null;
  // Paket lama tanpa locator atau indeks yang belum sempat tercatat.
  if(!found){
    const rootSh=root.getSheetByName(PBJWF.SHEETS.REQUESTS);
    const result=findRow_(rootSh,'request_id',requestId);
    if(result){
      const row=String(result.row||'');
      const match=/^__ORBITA_ROW__([^#]+)#(\d+)$/.exec(row);
      targetId=match?match[1]:root.getId();
      found={row:match?Number(match[2]):result.row,obj:result.obj};
    }
  }
  if(!found)return {ditemukan:false,requestId};
  return {ditemukan:true,requestId,spreadsheetId:targetId,
    spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+encodeURIComponent(targetId)+'/edit',
    baris:found.row,namaPaket:found.obj.nama_paket||found.obj.judul_permohonan||'',
    status:found.obj.status||'',diDatabaseAktif:targetId===(pbjRotationProperties_().getProperty(PBJ_DB_ACTIVE_PROP)||root.getId())};
}
// ===== v28.58 - UJI ROTASI MANDIRI TANPA DATABASE PRODUKSI =====
// Jalankan ujiRotasiDatabaseORBITA() dari editor Apps Script. Tidak dibuat
// sebagai API publik, tidak mengubah DB_ID, Script Properties, ataupun Drive
// folder/dokumen ORBITA. File tes dibuang ke Sampah secara otomatis.
function ujiRotasiDatabaseORBITA(){
  if(PBJ_DB_TEST_CONTEXT)throw new Error('Pengujian rotasi sedang berjalan.');
  const tests=[],temporaryIds=[],started=Date.now(),pengukuranMs={};
  let testContext=null,successful=false,errorText='';
  const check=(name,ok,detail)=>{
    const item={uji:name,hasil:ok?'LULUS':'GAGAL',keterangan:String(detail||'')};
    tests.push(item);if(!ok)throw new Error('GAGAL: '+name+' — '+item.keterangan);
  };
  const before={readCache:PBJ_READ_CACHE,headerCache:PBJ_HEADER_CACHE,hitCache:PBJ_HIT_CACHE,
    shardCache:PBJ_SHARD_SS_CACHE,listCache:PBJ_DB_SHARD_LIST_CACHE,
    writeChecked:PBJ_DB_WRITE_CHECKED,dbLocked:PBJ_DB_LOCKED};
  const resetTestInvocation=()=>{PBJ_READ_CACHE={};PBJ_HEADER_CACHE={};PBJ_HIT_CACHE={};
    PBJ_SHARD_SS_CACHE={};PBJ_DB_SHARD_LIST_CACHE=null;PBJ_DB_WRITE_CHECKED=false;};
  const writeRequest=id=>{resetTestInvocation();PBJ_DB_LOCKED=true;
    try{appendObj_(sheet_(PBJWF.SHEETS.REQUESTS),{request_id:id,status:'DRAFT',nama_paket:'Paket Uji '+id,created_at:new Date()});}
    finally{PBJ_DB_LOCKED=false;}};
  try{
    // Hanya membuat file contoh; TIDAK membuka database utama ORBITA.
    const root=SpreadsheetApp.create('ORBITA_UJI_ROTASI_SEMENTARA_'+Utilities.getUuid().slice(0,8));
    temporaryIds.push(root.getId());
    const propertyMap={};
    const testProperties={getProperty:k=>Object.prototype.hasOwnProperty.call(propertyMap,k)?propertyMap[k]:null,
      setProperty:(k,v)=>{propertyMap[k]=String(v);return testProperties;}};
    testContext={root:root,properties:testProperties,createdIds:temporaryIds,failCreate:false,
      limits:{PBJ_PERMOHONAN:3,PBJ_DOKUMEN:100,PBJ_REVIU:100,PBJ_CATATAN:100,PBJ_AUDIT_LOG:100}};
    PBJ_DB_TEST_CONTEXT=testContext;
    resetTestInvocation();
    PBJ_DB_TABLES.forEach((name,i)=>{
      const sh=i===0?root.getSheets()[0].setName(name):root.insertSheet(name);
      const header=PBJ_HEADERS[name];
      if(sh.getMaxColumns()<header.length)sh.insertColumnsAfter(sh.getMaxColumns(),header.length-sh.getMaxColumns());
      sh.getRange(1,1,1,header.length).setValues([header]);
    });
    SpreadsheetApp.flush();
    check('Terisolasi dari database produksi',root.getId()!==PBJWF.DB_ID&&!testProperties.getProperty('ORBITA_DB_ACTIVE_V1'),'Database sementara dan properti lokal');
    writeRequest('TEST-A');writeRequest('TEST-B');
    check('Data awal masih di database pertama',!testProperties.getProperty(PBJ_DB_ACTIVE_PROP)&&root.getSheetByName(PBJWF.SHEETS.REQUESTS).getLastRow()===3,'Dua paket lama tersimpan');
    const rotasiMulai=Date.now();writeRequest('TEST-C');pengukuranMs.rotasiPertama=Date.now()-rotasiMulai;
    writeRequest('TEST-D');
    const firstId=testProperties.getProperty(PBJ_DB_ACTIVE_PROP);
    check('Rotasi pertama otomatis',Boolean(firstId)&&firstId!==root.getId()&&temporaryIds.length===2,'Paket C dan D di database baru');
    const bacaMulai=Date.now();const daftarUji=rows_(sheet_(PBJWF.SHEETS.REQUESTS));pengukuranMs.bacaGabunganEmpatPaket=Date.now()-bacaMulai;
    check('Semua data terbaca lintas database',daftarUji.map(r=>r.request_id).join(',')==='TEST-A,TEST-B,TEST-C,TEST-D','Urutan keempat paket lengkap');
    const legacy=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id','TEST-A');
    const moved=findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id','TEST-C');
    updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),legacy.row,{status:'SELESAI'});
    updateRow_(sheet_(PBJWF.SHEETS.REQUESTS),moved.row,{status:'REVIU_POKJA'});
    check('Edit paket lama dan paket baru',findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id','TEST-A').obj.status==='SELESAI'&&
      findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id','TEST-C').obj.status==='REVIU_POKJA','Edit diarahkan ke lokasi asal');
    testContext.failCreate=true;resetTestInvocation();
    let failureCaptured=false;
    try{writeRequest('TEST-E');}catch(err){failureCaptured=String(err).indexOf('SIMULASI')>=0;}
    check('Gagal rotasi tidak memindah DB aktif',failureCaptured&&testProperties.getProperty(PBJ_DB_ACTIVE_PROP)===firstId&&
      !findRow_(sheet_(PBJWF.SHEETS.REQUESTS),'request_id','TEST-E'),'Permohonan E tidak tersimpan ganda');
    testContext.failCreate=false;const ulangMulai=Date.now();writeRequest('TEST-E');pengukuranMs.rotasiSetelahGagal=Date.now()-ulangMulai;
    const secondId=testProperties.getProperty(PBJ_DB_ACTIVE_PROP);
    check('Rotasi kedua dan pemulihan otomatis',Boolean(secondId)&&secondId!==firstId&&temporaryIds.length===3,
      'DB ketiga tersedia setelah kegagalan simulasi dihentikan');
    appendObj_(sheet_(PBJWF.SHEETS.DOCS),{doc_id:'DOC-TEST',request_id:'TEST-A',doc_type:'KAK',file_name:'uji.txt',is_current:true});
    const doc=findRow_(sheet_(PBJWF.SHEETS.DOCS),'doc_id','DOC-TEST');
    check('Dokumen paket lama masuk DB baru',Boolean(doc)&&String(doc.row).indexOf(secondId)>=0,'Relasi request_id tetap sama');
    updateRow_(sheet_(PBJWF.SHEETS.DOCS),doc.row,{is_current:false});
    check('Pembaruan dokumen lintas DB',findRow_(sheet_(PBJWF.SHEETS.DOCS),'doc_id','DOC-TEST').obj.is_current===false,
      'Status dokumen diperbarui di DB asalnya');
    resetTestInvocation();
    const all=rows_(sheet_(PBJWF.SHEETS.REQUESTS));
    check('Pembacaan ulang tanpa cache dan tanpa duplikat',all.length===5&&new Set(all.map(r=>r.request_id)).size===5,
      'Lima permohonan unik tetap terbaca');
    check('File root dan shard tercatat',shardRegistryIds_().length===2&&temporaryIds.length===3,
      'Registry lokal menyimpan dua database tambahan');
    successful=true;
  }catch(error){errorText=String(error&&error.message||error);Logger.log('Uji rotasi ORBITA gagal: '+errorText);}
  finally{
    PBJ_DB_TEST_CONTEXT=null;
    PBJ_READ_CACHE=before.readCache;PBJ_HEADER_CACHE=before.headerCache;
    PBJ_HIT_CACHE=before.hitCache;PBJ_SHARD_SS_CACHE=before.shardCache;
    PBJ_DB_SHARD_LIST_CACHE=before.listCache;PBJ_DB_WRITE_CHECKED=before.writeChecked;
    PBJ_DB_LOCKED=before.dbLocked;
  }
  // Cleanup dilakukan setelah konteks test dilepas. Tidak menghapus file lain.
  let cleaned=0;const leftovers=[];
  temporaryIds.slice().reverse().forEach(id=>{
    try{DriveApp.getFileById(id).setTrashed(true);cleaned++;}
    catch(error){leftovers.push({spreadsheetId:id,error:String(error&&error.message||error)});}
  });
  const report={status:successful&&leftovers.length===0?'LULUS':'PERLU_DIPERIKSA',
    dijalankanPada:new Date().toISOString(),durasiDetik:Math.round((Date.now()-started)/1000),
    pengujianLulus:tests.filter(t=>t.hasil==='LULUS').length,pengujian:tests,
    pengukuranMs:pengukuranMs,catatanKecepatan:'Pengukuran memakai data uji kecil; bukan benchmark data produksi.',
    databaseProduksiDiubah:false,spreadsheetSementaraDibuat:temporaryIds.length,
    spreadsheetSementaraDibuang:cleaned,sisaSpreadsheetSementara:leftovers};
  if(errorText)report.kesalahan=errorText;
  Logger.log('HASIL UJI ROTASI ORBITA\n'+JSON.stringify(report,null,2));
  return report;
}

// Pemeriksaan baca-saja: tidak membuat shard, tidak mengubah DB aktif.
function cekStatusDatabaseORBITA(){
  const ids=[PBJWF.DB_ID].concat(shardRegistryIds_());
  const active=pbjRotationProperties_().getProperty(PBJ_DB_ACTIVE_PROP)||PBJWF.DB_ID;
  const result={status:'TERBACA',databaseAktif:active,jumlahDatabase:ids.length,
    database:ids.map(id=>{
      const ss=shardSpreadsheet_(id);
      return {id:id,tipe:id===PBJWF.DB_ID?'INDUK':'TRANSAKSI',selDialokasikan:pbjAllocatedCells_(ss),
        hampirBatasOperasional:pbjSourceNearLimit_(ss),
        baris:Object.fromEntries(PBJ_DB_TABLES.map(name=>[name,Math.max(0,(ss.getSheetByName(name)?.getLastRow()||1)-1)]))};
    })};
  Logger.log('STATUS DATABASE ORBITA PRODUKSI\n'+JSON.stringify(result,null,2));
  return result;
}

function id_(prefix){return prefix+'-'+Utilities.getUuid().split('-')[0].toUpperCase()+'-'+Utilities.formatDate(new Date(),'Asia/Jakarta','yyMMddHHmmss');}
function migrateLegacyRequestIds_(){
  const reqSh=sheet_(PBJWF.SHEETS.REQUESTS);
  const reqs=rows_(reqSh).filter(r=>r.request_id && !/^P-\d+-\d{2}$/.test(String(r.request_id)));
  reqs.forEach(req=>{
    const oldId=String(req.request_id);
    const newId=requestIdForRup_(req.kode_rup);
    const hit=findRow_(reqSh,'request_id',oldId);
    if(!hit)return;
    updateRow_(reqSh,hit.row,{request_id:newId,updated_at:new Date()});
    [PBJWF.SHEETS.DOCS,PBJWF.SHEETS.REVIEWS,PBJWF.SHEETS.NOTES,PBJWF.SHEETS.AUDIT].forEach(name=>replaceRequestIdInSheet_(name,oldId,newId));
    if(req.folder_id){
      try{if(true)DriveApp.getFolderById(req.folder_id).setName(sanitizeFileName_(newId+' - '+String(req.nama_paket||req.kode_rup).slice(0,90)));}catch(_){ }
    }
  });
}
function replaceRequestIdInSheet_(sheetName,oldId,newId){
  const sh=sheet_(sheetName), h=headers_(sh), idx=h.indexOf('request_id'), lr=sh.getLastRow();
  if(idx<0||lr<2)return;
  sh.getRange(2,idx+1,lr-1,1).createTextFinder(String(oldId)).matchEntireCell(true).findAll().forEach(cell=>cell.setValue(newId));
}
function requestIdForRup_(kodeRup){
  const code=String(kodeRup||'').replace(/\D/g,'');
  const base='P-'+code;
  const existing=rows_(sheet_(PBJWF.SHEETS.REQUESTS)).filter(r=>String(r.request_id||'').indexOf(base+'-')===0);
  const next=existing.reduce((m,r)=>{const x=Number(String(r.request_id||'').split('-').pop())||0;return Math.max(m,x);},0)+1;
  return base+'-'+String(next).padStart(2,'0');
}
function randomToken_(){return Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');}
function hashPassword_(password,salt){return hash_(String(salt)+'|'+String(password));}
function hash_(s){return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(s),Utilities.Charset.UTF_8));}
function norm_(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'');}
function truthy_(v){return v===true||String(v).toLowerCase()==='true'||String(v)==='1';}
function money_(v){if(typeof v==='number')return v;let s=String(v||'').replace(/[^0-9,.-]/g,'');if(!s)return 0;if(s.indexOf(',')>=0&&s.indexOf('.')>=0)s=s.replace(/\./g,'').replace(',','.');else if((s.match(/\./g)||[]).length>1)s=s.replace(/\./g,'');else if(s.indexOf(',')>=0)s=s.replace(',','.');const n=Number(s);return isFinite(n)?n:0;}
function json_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}

function upgradePemilihanV2816(){return withWorkflowLock_(()=>{ensureRequestSchema_();setSetting_('workflow_version','28.16');SpreadsheetApp.flush();return {ok:true,message:'Alur Kaji Ulang aktif untuk pengajuan baru. Paket lama tetap mengikuti alur sebelumnya.'};});}


// Auto Rotation email: root di DATA ORBITA, izin antar akun divalidasi sebelum shard baru aktif.
const ORBITA_EMAIL_ROTATION={
  rootId:PBJWF.MAIL_DB_ID,registry:'PBJ_EMAIL_SHARDS',control:'PBJ_EMAIL_CONTROL',
  keys:'PBJ_EMAIL_KEYS',limitRows:4000,limitCells:14000000,
  tag:''
};
function emailRootProduksi_(){
  pastikanDatabaseProduksiORBITA_();
  const root=mailSs_(),q=root.getSheetByName(PBJWF.SHEETS.MAIL_QUEUE);
  if(root.getId()!==PBJWF.MAIL_DB_ID||!q)throw new Error('Database email produksi belum siap.');
  const h=q.getRange(1,1,1,PBJ_HEADERS.PBJ_EMAIL_QUEUE.length).getDisplayValues()[0];
  if(h.join('|')!==PBJ_HEADERS.PBJ_EMAIL_QUEUE.join('|'))throw new Error('Header antrean email produksi tidak cocok.');
  return root;
}
var PBJ_EMAIL_BOOTSTRAP_CACHE=null,PBJ_EMAIL_REGISTRY_CACHE=null,PBJ_EMAIL_ACTIVE_CACHE=null;
function emailEnsureProduksiStore_(){
  if(PBJ_EMAIL_BOOTSTRAP_CACHE)return PBJ_EMAIL_BOOTSTRAP_CACHE;
  const ss=emailRootProduksi_();
  let q=ss.getSheetByName(PBJWF.SHEETS.MAIL_QUEUE);
  if(!q)q=ensureSheet_(ss,PBJWF.SHEETS.MAIL_QUEUE,PBJ_HEADERS.PBJ_EMAIL_QUEUE);
  const registry=ss.getSheetByName(ORBITA_EMAIL_ROTATION.registry)
    ||ensureSheet_(ss,ORBITA_EMAIL_ROTATION.registry,['spreadsheet_id','created_at','state']);
  const control=ss.getSheetByName(ORBITA_EMAIL_ROTATION.control)
    ||ensureSheet_(ss,ORBITA_EMAIL_ROTATION.control,['key','value','updated_at']);
  const keys=ss.getSheetByName(ORBITA_EMAIL_ROTATION.keys)
    ||ensureSheet_(ss,ORBITA_EMAIL_ROTATION.keys,['event_key','status','spreadsheet_id','created_at']);
  if(control.getLastRow()<2)control.getRange(2,1,1,3).setValues([['active_id',ORBITA_EMAIL_ROTATION.rootId,new Date()]]);
  if(String(control.getRange(2,1).getValue())!=='active_id')throw new Error('Kontrol email produksi tidak valid.');
  PBJ_EMAIL_BOOTSTRAP_CACHE=q;return q;
}
function emailRegistryProduksi_(){
  if(PBJ_EMAIL_REGISTRY_CACHE)return PBJ_EMAIL_REGISTRY_CACHE.slice();
  const root=emailRootProduksi_(),sh=root.getSheetByName(ORBITA_EMAIL_ROTATION.registry);
  if(!sh)return [];
  const end=sh.getLastRow();
  PBJ_EMAIL_REGISTRY_CACHE=end<2?[]:sh.getRange(2,1,end-1,3).getValues().filter(r=>r[0]&&String(r[2])==='READY').map(r=>String(r[0]));
  return PBJ_EMAIL_REGISTRY_CACHE.slice();
}
function emailActiveIdProduksi_(){
  if(PBJ_EMAIL_ACTIVE_CACHE)return PBJ_EMAIL_ACTIVE_CACHE;
  const control=emailRootProduksi_().getSheetByName(ORBITA_EMAIL_ROTATION.control);
  if(!control||control.getLastRow()<2)return ORBITA_EMAIL_ROTATION.rootId;
  const id=String(control.getRange(2,2).getValue()||ORBITA_EMAIL_ROTATION.rootId);
  if(id!==ORBITA_EMAIL_ROTATION.rootId&&!emailRegistryProduksi_().includes(id))
    throw new Error('Pointer email belum memiliki shard READY. Penyimpanan dihentikan.');
  PBJ_EMAIL_ACTIVE_CACHE=id;return id;
}
function emailOpenProduksi_(id){
  if(id!==ORBITA_EMAIL_ROTATION.rootId&&!emailRegistryProduksi_().includes(id))
    throw new Error('Spreadsheet email di luar registry produksi ditolak.');
  return id===ORBITA_EMAIL_ROTATION.rootId?emailRootProduksi_():SpreadsheetApp.openById(id);
}
function emailActiveQueueProduksi_(createIfMissing){
  if(createIfMissing)emailEnsureProduksiStore_();
  const ss=emailOpenProduksi_(emailActiveIdProduksi_());
  const sh=ss.getSheetByName(PBJWF.SHEETS.MAIL_QUEUE);
  if(!sh)throw new Error('Antrean email pada database aktif tidak ditemukan.');
  return sh;
}
function emailLimitProduksi_(){return ORBITA_EMAIL_ROTATION.limitRows;}
function emailNearLimitProduksi_(ss){
  const sh=ss.getSheetByName(PBJWF.SHEETS.MAIL_QUEUE);
  return !!sh&&(sh.getLastRow()>=emailLimitProduksi_()||
    ss.getSheets().reduce((sum,x)=>sum+x.getMaxRows()*x.getMaxColumns(),0)>=ORBITA_EMAIL_ROTATION.limitCells);
}
// ===== v28.62: AKSES OTOMATIS ANTAR-GMAIL (BACKEND A / PENGIRIM B) =====
// Spreadsheet email induk harus dibagikan sebagai Editor kepada akun backend A SATU KALI.
// Owner induk adalah akun pengirim B, ditentukan otomatis via DriveApp.
// Backend A membuat shard, lalu memberikan Editor ke owner B SEBELUM shard READY.
function alamatPemilikEmailProduksi_(){
  const root=emailRootProduksi_();
  const file=DriveApp.getFileById(root.getId());
  const owner=file.getOwner();
  const email=owner&&String(owner.getEmail()||'').trim().toLowerCase();
  if(!email||email.indexOf('@')<1)throw new Error('Email pemilik DATA ORBITA tidak dapat diketahui. Periksa apakah file ada di My Drive (bukan Shared Drive) dan izin Drive.');
  return email;
}
function beriAksesShardKePengirimProduksi_(spreadsheetId,alamatPengirim){
  if(spreadsheetId===ORBITA_EMAIL_ROTATION.rootId)return {id:spreadsheetId,status:'ROOT'};
  // Jangan pernah membagi file lain dari ID yang dimasukkan sembarangan.
  const ss=SpreadsheetApp.openById(spreadsheetId);
  if(!/^ORBITA_PRODUKSI_EMAIL_/.test(ss.getName())||!ss.getSheetByName(PBJWF.SHEETS.MAIL_QUEUE))
    throw new Error('Bukan shard email UJI yang sah; tidak membagikan akses: '+spreadsheetId);
  const email=alamatPengirim||alamatPemilikEmailProduksi_();
  const file=DriveApp.getFileById(spreadsheetId),owner=file.getOwner();
  if(owner&&String(owner.getEmail()||'').trim().toLowerCase()===email)
    return {id:spreadsheetId,status:'SUDAH_PEMILIK',akunPengirim:email};
  const editors=file.getEditors().map(u=>String(u.getEmail()||'').trim().toLowerCase());
  if(!editors.includes(email))file.addEditor(email);
  const check=file.getEditors().some(u=>String(u.getEmail()||'').trim().toLowerCase()===email);
  if(!check)throw new Error('Google Drive belum mengonfirmasi izin Editor untuk akun pengirim pada shard '+spreadsheetId);
  return {id:spreadsheetId,status:'AKSES_EDITOR_SIAP',akunPengirim:email};
}
// Jalankan SEKALI dari Apps Script backend Pemilihan pada akun A setelah update.
// Mengamankan shard-shard yang terlanjur dibuat sebelum v28.62; tidak mengubah isi email.
function pulihkanAksesShardEmailProduksiORBITA(){
  emailEnsureProduksiStore_();
  const owner=alamatPemilikEmailProduksi_(),ids=emailRegistryProduksi_();
  const berhasil=[],gagal=[];
  for(const id of ids){
    try{berhasil.push(beriAksesShardKePengirimProduksi_(id,owner));}
    catch(e){gagal.push({spreadsheetId:id,kesalahan:String(e&&e.message||e)});}
  }
  const result={status:gagal.length?'PERLU_DIPERIKSA':'LULUS',mode:'PRODUKSI_DUA_GMAIL',
    akunPengirim:owner,jumlahShard:ids.length,aksesSiap:berhasil.length,aksesGagal:gagal.length,
    berhasil,gagal,pengirimanNyata:false};
  Logger.log('PERBAIKAN IZIN SHARD EMAIL UJI\\n'+JSON.stringify(result,null,2));
  return result;
}
function cekAksesDuaAkunEmailProduksiORBITA(){
  const root=emailRootProduksi_(),owner=alamatPemilikEmailProduksi_();
  const out={status:'ROOT_EMAIL_TERBUKA',akunPengirim:owner,rootEmail:root.getId(),
    databasePemilihan:PBJWF.DB_ID,pengirimanNyata:false,
    petunjuk:'Jalankan pulihkanAksesShardEmailProduksiORBITA() pada akun BACKEND A sebelum tes cekPengirimEmailProduksiORBITA() dari akun pengirim B.'};
  Logger.log(JSON.stringify(out,null,2));return out;
}

function emailRotateProduksi_(){
  emailEnsureProduksiStore_();
  const previous=emailActiveIdProduksi_(),source=emailOpenProduksi_(previous);
  if(!emailNearLimitProduksi_(source))return previous;
  // Tahap pertama: buat spreadsheet, uji struktur, daftarkan sebagai READY.
  // Tahap kedua: update SATU SEL pointer. Kegagalan sebelum tahap kedua
  // meninggalkan database aktif sebelumnya tanpa perubahan.
  let created;
  try{
    created=SpreadsheetApp.create('ORBITA_PRODUKSI_EMAIL_'+Utilities.formatDate(new Date(),'Asia/Jakarta','yyyyMMdd_HHmmss')+'_'+Utilities.getUuid().slice(0,6));
    let q=created.getSheetByName(PBJWF.SHEETS.MAIL_QUEUE);
    if(!q)q=created.insertSheet(PBJWF.SHEETS.MAIL_QUEUE);
    q.getRange(1,1,1,PBJ_HEADERS.PBJ_EMAIL_QUEUE.length).setValues([PBJ_HEADERS.PBJ_EMAIL_QUEUE]);q.setFrozenRows(1);
    if(created.getSheetByName('Sheet1')&&created.getSheets().length>1)created.deleteSheet(created.getSheetByName('Sheet1'));
    const confirm=q.getRange(1,1,1,PBJ_HEADERS.PBJ_EMAIL_QUEUE.length).getDisplayValues()[0];
    if(confirm.join('|')!==PBJ_HEADERS.PBJ_EMAIL_QUEUE.join('|'))throw new Error('Header shard email tidak lengkap.');
    // IZIN WAJIB: shard harus dapat dibaca/diubah Gmail pemilik email (akun B).
    // Jangan daftarkan READY atau pindahkan pointer bila pembagian akses gagal.
    beriAksesShardKePengirimProduksi_(created.getId());
    // Shard email tersimpan pada My Drive pembuatnya; akses Gmail pengirim sudah diverifikasi,
    // kalau gagal, data tetap aman dan shard masih dapat dibaca dengan ID.
    emailRootProduksi_().getSheetByName(ORBITA_EMAIL_ROTATION.registry)
      .appendRow([created.getId(),new Date(),'READY']);
    SpreadsheetApp.flush();
    // Perbarui cache manifest SEBELUM pointer baru dipakai oleh panggilan berikutnya.
    PBJ_EMAIL_REGISTRY_CACHE=null;
    emailRootProduksi_().getSheetByName(ORBITA_EMAIL_ROTATION.control)
      .getRange(2,1,1,3).setValues([['active_id',created.getId(),new Date()]]);
    PBJ_EMAIL_ACTIVE_CACHE=created.getId();return created.getId();
  }catch(error){
    throw new Error('Rotasi email dibatalkan (pointer lama tetap berlaku): '+String(error.message||error));
  }
}
function emailPhysicalKeyProduksi_(sheet,key){
  const lr=sheet.getLastRow();if(lr<2)return null;
  const cell=sheet.getRange(2,3,lr-1,1).createTextFinder(String(key)).matchEntireCell(true).findNext();
  return cell?cell.getRow():null;
}
function emailFindExistingProduksi_(key){
  const root=emailRootProduksi_();
  const ledger=root.getSheetByName(ORBITA_EMAIL_ROTATION.keys);
  const n=ledger&&ledger.getLastRow();
  if(n>1){const hit=ledger.getRange(2,1,n-1,1).createTextFinder(String(key)).matchEntireCell(true).findNext();
    if(hit){const vals=ledger.getRange(hit.getRow(),1,1,4).getValues()[0];
      if(['QUEUED','SENDING','SENT','FAILED'].includes(String(vals[1])))return {exists:true,id:String(vals[2]||'')};
      // RESERVED: fungsi sebelumnya mungkin terputus sebelum/tepat sesudah append.
      // Hanya dalam kasus ini telusuri seluruh shard untuk pemulihan.
      for(const id of [ORBITA_EMAIL_ROTATION.rootId,...emailRegistryProduksi_()]){
        const sh=emailOpenProduksi_(id).getSheetByName(PBJWF.SHEETS.MAIL_QUEUE);
        if(sh&&emailPhysicalKeyProduksi_(sh,key)){
          ledger.getRange(hit.getRow(),2,1,2).setValues([['QUEUED',id]]);
          return {exists:true,id};
        }
      }
      return {exists:false,reservedRow:hit.getRow()};
    }
  }
  // Kompatibilitas antrean sebelum indeks v28.61: selalu periksa akar lama.
  const old=root.getSheetByName(PBJWF.SHEETS.MAIL_QUEUE);
  if(old&&emailPhysicalKeyProduksi_(old,key))return {exists:true,id:root.getId()};
  return {exists:false};
}
function emailEnqueueProduksi_(key,recipient,subject,body){
  const root=emailRootProduksi_();emailEnsureProduksiStore_();
  const known=emailFindExistingProduksi_(key);if(known.exists)return false;
  // Rotasi dijalankan hanya ketika hendak menulis, tidak pada login/halaman.
  emailRotateProduksi_();
  const sh=emailActiveQueueProduksi_(false),ledger=root.getSheetByName(ORBITA_EMAIL_ROTATION.keys);
  if(!known.reservedRow)ledger.appendRow([key,'RESERVED',sh.getParent().getId(),new Date()]);
  const row=known.reservedRow||ledger.getLastRow();
  sh.appendRow([id_('EML'),new Date(),key,recipient,subject,body,'PENDING',0,'','']);
  // Jika komit indeks gagal, retry mencari pesan dari semua shard berdasar RESERVED,
  // bukan membuat email ganda.
  ledger.getRange(row,2,1,2).setValues([['QUEUED',sh.getParent().getId()]]);
  return true;
}
function cekStatusRotasiEmailProduksiORBITA(){
  emailEnsureProduksiStore_();
  const ids=[ORBITA_EMAIL_ROTATION.rootId,...emailRegistryProduksi_()],active=emailActiveIdProduksi_();
  const result={mode:'PRODUKSI_EMAIL_TERPISAH',pengirimanEmailAktif:false,root:ORBITA_EMAIL_ROTATION.rootId,
    databaseAktif:active,jumlahDatabase:ids.length,antrean:ids.map(id=>{
      const sh=emailOpenProduksi_(id).getSheetByName(PBJWF.SHEETS.MAIL_QUEUE);
      return {spreadsheetId:id,baris:sh?Math.max(0,sh.getLastRow()-1):0,aktif:id===active};
    })};
  Logger.log('STATUS AUTO ROTASI EMAIL PRODUKSI\n'+JSON.stringify(result,null,2));return result;
}


// Pemeriksaan sebelum deployment. Tidak membuat akun, sheet, email, atau file.
function cekKonfigurasiProduksiORBITA(){
  pastikanDatabaseProduksiORBITA_();
  const r=SpreadsheetApp.openById(PBJWF.DB_ID),m=SpreadsheetApp.openById(PBJWF.MAIL_DB_ID);
  const must=[PBJWF.SHEETS.USERS,PBJWF.SHEETS.REQUESTS,PBJWF.SHEETS.POKJA];
  const missing=must.filter(x=>!r.getSheetByName(x));
  if(!m.getSheetByName(PBJWF.SHEETS.MAIL_QUEUE))missing.push('DATA ORBITA/PBJ_EMAIL_QUEUE');
  const out={status:missing.length?'BELUM_SIAP':'SIAP',pemilihan:r.getName(),email:m.getName(),
    rootDrive:DriveApp.getFolderById(PBJWF.ROOT_DRIVE_ID).getName(),missing};
  Logger.log(JSON.stringify(out));return out;
}


// ===== v29.09: DASH-SIPPBJ / ORBITA monitoring read-only =====
// Endpoint dibaca oleh DASH-SIPPBJ publik; jangan memasukkan HPS, email,
// dokumen, nama PPK, catatan, token, atau informasi rahasia dalam respons.
// Status ini BUKAN transaksi INAPROC dan BUKAN realisasi keuangan.
function orbitaMonitoringScriptV2909_(){
  // v29.13: sumber publik berasal dari MONITORING_ORBITA, bukan membaca DB
  // transaksi pada setiap permintaan DASH. Sheet perantara tetap privat.
  let response;
  try{
    response={ok:true,data:pbjRealisasiPublicSheetV2913_()};
  }catch(error){
    // Jika sinkronisasi sheet berhenti/gagal, fail closed: jangan kembali diam-diam
    // membaca database dan jangan menampilkan progres ORBITA yang sudah basi.
    console.error('ORBITA monitoring sheet tidak tersedia:',error);
    response={ok:false,error:'ORBITA_SHEET_TIDAK_TERSEDIA'};
  }
  // Nama callback tetap agar DASH-SIPPBJ lama kompatibel.
  const code='window.__orbitaDashMonitoringV1('+JSON.stringify(response)+');';
  return ContentService.createTextOutput(code).setMimeType(ContentService.MimeType.JAVASCRIPT);
}
function orbitaMonitoringPublicV2909_(){
  const cache=scriptCache_(),key='orbita_monitor_public_2909_v1';
  try{
    const saved=cache&&cache.get(key);
    if(saved){const data=JSON.parse(saved);if(data&&Array.isArray(data.items))return data;}
  }catch(_){/* cache tidak memblokir monitoring */}
  const allowed={
    DIAJUKAN:'Menunggu Disposisi UKPBJ',
    MENUNGGU_DISPOSISI:'Menunggu Disposisi UKPBJ',
    DITUGASKAN_POKJA:'Ditugaskan ke Pokja',
    REVIU_POKJA:'Kaji Ulang Pokja',
    REVIU_ULANG:'Kaji Ulang Pokja',
    PERLU_PERBAIKAN_PPK:'Menunggu Perbaikan PPK',
    PERLU_DETAIL_PPK:'Menunggu Detail PPK',
    SIAP_PROSES_INAPROC:'Menunggu Proses INAPROC',
    PROSES_INAPROC:'Proses INAPROC (ORBITA)'
  };
  const selected=Object.create(null);
  rows_(sheet_(PBJWF.SHEETS.REQUESTS)).forEach(r=>{
    const id=String(r.request_id||'').trim();
    const status=String(r.status||'').trim().toUpperCase();
    const year=String(r.year||'').trim();
    const rup=String(r.kode_rup||'').trim().replace(/\.0+$/,'');
    const opd=String(r.opd||'').replace(/\s+/g,' ').trim().slice(0,160);
    const method=String(r.metode_pengadaan||r.metode_epurchasing||'').toLowerCase().replace(/[\s-]/g,'');
    if(!allowed[status]||!/^P-[A-Za-z0-9-]{4,70}$/.test(id)||!/^\d{4}$/.test(year)||!/^\d{5,15}$/.test(rup)||!opd||method!=='epurchasing')return;
    const key=[year,rup,opd.toUpperCase()].join('|');
    const at=Date.parse(r.updated_at||r.created_at||0)||0;
    const created=Date.parse(r.created_at||0)||0;
    const prev=selected[key];
    if(!prev||at>prev._at||(at===prev._at&&created>prev._created)){
      selected[key]={year,kode_rup:rup,opd,request_id:id,status,label:allowed[status],updated_at:at?new Date(at).toISOString():'',_at:at,_created:created};
    }
  });
  const items=Object.values(selected).map(({_at,_created,...row})=>row).sort((a,b)=>
    String(a.year).localeCompare(String(b.year))||String(a.kode_rup).localeCompare(String(b.kode_rup)));
  // Pembacaan tanpa penulisan database; CacheService saja jika ukurannya aman.
  const result={schema:'ORBITA_MONITOR_V1',generated_at:new Date().toISOString(),items};
  try{const packed=JSON.stringify(result);if(cache&&packed.length<90000)cache.put(key,packed,120);}catch(_){ }
  return result;
}
