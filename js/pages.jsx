// =============================================
// PAGE COMPONENTS
// =============================================

const { useState: S, useEffect: E, useMemo: M } = React;

// ==================== DASHBOARD ====================
function PageDashboard({ role, pengajuan, laporan, onNavigate }) {
  const totalPengajuan = pengajuan.length;
  const disetujui = pengajuan.filter(p => p.status === 'Disetujui').length;
  const menunggu = pengajuan.filter(p => ['Divalidasi','Diproses'].includes(p.status)).length;
  const draft = pengajuan.filter(p => p.status === 'Draft').length;

  const recent = [...pengajuan].sort((a,b) => b.id.localeCompare(a.id)).slice(0, 5);
  const statusDist = ['Draft','Divalidasi','Diproses','Disetujui','Ditolak'].map(s => ({
    status: s, count: pengajuan.filter(p => p.status === s).length
  }));

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: 0 }}>Selamat Datang 👋</h2>
        <p style={{ color: '#64748B', fontSize: 13, margin: '4px 0 0' }}>
          Dashboard SPK Perjalanan Dinas — DPMPTSP Kabupaten Banyuasin
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Pengajuan" value={totalPengajuan} icon="📋" color="#1D4ED8" trend={12} />
        <StatCard label="Disetujui" value={disetujui} icon="✅" color="#059669" trend={8} />
        <StatCard label="Menunggu Proses" value={menunggu} icon="⏳" color="#F59E0B" sub="Validasi & Persetujuan" />
        <StatCard label="Laporan Selesai" value={laporan.length} icon="📄" color="#8B5CF6" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        <Card title="Pengajuan Terbaru" action={<Btn size="sm" variant="secondary" onClick={() => onNavigate('pengajuan')}>Lihat Semua</Btn>}>
          <div style={{ padding: '0 0 8px' }}>
            <Table
              columns={[
                { key: 'id', label: 'No. Pengajuan' },
                { key: 'namaPegawai', label: 'Pegawai' },
                { key: 'tujuan', label: 'Tujuan' },
                { key: 'tanggalBerangkat', label: 'Tgl Berangkat' },
                { key: 'status', label: 'Status', render: v => <Badge status={v} small /> }
              ]}
              data={recent}
              onRowClick={() => {}}
            />
          </div>
        </Card>
        <Card title="Distribusi Status">
          <div style={{ padding: '16px 24px' }}>
            {statusDist.map(s => (
              <div key={s.status} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: '#64748B' }}>{s.status}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#0F172A' }}>{s.count}</span>
                </div>
                <div style={{ height: 6, background: '#F1F5F9', borderRadius: 3 }}>
                  <div style={{
                    height: '100%', borderRadius: 3,
                    width: totalPengajuan ? `${(s.count / totalPengajuan) * 100}%` : '0%',
                    background: window.STATUS_COLORS[s.status] || '#94A3B8',
                    transition: 'width .5s'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {(role === 'Sekretaris Dinas') && menunggu > 0 && (
        <Alert type="warning">
          Terdapat <b>{pengajuan.filter(p=>p.status==='Draft').length} pengajuan</b> menunggu validasi dokumen Anda.
          <Btn size="sm" variant="warning" style={{ marginLeft: 12 }} onClick={() => onNavigate('validasi')}>Validasi Sekarang</Btn>
        </Alert>
      )}
      {(role === 'Kepala Dinas') && pengajuan.filter(p=>p.status==='Diproses').length > 0 && (
        <Alert type="info">
          Terdapat <b>{pengajuan.filter(p=>p.status==='Diproses').length} pengajuan</b> telah diranking SAW dan menunggu persetujuan Anda.
          <Btn size="sm" variant="secondary" style={{ marginLeft: 12 }} onClick={() => onNavigate('approval')}>Lihat Ranking</Btn>
        </Alert>
      )}
    </div>
  );
}

// ==================== PENGAJUAN ====================
function PagePengajuan({ role, pengajuan, setPengajuan }) {
  const [showForm, setShowForm] = S(false);
  const [editTarget, setEditTarget] = S(null); // pengajuan yang sedang diedit
  const [detail, setDetail] = S(null);
  const [filter, setFilter] = S('Semua');

  const myPengajuan = role === 'Pegawai'
    ? pengajuan.filter(p => p.pegawaiList?.some(pl => pl.id === 2) || p.pegawaiId === 2)
    : pengajuan;

  const filtered = filter === 'Semua' ? myPengajuan : myPengajuan.filter(p => p.status === filter);

  function handleSubmitPengajuan(data, isEdit = false) {
    if (!data.pegawaiList || data.pegawaiList.length === 0) {
      alert('Pilih minimal satu pegawai.'); return;
    }
    const c4 = window.getC4Scale(parseInt(data.jarak));
    const c5 = window.getC5Scale(parseInt(data.lama));

    // Duplicate check — per pegawai per tanggal (beda tujuan pun tetap konflik)
    const konflik = [];
    data.pegawaiList.forEach(peg => {
      const dup = pengajuan.find(p =>
        p.id !== (isEdit ? editTarget?.id : null) &&
        p.pegawaiList?.some(pl => pl.id === peg.id) &&
        p.tanggalBerangkat === data.tanggalBerangkat &&
        p.status !== 'Ditolak'
      );
      if (dup) konflik.push(`${peg.nama} (konflik dengan ${dup.id} — ${dup.tujuan})`);
    });
    if (konflik.length > 0) {
      alert('⚠️ Duplikasi terdeteksi!\n\n' + konflik.join('\n') + '\n\nPegawai tersebut sudah memiliki perjalanan dinas pada tanggal yang sama.');
      return;
    }

    const maxC2 = Math.max(...data.pegawaiList.map(p => p.c2));
    const jumlahPeserta = data.pegawaiList.length;
    const namaTampil = jumlahPeserta === 1
      ? data.pegawaiList[0].nama
      : `${data.pegawaiList[0].nama} & ${jumlahPeserta - 1} lainnya`;

    const payload = {
      pegawaiId: data.pegawaiList[0].id,
      namaPegawai: namaTampil,
      jabatan: data.pegawaiList[0].jabatan,
      pegawaiList: data.pegawaiList,
      tujuan: data.tujuan, kegiatan: data.kegiatan,
      tanggalBerangkat: data.tanggalBerangkat, tanggalKembali: data.tanggalKembali,
      jarak: parseInt(data.jarak), lama: parseInt(data.lama),
      jumlahPeserta, urgensi: parseInt(data.urgensi),
      c1: parseInt(data.urgensi), c2: maxC2, c3: Math.min(5, jumlahPeserta),
      c4, c5, dokumen: data.dokumen ? [data.dokumen] : [],
    };

    if (isEdit && editTarget) {
      setPengajuan(pengajuan.map(p => p.id === editTarget.id ? { ...p, ...payload } : p));
      setEditTarget(null);
    } else {
      const newId = `PD-2025-00${pengajuan.length + 1}`;
      setPengajuan([...pengajuan, { id: newId, status: 'Draft', tanggalAjuan: new Date().toISOString().slice(0,10), catatan: '', ...payload }]);
    }
    setShowForm(false);
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Pengajuan Perjalanan Dinas</h2>
          <p style={{ color: '#64748B', fontSize: 13, margin: '4px 0 0' }}>{filtered.length} pengajuan ditemukan</p>
        </div>
        {(role === 'Pegawai' || role === 'Admin') && (
          <Btn icon="➕" onClick={() => setShowForm(true)}>Ajukan Baru</Btn>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['Semua','Draft','Divalidasi','Diproses','Disetujui','Ditolak'].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer',
            background: filter === s ? '#1D4ED8' : '#F1F5F9',
            color: filter === s ? '#fff' : '#64748B', transition: 'all .15s'
          }}>{s}</button>
        ))}
      </div>

      <Card>
        <Table
          columns={[
            { key: 'id', label: 'No. Pengajuan' },
            { key: 'namaPegawai', label: 'Nama Pegawai' },
            { key: 'kegiatan', label: 'Kegiatan', render: v => <span style={{ maxWidth: 220, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span> },
            { key: 'tujuan', label: 'Kota Tujuan' },
            { key: 'tanggalBerangkat', label: 'Tgl Berangkat' },
            { key: 'lama', label: 'Lama', center: true, render: v => `${v} hari` },
            { key: 'status', label: 'Status', render: v => <Badge status={v} small /> },
            { key: 'id', label: 'Aksi', center: true, render: (v, row) => (
              <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                <Btn size="sm" variant="secondary" onClick={e => { e.stopPropagation(); setDetail(row); }}>Detail</Btn>
                {row.status === 'Draft' && (role === 'Pegawai' || role === 'Admin') && (
                  <Btn size="sm" variant="warning" icon="✏️" onClick={e => { e.stopPropagation(); setEditTarget(row); setShowForm(true); }}>Edit</Btn>
                )}
              </div>
            )}
          ]}
          data={filtered}
        />
      </Card>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditTarget(null); }}
        title={editTarget ? `Edit Pengajuan — ${editTarget.id}` : 'Form Pengajuan Perjalanan Dinas'} width={680}>
        <FormPengajuan
          onSubmit={(data) => handleSubmitPengajuan(data, !!editTarget)}
          onCancel={() => { setShowForm(false); setEditTarget(null); }}
          role={role}
          initialData={editTarget}
        />
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Detail Pengajuan — ${detail?.id}`} width={600}>
        {detail && <DetailPengajuan data={detail} role={role} />}
      </Modal>
    </div>
  );
}

function FormPengajuan({ onSubmit, onCancel, role, initialData }) {
  const [form, setForm] = S({
    pegawaiList: initialData?.pegawaiList || [],
    tujuan: initialData?.tujuan || '',
    kegiatan: initialData?.kegiatan || '',
    tanggalBerangkat: initialData?.tanggalBerangkat || '',
    tanggalKembali: initialData?.tanggalKembali || '',
    jarak: initialData?.jarak?.toString() || '',
    lama: initialData?.lama?.toString() || '',
    urgensi: initialData?.urgensi?.toString() || '3',
    dokumen: initialData?.dokumen?.[0] || ''
  });
  const [search, setSearch] = S('');
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  function handleTanggal(key, value) {
    setForm(f => {
      const updated = { ...f, [key]: value };
      const tgl1 = key === 'tanggalBerangkat' ? value : f.tanggalBerangkat;
      const tgl2 = key === 'tanggalKembali' ? value : f.tanggalKembali;
      if (tgl1 && tgl2 && tgl2 >= tgl1) {
        updated.lama = (Math.round((new Date(tgl2) - new Date(tgl1)) / 86400000) + 1).toString();
      }
      return updated;
    });
  }

  function togglePegawai(peg) {
    setForm(f => {
      const exists = f.pegawaiList.some(p => p.id === peg.id);
      return { ...f, pegawaiList: exists ? f.pegawaiList.filter(p => p.id !== peg.id) : [...f.pegawaiList, peg] };
    });
  }

  const filteredPegawai = window.AppPegawai.filter(p =>
    p.nama.toLowerCase().includes(search.toLowerCase()) ||
    p.jabatan.toLowerCase().includes(search.toLowerCase()) ||
    p.bidang.toLowerCase().includes(search.toLowerCase())
  );

  const maxC2selected = form.pegawaiList.length > 0 ? Math.max(...form.pegawaiList.map(p => p.c2)) : '-';

  return (
    <div>
      <Steps steps={['Data Pengajuan','Upload Dokumen','Konfirmasi']} current={0} />

      <FormField label="Peserta Perjalanan Dinas" required hint="Pilih semua pegawai yang ikut dalam perjalanan ini">
        <div style={{ border: '1.5px solid #E2E8F0', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="🔍 Cari nama, jabatan, bidang..."
              style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 13, outline: 'none', color: '#0F172A', fontFamily: 'inherit' }} />
          </div>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {filteredPegawai.length === 0
              ? <div style={{ padding: 16, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>Tidak ditemukan</div>
              : filteredPegawai.map(peg => {
                const checked = form.pegawaiList.some(p => p.id === peg.id);
                return (
                  <label key={peg.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                    cursor: 'pointer', borderBottom: '1px solid #F1F5F9',
                    background: checked ? '#EFF6FF' : '#fff', transition: 'background .1s'
                  }}>
                    <input type="checkbox" checked={checked} onChange={() => togglePegawai(peg)}
                      style={{ accentColor: '#1D4ED8', width: 16, height: 16, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: checked ? 700 : 500, color: '#0F172A' }}>{peg.nama}</div>
                      <div style={{ fontSize: 11, color: '#64748B' }}>{peg.jabatan} — {peg.bidang}</div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: checked ? '#1D4ED8' : '#F1F5F9', color: checked ? '#fff' : '#94A3B8' }}>C2={peg.c2}</span>
                  </label>
                );
              })
            }
          </div>
        </div>
        {form.pegawaiList.length > 0 && (
          <div style={{ marginTop: 8, padding: '8px 12px', background: '#F0FDF4', borderRadius: 8, fontSize: 12, color: '#059669', fontWeight: 600 }}>
            ✓ {form.pegawaiList.length} dipilih &nbsp;|&nbsp; C2: {maxC2selected} &nbsp;|&nbsp; C3: {Math.min(5, form.pegawaiList.length)}
            <span style={{ fontWeight: 400, color: '#64748B', marginLeft: 8 }}>
              ({form.pegawaiList.map(p => p.nama.split(',')[0]).join(', ')})
            </span>
          </div>
        )}
      </FormField>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
        <FormField label="Kota / Kabupaten Tujuan" required>
          <Input value={form.tujuan} onChange={set('tujuan')} placeholder="cth. Palembang" />
        </FormField>
        <FormField label="Urgensi Kegiatan (C1)" required hint="1=Sangat Rendah — 5=Sangat Tinggi">
          <Select value={form.urgensi} onChange={set('urgensi')}>
            {[1,2,3,4,5].map(v => <option key={v} value={v}>{v} — {['','Sangat Rendah','Rendah','Sedang','Tinggi','Sangat Tinggi'][v]}</option>)}
          </Select>
        </FormField>
        <FormField label="Tanggal Berangkat" required>
          <Input type="date" value={form.tanggalBerangkat} onChange={e => handleTanggal('tanggalBerangkat', e.target.value)} />
        </FormField>
        <FormField label="Tanggal Kembali" required>
          <Input type="date" value={form.tanggalKembali} onChange={e => handleTanggal('tanggalKembali', e.target.value)} />
        </FormField>
        <FormField label="Jarak Tujuan (Km)" required hint="Nilai C4">
          <Input type="number" value={form.jarak} onChange={set('jarak')} placeholder="cth. 78" />
        </FormField>
        <FormField label="Lama Perjalanan (Hari)" hint="Otomatis dari tanggal">
          <div style={{ position: 'relative' }}>
            <Input type="number" value={form.lama} onChange={set('lama')} placeholder="—"
              style={{ background: form.lama ? '#F0FDF4' : '#fff', paddingRight: 70 }} />
            {form.lama && (
              <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: '#059669', fontWeight: 700 }}>✓ auto</span>
            )}
          </div>
        </FormField>
      </div>
      <FormField label="Nama / Jenis Kegiatan" required>
        <Textarea value={form.kegiatan} onChange={set('kegiatan')} placeholder="Deskripsikan kegiatan perjalanan dinas..." rows={2} />
      </FormField>
      <FormField label="Upload Dokumen Undangan" hint="Format: PDF, JPG, PNG (simulasi)">
        <Input value={form.dokumen} onChange={set('dokumen')} placeholder="nama_file_undangan.pdf" />
      </FormField>
      {form.jarak && (
        <Alert type="info">
          C4 (Jarak): <b>{window.getC4Scale(parseInt(form.jarak))}</b> ({form.jarak} km) &nbsp;|&nbsp;
          C5 (Lama): <b>{window.getC5Scale(parseInt(form.lama) || 0)}</b> ({form.lama || 0} hari)
        </Alert>
      )}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
        <Btn variant="ghost" onClick={onCancel}>Batal</Btn>
        <Btn onClick={() => onSubmit(form)} disabled={form.pegawaiList.length === 0 || !form.tujuan || !form.kegiatan || !form.tanggalBerangkat}>
          {initialData ? 'Simpan Perubahan' : 'Simpan Pengajuan'}
        </Btn>
      </div>
    </div>
  );
}

function DetailPengajuan({ data, role }) {
  const rows = [
    ['ID Pengajuan', data.id],
    ['Kegiatan', data.kegiatan],
    ['Kota Tujuan', data.tujuan], ['Tanggal Berangkat', data.tanggalBerangkat],
    ['Tanggal Kembali', data.tanggalKembali], ['Lama Perjalanan', `${data.lama} hari`],
    ['Jarak', `${data.jarak} km`], ['Jumlah Peserta', data.jumlahPeserta],
  ];
  return (
    <div>
      <Badge status={data.status} />

      {/* Daftar Pegawai Peserta */}
      <div style={{ marginTop: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5, marginBottom: 8 }}>
          Pegawai Peserta ({(data.pegawaiList || [{ id: data.pegawaiId, nama: data.namaPegawai, jabatan: data.jabatan, c2: data.c2 }]).length} orang)
        </div>
        <div style={{ border: '1px solid #E2E8F0', borderRadius: 8, overflow: 'hidden' }}>
          {(data.pegawaiList || [{ id: data.pegawaiId, nama: data.namaPegawai, jabatan: data.jabatan, c2: data.c2 }]).map((peg, i) => (
            <div key={peg.id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
              borderBottom: i < (data.pegawaiList?.length || 1) - 1 ? '1px solid #F1F5F9' : 'none',
              background: i === 0 ? '#FAFBFF' : '#fff'
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8, background: '#1D4ED8',
                color: '#fff', fontWeight: 800, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>{peg.nama?.charAt(0)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                  {peg.nama} {i === 0 && <span style={{ fontSize: 10, color: '#1D4ED8', fontWeight: 700, background: '#EFF6FF', padding: '1px 6px', borderRadius: 10 }}>Ketua</span>}
                </div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{peg.jabatan}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: '#EFF6FF', color: '#1D4ED8' }}>
                C2={peg.c2}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 24px', marginTop: 16 }}>
        {rows.map(([k, v]) => (
          <div key={k}>
            <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5 }}>{k}</div>
            <div style={{ fontSize: 13, color: '#0F172A', fontWeight: 500, marginTop: 2 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 20, padding: '16px', background: '#F8FAFC', borderRadius: 10 }}>
        <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5, marginBottom: 10 }}>Nilai Kriteria SAW</div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {[['C1','Urgensi',data.c1],['C2','Jabatan',data.c2],['C3','Peserta',data.c3],['C4','Jarak',data.c4],['C5','Lama',data.c5]].map(([k,l,v]) => (
            <div key={k} style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontSize: 11, color: '#64748B' }}>{k}</div>
              <div style={{ fontSize: 11, color: '#64748B', marginBottom: 4 }}>{l}</div>
              <div style={{
                width: 40, height: 40, borderRadius: 10, background: '#1D4ED8',
                color: '#fff', fontWeight: 800, fontSize: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto'
              }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      {data.dokumen?.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 8 }}>📎 Dokumen Terlampir</div>
          {data.dokumen.map((d, i) => (
            <div key={i} style={{ fontSize: 12, color: '#1D4ED8', padding: '6px 12px', background: '#EFF6FF', borderRadius: 6, marginBottom: 4 }}>{d}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== VALIDASI SEKRETARIS ====================
function PageValidasi({ pengajuan, setPengajuan }) {
  const [selected, setSelected] = S(null);
  const [catatan, setCatatan] = S('');

  const toValidate = pengajuan.filter(p => p.status === 'Draft');
  const done = pengajuan.filter(p => ['Divalidasi','Diproses','Disetujui','Ditolak'].includes(p.status));

  function handleValidate(p, approve) {
    setPengajuan(pengajuan.map(x => x.id === p.id
      ? { ...x, status: approve ? 'Divalidasi' : 'Ditolak', catatan }
      : x
    ));
    setSelected(null); setCatatan('');
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px' }}>Validasi Dokumen Pengajuan</h2>
      <p style={{ color: '#64748B', fontSize: 13, margin: '0 0 20px' }}>Verifikasi kelengkapan dokumen sebelum masuk proses SAW</p>

      {toValidate.length > 0 && (
        <Alert type="warning" >Ada <b>{toValidate.length} pengajuan</b> menunggu validasi dokumen.</Alert>
      )}
      <div style={{ marginTop: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 12 }}>
          ⏳ Menunggu Validasi ({toValidate.length})
        </div>
        <Card>
          <Table
            columns={[
              { key: 'id', label: 'No. Pengajuan' },
              { key: 'namaPegawai', label: 'Pegawai' },
              { key: 'kegiatan', label: 'Kegiatan', render: v => <span style={{ maxWidth: 220, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span> },
              { key: 'tanggalBerangkat', label: 'Tgl Berangkat' },
              { key: 'dokumen', label: 'Dok.', center: true, render: v => v?.length > 0 ? '✅' : '❌' },
              { key: 'id', label: 'Aksi', center: true, render: (v, row) => (
                <Btn size="sm" onClick={() => { setSelected(row); setCatatan(''); }}>Periksa</Btn>
              )}
            ]}
            data={toValidate}
          />
        </Card>
      </div>

      <div style={{ marginTop: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 12 }}>
          ✅ Sudah Diproses ({done.length})
        </div>
        <Card>
          <Table
            columns={[
              { key: 'id', label: 'No. Pengajuan' },
              { key: 'namaPegawai', label: 'Pegawai' },
              { key: 'tujuan', label: 'Tujuan' },
              { key: 'status', label: 'Status', render: v => <Badge status={v} small /> },
              { key: 'catatan', label: 'Catatan', render: v => v || '-' }
            ]}
            data={done}
          />
        </Card>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Verifikasi Dokumen Pengajuan">
        {selected && (
          <div>
            <DetailPengajuan data={selected} role="Sekretaris Dinas" />
            <div style={{ marginTop: 20, padding: '16px', background: '#FFFBEB', borderRadius: 10, border: '1px solid #FDE68A' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#92400E', marginBottom: 8 }}>📋 Checklist Dokumen</div>
              {['Surat undangan / disposisi', 'Persetujuan atasan langsung', 'Rencana anggaran perjalanan'].map((item, i) => (
                <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, fontSize: 13, cursor: 'pointer' }}>
                  <input type="checkbox" defaultChecked={selected.dokumen?.length > 0} /> {item}
                </label>
              ))}
            </div>
            <FormField label="Catatan Validasi" style={{ marginTop: 16 }}>
              <Textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Tambahkan catatan jika ada..." rows={2} />
            </FormField>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
              <Btn variant="danger" icon="✕" onClick={() => handleValidate(selected, false)}>Tolak</Btn>
              <Btn variant="success" icon="✓" onClick={() => handleValidate(selected, true)}>Validasi & Teruskan</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ==================== SAW CALCULATION ====================
function PageSAW({ pengajuan, setPengajuan }) {
  const [step, setStep] = S(0);
  const [sawDone, setSawDone] = S(false);

  const validData = pengajuan.filter(p => ['Divalidasi','Diproses','Disetujui'].includes(p.status));
  const sawResults = M(() => window.calculateSAW(pengajuan), [pengajuan]);

  // Find max values
  const maxC = {
    c1: Math.max(...validData.map(p => p.c1)),
    c2: Math.max(...validData.map(p => p.c2)),
    c3: Math.max(...validData.map(p => p.c3)),
    c4: Math.max(...validData.map(p => p.c4)),
    c5: Math.max(...validData.map(p => p.c5)),
  };

  function handleProcess() {
    setPengajuan(pengajuan.map(p =>
      ['Divalidasi'].includes(p.status) ? { ...p, status: 'Diproses' } : p
    ));
    setSawDone(true);
  }

  const W = window.SAW_WEIGHTS;

  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px' }}>Proses SAW — Penentuan Prioritas</h2>
      <p style={{ color: '#64748B', fontSize: 13, margin: '0 0 20px' }}>
        Simple Additive Weighting untuk meranking pengajuan perjalanan dinas yang valid
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['Data & Bobot','Matriks Keputusan','Normalisasi','Hasil Ranking'].map((s, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none',
            background: step === i ? '#1D4ED8' : '#F1F5F9',
            color: step === i ? '#fff' : '#64748B'
          }}>{i+1}. {s}</button>
        ))}
      </div>

      {step === 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Card title="Bobot Kriteria SAW">
            <div style={{ padding: '8px 24px 20px' }}>
              {[
                { k:'C1', n:'Urgensi Kegiatan', w:W.C1, j:'Benefit' },
                { k:'C2', n:'Jabatan/Kesesuaian Bidang', w:W.C2, j:'Benefit' },
                { k:'C3', n:'Jumlah Peserta', w:W.C3, j:'Benefit' },
                { k:'C4', n:'Jarak Tujuan (Km)', w:W.C4, j:'Benefit' },
                { k:'C5', n:'Lama Perjalanan (Hari)', w:W.C5, j:'Benefit' },
              ].map(c => (
                <div key={c.k} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{c.k} — {c.n}</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: '#1D4ED8' }}>{(c.w*100).toFixed(0)}%</span>
                  </div>
                  <div style={{ height: 8, background: '#EFF6FF', borderRadius: 4 }}>
                    <div style={{ height: '100%', width: `${c.w*100}%`, background: '#1D4ED8', borderRadius: 4 }} />
                  </div>
                  <span style={{ fontSize: 11, color: '#94A3B8' }}>{c.j}</span>
                </div>
              ))}
              <div style={{ borderTop: '2px dashed #E2E8F0', paddingTop: 10, textAlign: 'right', fontSize: 13, fontWeight: 700 }}>
                Total Bobot: 1.00 ✓
              </div>
            </div>
          </Card>
          <Card title="Data Valid untuk SAW" subtitle={`${validData.length} pengajuan masuk proses`}>
            <div style={{ padding: '8px 0 8px' }}>
              {validData.map(p => (
                <div key={p.id} style={{ padding: '12px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#1D4ED8', flexShrink: 0 }}>
                    {p.id.slice(-3)}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{p.namaPegawai}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{p.tujuan} — {p.lama} hari</div>
                    <Badge status={p.status} small />
                  </div>
                </div>
              ))}
              {validData.length === 0 && <EmptyState icon="📭" title="Belum ada data valid" desc="Data yang sudah divalidasi sekretaris akan muncul di sini" />}
            </div>
          </Card>
        </div>
      )}

      {step === 1 && (
        <Card title="Matriks Keputusan" subtitle="Nilai kriteria setiap alternatif pengajuan">
          <div style={{ padding: '0 0 8px' }}>
            <Table
              columns={[
                { key: 'id', label: 'No. Pengajuan' },
                { key: 'namaPegawai', label: 'Pegawai' },
                { key: 'c1', label: 'C1 Urgensi', center: true },
                { key: 'c2', label: 'C2 Jabatan', center: true },
                { key: 'c3', label: 'C3 Peserta', center: true },
                { key: 'c4', label: 'C4 Jarak', center: true },
                { key: 'c5', label: 'C5 Lama', center: true },
              ]}
              data={validData}
            />
            <div style={{ padding: '12px 24px', background: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>Nilai Maksimum (digunakan untuk normalisasi):</div>
              <div style={{ display: 'flex', gap: 20, fontSize: 12 }}>
                <span>C1 max = <b>{maxC.c1}</b></span>
                <span>C2 max = <b>{maxC.c2}</b></span>
                <span>C3 max = <b>{maxC.c3}</b></span>
                <span>C4 max = <b>{maxC.c4}</b></span>
                <span>C5 max = <b>{maxC.c5}</b></span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card title="Matriks Normalisasi" subtitle="r_ij = x_ij / max(x_ij) — semua kriteria benefit">
          <div style={{ padding: '0 0 8px' }}>
            <Table
              columns={[
                { key: 'id', label: 'No. Pengajuan' },
                { key: 'namaPegawai', label: 'Pegawai' },
                { key: 'r1', label: 'r C1', center: true },
                { key: 'r2', label: 'r C2', center: true },
                { key: 'r3', label: 'r C3', center: true },
                { key: 'r4', label: 'r C4', center: true },
                { key: 'r5', label: 'r C5', center: true },
              ]}
              data={sawResults}
            />
            <div style={{ padding: '16px 24px', background: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 12, color: '#64748B', fontFamily: 'monospace' }}>
                Rumus: <b>V_i = (0.30×r1) + (0.25×r2) + (0.15×r3) + (0.15×r4) + (0.15×r5)</b>
              </div>
            </div>
          </div>
        </Card>
      )}

      {step === 3 && (
        <div>
          <Card title="Hasil Ranking SAW" subtitle="Urutan prioritas perjalanan dinas berdasarkan nilai preferensi">
            <div style={{ padding: '0 0 8px' }}>
              <Table
                columns={[
                  { key: 'rank', label: 'Rank', center: true, render: v => (
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', margin: '0 auto',
                      background: v === 1 ? '#F59E0B' : v === 2 ? '#94A3B8' : v === 3 ? '#B45309' : '#E2E8F0',
                      color: v <= 3 ? '#fff' : '#64748B', fontWeight: 800, fontSize: 13,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>{v}</div>
                  )},
                  { key: 'id', label: 'No. Pengajuan' },
                  { key: 'namaPegawai', label: 'Pegawai' },
                  { key: 'kegiatan', label: 'Kegiatan', render: v => <span style={{ maxWidth: 200, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span> },
                  { key: 'tujuan', label: 'Tujuan' },
                  { key: 'sawScore', label: 'Skor V_i', center: true, render: v => (
                    <span style={{ fontWeight: 700, color: '#1D4ED8', fontSize: 14 }}>{v}</span>
                  )},
                  { key: 'status', label: 'Status', render: v => <Badge status={v} small /> },
                ]}
                data={sawResults}
              />
            </div>
          </Card>
          {!sawDone && validData.filter(p => p.status === 'Divalidasi').length > 0 && (
            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              <Btn icon="🚀" size="lg" onClick={handleProcess}>
                Proses ke Approval Kepala Dinas
              </Btn>
            </div>
          )}
          {sawDone && <Alert type="success">Hasil ranking telah dikirim ke Kepala Dinas untuk persetujuan final.</Alert>}
        </div>
      )}
    </div>
  );
}

// ==================== APPROVAL KEPALA DINAS ====================
function PageApproval({ pengajuan, setPengajuan }) {
  const [detail, setDetail] = S(null);
  const [catatanApproval, setCatatanApproval] = S('');

  const sawResults = M(() => window.calculateSAW(pengajuan), [pengajuan]);
  const toApprove = sawResults.filter(p => p.status === 'Diproses');
  const done = pengajuan.filter(p => ['Disetujui','Ditolak'].includes(p.status));

  function handleApprove(p, approve) {
    setPengajuan(pengajuan.map(x => x.id === p.id
      ? { ...x, status: approve ? 'Disetujui' : 'Ditolak', catatan: catatanApproval, sawScore: p.sawScore, rank: p.rank }
      : x
    ));
    setDetail(null); setCatatanApproval('');
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px' }}>Approval Kepala Dinas</h2>
      <p style={{ color: '#64748B', fontSize: 13, margin: '0 0 20px' }}>
        Berikan persetujuan final berdasarkan hasil ranking SAW
      </p>

      {toApprove.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <Alert type="warning">
            Terdapat <b>{toApprove.length} pengajuan</b> menunggu persetujuan Anda.
          </Alert>
        </div>
      )}

      <Card title="Daftar Pengajuan — Hasil Ranking SAW" subtitle="Klik baris untuk memberi keputusan">
        <div style={{ padding: '0 0 8px' }}>
          <Table
            columns={[
              { key: 'rank', label: 'Rank', center: true, render: v => (
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', margin: '0 auto',
                  background: v === 1 ? '#F59E0B' : v === 2 ? '#94A3B8' : v === 3 ? '#B45309' : '#E2E8F0',
                  color: v <= 3 ? '#fff' : '#64748B', fontWeight: 800, fontSize: 13,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>{v}</div>
              )},
              { key: 'id', label: 'No. Pengajuan' },
              { key: 'namaPegawai', label: 'Pegawai' },
              { key: 'kegiatan', label: 'Kegiatan', render: v => <span style={{ maxWidth: 200, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span> },
              { key: 'sawScore', label: 'Skor SAW', center: true, render: v => v ? <b style={{ color: '#1D4ED8' }}>{v}</b> : '-' },
              { key: 'status', label: 'Status', render: v => <Badge status={v} small /> },
              { key: 'id', label: 'Aksi', center: true, render: (v, row) =>
                row.status === 'Diproses' ? (
                  <Btn size="sm" onClick={e => { e.stopPropagation(); setDetail(row); setCatatanApproval(''); }}>
                    Putuskan
                  </Btn>
                ) : null
              }
            ]}
            data={[...toApprove, ...done.map(p => {
              const r = sawResults.find(s => s.id === p.id);
              return { ...p, rank: r?.rank || '-', sawScore: r?.sawScore || p.sawScore };
            })]}
          />
        </div>
      </Card>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Keputusan — ${detail?.id}`}>
        {detail && (
          <div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
              <div style={{ flex: 1, padding: 16, background: '#EFF6FF', borderRadius: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#64748B' }}>Ranking SAW</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: '#1D4ED8' }}>#{detail.rank}</div>
              </div>
              <div style={{ flex: 1, padding: 16, background: '#F0FDF4', borderRadius: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#64748B' }}>Skor Preferensi (V_i)</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: '#059669' }}>{detail.sawScore}</div>
              </div>
            </div>
            <DetailPengajuan data={detail} role="Kepala Dinas" />
            <FormField label="Catatan Keputusan" style={{ marginTop: 16 }}>
              <Textarea value={catatanApproval} onChange={e => setCatatanApproval(e.target.value)} placeholder="Tambahkan catatan persetujuan/penolakan..." rows={2} />
            </FormField>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
              <Btn variant="danger" icon="✕" onClick={() => handleApprove(detail, false)}>Tolak</Btn>
              <Btn variant="success" icon="✓" onClick={() => handleApprove(detail, true)}>Setujui</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ==================== LAPORAN PERJALANAN DINAS ====================
function PageLaporan({ pengajuan, laporan, setLaporan }) {
  const [showForm, setShowForm] = S(false);
  const [selectedPengajuan, setSelectedPengajuan] = S(null);
  const [detail, setDetail] = S(null);
  const [form, setForm] = S({ kegiatanDilakukan: '', hasilKegiatan: '', tanggalRealisasi: '', dokumentasi: '' });

  const selesai = pengajuan.filter(p => p.status === 'Disetujui');
  const sudahLaporan = laporan.map(l => l.pengajuanId);
  const belumLaporan = selesai.filter(p => !sudahLaporan.includes(p.id));

  function handleSubmit() {
    const newLpd = {
      id: `LPD-2025-00${laporan.length + 1}`,
      pengajuanId: selectedPengajuan.id,
      pegawaiId: selectedPengajuan.pegawaiId,
      namaPegawai: selectedPengajuan.namaPegawai,
      kegiatan: selectedPengajuan.kegiatan,
      tanggalRealisasi: form.tanggalRealisasi,
      kegiatanDilakukan: form.kegiatanDilakukan,
      hasilKegiatan: form.hasilKegiatan,
      dokumentasi: form.dokumentasi ? [form.dokumentasi] : [],
      status: 'Selesai'
    };
    setLaporan([...laporan, newLpd]);
    setShowForm(false);
    setSelectedPengajuan(null);
    setForm({ kegiatanDilakukan: '', hasilKegiatan: '', tanggalRealisasi: '', dokumentasi: '' });
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Laporan Perjalanan Dinas (LPD)</h2>
          <p style={{ color: '#64748B', fontSize: 13, margin: '4px 0 0' }}>Input dan manajemen laporan setelah perjalanan selesai</p>
        </div>
        <Btn icon="📝" onClick={() => setShowForm(true)} disabled={belumLaporan.length === 0}>
          Buat LPD Baru
        </Btn>
      </div>

      {belumLaporan.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <Alert type="warning">
            <b>{belumLaporan.length} perjalanan</b> belum memiliki laporan: {belumLaporan.map(p => p.id).join(', ')}
          </Alert>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Laporan Selesai" subtitle={`${laporan.length} laporan`}>
          <div style={{ padding: '0 0 8px' }}>
            {laporan.length === 0 ? (
              <EmptyState icon="📄" title="Belum ada laporan" desc="Buat laporan setelah perjalanan dinas selesai" />
            ) : laporan.map(l => (
              <div key={l.id}
                onClick={() => setDetail(l)}
                style={{ padding: '14px 24px', borderBottom: '1px solid #F1F5F9', cursor: 'pointer', transition: 'background .1s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{l.id}</div>
                    <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{l.namaPegawai}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{l.kegiatan.slice(0,50)}...</div>
                  </div>
                  <Badge status={l.status} small />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Belum Dilaporkan" subtitle={`${belumLaporan.length} perjalanan`}>
          <div style={{ padding: '0 0 8px' }}>
            {belumLaporan.length === 0 ? (
              <EmptyState icon="✅" title="Semua sudah dilaporkan" />
            ) : belumLaporan.map(p => (
              <div key={p.id} style={{ padding: '14px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{p.id}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>{p.namaPegawai} — {p.tujuan}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8' }}>{p.tanggalBerangkat} s/d {p.tanggalKembali}</div>
                </div>
                <Btn size="sm" icon="📝" onClick={() => { setSelectedPengajuan(p); setShowForm(true); }}>Laporan</Btn>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setSelectedPengajuan(null); }} title="Form Laporan Perjalanan Dinas" width={640}>
        <div>
          {!selectedPengajuan ? (
            <div>
              <FormField label="Pilih Pengajuan yang Sudah Selesai">
                <Select value="" onChange={e => setSelectedPengajuan(belumLaporan.find(p => p.id === e.target.value))}>
                  <option value="">-- Pilih Pengajuan --</option>
                  {belumLaporan.map(p => <option key={p.id} value={p.id}>{p.id} — {p.namaPegawai} ({p.tujuan})</option>)}
                </Select>
              </FormField>
            </div>
          ) : (
            <div>
              <div style={{ padding: '12px 16px', background: '#EFF6FF', borderRadius: 8, marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#1D4ED8' }}>{selectedPengajuan.id}</div>
                <div style={{ fontSize: 13, color: '#0F172A' }}>{selectedPengajuan.kegiatan}</div>
                <div style={{ fontSize: 12, color: '#64748B' }}>{selectedPengajuan.tujuan} | {selectedPengajuan.tanggalBerangkat} s/d {selectedPengajuan.tanggalKembali}</div>
              </div>
              <FormField label="Tanggal Realisasi Kembali" required>
                <Input type="date" value={form.tanggalRealisasi} onChange={e => setForm(f => ({ ...f, tanggalRealisasi: e.target.value }))} />
              </FormField>
              <FormField label="Kegiatan yang Dilakukan" required>
                <Textarea value={form.kegiatanDilakukan} onChange={e => setForm(f => ({ ...f, kegiatanDilakukan: e.target.value }))}
                  placeholder="Uraikan kegiatan yang dilakukan selama perjalanan dinas..." rows={3} />
              </FormField>
              <FormField label="Hasil / Tindak Lanjut Kegiatan" required>
                <Textarea value={form.hasilKegiatan} onChange={e => setForm(f => ({ ...f, hasilKegiatan: e.target.value }))}
                  placeholder="Deskripsikan hasil yang dicapai dan rencana tindak lanjut..." rows={3} />
              </FormField>
              <FormField label="Upload Dokumentasi" hint="Foto, sertifikat, notulen (simulasi)">
                <Input value={form.dokumentasi} onChange={e => setForm(f => ({ ...f, dokumentasi: e.target.value }))}
                  placeholder="nama_file_dokumentasi.pdf" />
              </FormField>
              <div style={{ padding: '12px 16px', background: '#F0FDF4', borderRadius: 8, marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#059669', marginBottom: 6 }}>📄 Preview Laporan PDF akan mencakup:</div>
                <div style={{ fontSize: 12, color: '#64748B' }}>• Data pegawai & pengajuan • Uraian kegiatan • Hasil kegiatan • Tanda tangan digital</div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <Btn variant="ghost" onClick={() => { setShowForm(false); setSelectedPengajuan(null); }}>Batal</Btn>
                <Btn icon="💾" onClick={handleSubmit} disabled={!form.kegiatanDilakukan || !form.hasilKegiatan}>
                  Simpan & Generate PDF
                </Btn>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Detail LPD — ${detail?.id}`} width={600}>
        {detail && <DetailLaporan data={detail} />}
      </Modal>
    </div>
  );
}

function DetailLaporan({ data }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Badge status={data.status} />
        <Btn size="sm" icon="🖨️" variant="secondary">Cetak PDF</Btn>
      </div>
      <div style={{ padding: '16px', background: '#F8FAFC', borderRadius: 10, marginBottom: 16, borderLeft: '4px solid #1D4ED8' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>LAPORAN PERJALANAN DINAS</div>
        <div style={{ fontSize: 12, color: '#64748B' }}>DPMPTSP Kabupaten Banyuasin</div>
      </div>
      {[
        ['ID Laporan', data.id], ['ID Pengajuan', data.pengajuanId],
        ['Pegawai', data.namaPegawai], ['Kegiatan', data.kegiatan],
        ['Tanggal Realisasi', data.tanggalRealisasi],
      ].map(([k, v]) => (
        <div key={k} style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5 }}>{k}</div>
          <div style={{ fontSize: 13, color: '#0F172A', marginTop: 2 }}>{v}</div>
        </div>
      ))}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5 }}>Kegiatan yang Dilakukan</div>
        <div style={{ fontSize: 13, color: '#0F172A', marginTop: 4, lineHeight: 1.6 }}>{data.kegiatanDilakukan}</div>
      </div>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5 }}>Hasil Kegiatan</div>
        <div style={{ fontSize: 13, color: '#0F172A', marginTop: 4, lineHeight: 1.6 }}>{data.hasilKegiatan}</div>
      </div>
      {data.dokumentasi?.length > 0 && (
        <div>
          <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5, marginBottom: 8 }}>Dokumentasi</div>
          {data.dokumentasi.map((d, i) => (
            <div key={i} style={{ fontSize: 12, color: '#1D4ED8', padding: '6px 12px', background: '#EFF6FF', borderRadius: 6, marginBottom: 4 }}>{d}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== DATA PEGAWAI ====================
function PagePegawai() {
  const [search, setSearch] = S('');
  const filtered = window.AppPegawai.filter(p =>
    p.nama.toLowerCase().includes(search.toLowerCase()) ||
    p.jabatan.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Data Pegawai</h2>
          <p style={{ color: '#64748B', fontSize: 13, margin: '4px 0 0' }}>{filtered.length} pegawai terdaftar</p>
        </div>
        <Btn icon="➕">Tambah Pegawai</Btn>
      </div>
      <Card>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #F1F5F9' }}>
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Cari nama atau jabatan..." style={{ maxWidth: 320 }} />
        </div>
        <Table
          columns={[
            { key: 'nip', label: 'NIP' },
            { key: 'nama', label: 'Nama Lengkap' },
            { key: 'jabatan', label: 'Jabatan' },
            { key: 'bidang', label: 'Bidang' },
            { key: 'c2', label: 'Nilai C2', center: true, render: v => (
              <span style={{ padding: '2px 10px', background: '#EFF6FF', color: '#1D4ED8', borderRadius: 20, fontWeight: 700, fontSize: 13 }}>{v}</span>
            )},
            { key: 'id', label: 'Aksi', center: true, render: () => <Btn size="sm" variant="ghost">Edit</Btn> }
          ]}
          data={filtered}
        />
      </Card>
      <div style={{ marginTop: 16 }}>
        <Alert type="info">Nilai C2 dihitung otomatis berdasarkan jabatan pegawai sesuai tabel kesesuaian bidang SAW.</Alert>
      </div>
    </div>
  );
}

// ==================== REKAP / BENDAHARA ====================
function PageRekap({ pengajuan, laporan }) {
  const disetujui = pengajuan.filter(p => p.status === 'Disetujui');
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px' }}>Rekap Perjalanan Dinas</h2>
      <p style={{ color: '#64748B', fontSize: 13, margin: '0 0 20px' }}>Monitoring dan rekap untuk keperluan keuangan & pelaporan</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Disetujui" value={disetujui.length} icon="✅" color="#059669" />
        <StatCard label="Sudah Dilaporkan" value={laporan.length} icon="📄" color="#1D4ED8" />
        <StatCard label="Belum Dilaporkan" value={disetujui.length - laporan.length} icon="⚠️" color="#F59E0B" />
      </div>
      <Card title="Rekap Perjalanan Dinas Disetujui" action={
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn size="sm" variant="secondary" icon="📊">Export Excel</Btn>
          <Btn size="sm" variant="secondary" icon="📄">Export PDF</Btn>
        </div>
      }>
        <div style={{ padding: '0 0 8px' }}>
          <Table
            columns={[
              { key: 'id', label: 'No. Pengajuan' },
              { key: 'namaPegawai', label: 'Pegawai' },
              { key: 'tujuan', label: 'Tujuan' },
              { key: 'tanggalBerangkat', label: 'Tgl Berangkat' },
              { key: 'tanggalKembali', label: 'Tgl Kembali' },
              { key: 'lama', label: 'Lama', center: true, render: v => `${v} hari` },
              { key: 'status', label: 'Status', render: v => <Badge status={v} small /> },
              { key: 'id', label: 'LPD', center: true, render: (v, row) => {
                const lpd = laporan.find(l => l.pengajuanId === v);
                return lpd ? <Badge status="Selesai" small /> : <span style={{ fontSize: 12, color: '#F59E0B', fontWeight: 600 }}>⚠️ Belum</span>;
              }}
            ]}
            data={disetujui}
          />
        </div>
      </Card>
    </div>
  );
}

// Export all pages
Object.assign(window, {
  PageDashboard, PagePengajuan, PageValidasi, PageSAW,
  PageApproval, PageLaporan, PagePegawai, PageRekap,
  DetailPengajuan, DetailLaporan
});
