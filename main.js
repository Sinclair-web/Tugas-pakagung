/* ===================== */
/* Helper */
/* ===================== */
function getUrlParam(name) {
  var params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function escapeHtml(str) {
  if (!str) return '';
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function hitungUsia(ttl) {
  var parts = ttl.split(', ');
  if (parts.length < 2) return '';
  var tglStr = parts[1];
  var bulanMap = {
    'Januari': 0, 'Februari': 1, 'Maret': 2, 'April': 3, 'Mei': 4, 'Juni': 5,
    'Juli': 6, 'Agustus': 7, 'September': 8, 'Oktober': 9, 'November': 10, 'Desember': 11
  };
  var tglParts = tglStr.split(' ');
  if (tglParts.length < 3) return '';
  var hari = parseInt(tglParts[0], 10);
  var bulan = bulanMap[tglParts[1]];
  var tahun = parseInt(tglParts[2], 10);
  if (bulan === undefined || isNaN(hari) || isNaN(tahun)) return '';
  var now = new Date();
  var lahir = new Date(tahun, bulan, hari);
  var usia = now.getFullYear() - lahir.getFullYear();
  var m = now.getMonth() - lahir.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < lahir.getDate())) usia--;
  return usia;
}

/* ===================== */
/* List Page */
/* ===================== */
function renderTable() {
  DataPasien.getAll().then(function (pasienList) {
    var tbody = document.querySelector('#patientTable tbody');
    var info = document.getElementById('resultCount');
    var noResults = document.getElementById('noResults');
    var searchVal = document.getElementById('searchInput')
      ? document.getElementById('searchInput').value.toLowerCase()
      : '';

    if (!tbody) return;

    var filtered = [];
    for (var i = 0; i < pasienList.length; i++) {
      var p = pasienList[i];
      if (searchVal) {
        var match = p.id.toLowerCase().indexOf(searchVal) > -1
          || p.nama.toLowerCase().indexOf(searchVal) > -1
          || p.dokter.toLowerCase().indexOf(searchVal) > -1
          || p.jadwal.toLowerCase().indexOf(searchVal) > -1;
        if (!match) continue;
      }
      filtered.push(p);
    }

    tbody.innerHTML = '';
    for (var j = 0; j < filtered.length; j++) {
      var pasien = filtered[j];
      var avatarClass = DataPasien.getAvatarClass(pasien.id);
      var initials = DataPasien.getInitials(pasien.nama);
      var statusClass = pasien.asuransi.status === 'Aktif' ? 'badge-success' : 'badge-danger';
      var statusText = pasien.asuransi.status === 'Aktif' ? 'Aktif' : 'Tidak Aktif';

      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td><strong>' + pasien.id + '</strong></td>' +
        '<td><div class="patient-cell">' +
          '<span class="avatar ' + avatarClass + '">' + initials + '</span>' +
          '<a href="detail.html?id=' + pasien.id + '" class="patient-name">' + escapeHtml(pasien.nama) + '</a>' +
        '</div></td>' +
        '<td>' + escapeHtml(pasien.jadwal) + '</td>' +
        '<td>' + escapeHtml(pasien.dokter) + '</td>' +
        '<td><span class="badge ' + statusClass + '"><span class="badge-dot"></span>' + statusText + '</span></td>' +
        '<td class="action-cell">' +
          '<a href="form.html?mode=edit&id=' + pasien.id + '" class="btn btn-sm btn-outline">Edit</a> ' +
          '<button class="btn btn-sm btn-danger-outline" onclick="confirmDelete(\'' + pasien.id + '\', \'' + escapeHtml(pasien.nama) + '\')">Hapus</button>' +
        '</td>';
      tbody.appendChild(tr);
    }

    if (info) info.textContent = 'Menampilkan ' + filtered.length + ' dari ' + pasienList.length + ' pasien';

    if (noResults) {
      if (filtered.length === 0 && pasienList.length > 0) {
        noResults.classList.add('visible');
      } else {
        noResults.classList.remove('visible');
      }
    }
  });
}

function filterTable() {
  renderTable();
}

/* ===================== */
/* Detail Page */
/* ===================== */
function renderDetail() {
  var id = getUrlParam('id');
  var notFound = document.getElementById('patient-not-found');
  var detailDiv = document.getElementById('patient-detail');

  if (!detailDiv) return;

  if (!id) {
    if (notFound) notFound.style.display = 'block';
    return;
  }

  DataPasien.getById(id).then(function (pasien) {
    if (!pasien || pasien.error) {
      if (notFound) notFound.style.display = 'block';
      return;
    }

    var avatarClass = DataPasien.getAvatarClass(pasien.id);
    var initials = DataPasien.getInitials(pasien.nama);
    var usia = hitungUsia(pasien.ttl);

    document.getElementById('detail-avatar').textContent = initials;
    document.getElementById('detail-avatar').className = 'avatar ' + avatarClass + ' avatar-lg';
    document.getElementById('detail-nama-header').textContent = pasien.nama;
    document.getElementById('detail-header-info').textContent = pasien.id + ' · ' + pasien.jenisKelamin + ' · ' + usia + ' tahun';
    document.getElementById('detail-nama').textContent = pasien.nama;
    document.getElementById('detail-id').textContent = pasien.id;
    document.getElementById('detail-ttl').textContent = pasien.ttl;
    document.getElementById('detail-jk').textContent = pasien.jenisKelamin;
    document.getElementById('detail-alamat').textContent = pasien.alamat;
    document.getElementById('detail-telp').textContent = pasien.noTelp;

    /* Allergy */
    var alergiBody = document.getElementById('detail-alergi-body');
    alergiBody.innerHTML = '';
    if (pasien.alergi.length === 0) {
      alergiBody.innerHTML = '<tr><td colspan="3" style="padding:16px 20px;color:var(--gray-400);">Tidak ada alergi yang tercatat.</td></tr>';
    } else {
      for (var a = 0; a < pasien.alergi.length; a++) {
        var al = pasien.alergi[a];
        var tagClass = 'allergy-tag allergy-' + al.jenis.toLowerCase();
        var tr = document.createElement('tr');
        tr.innerHTML = '<td><span class="' + tagClass + '">' + escapeHtml(al.jenis) + '</span></td><td>' + escapeHtml(al.pemicu) + '</td><td>' + escapeHtml(al.reaksi) + '</td>';
        alergiBody.appendChild(tr);
      }
    }

    /* Kunjungan */
    var timeline = document.getElementById('detail-timeline');
    timeline.innerHTML = '';
    if (pasien.kunjungan.length === 0) {
      timeline.innerHTML = '<p style="color:var(--gray-500);font-size:0.95rem;padding:8px 0;">Pasien baru — belum ada kunjungan sebelumnya.</p>';
    } else {
      for (var k = 0; k < pasien.kunjungan.length; k++) {
        var kunj = pasien.kunjungan[k];
        var item = document.createElement('div');
        item.className = 'timeline-item';
        item.innerHTML =
          '<span class="timeline-date">' + escapeHtml(kunj.tanggal) + '</span>' +
          '<span class="timeline-doctor">' + escapeHtml(kunj.dokter) + '</span>' +
          '<div class="timeline-content"><strong>' + escapeHtml(kunj.diagnosa) + '</strong><br>' + escapeHtml(kunj.tindakan) + '</div>';
        timeline.appendChild(item);
      }
    }

    /* Asuransi */
    var asuransiInfo = document.getElementById('detail-asuransi');
    asuransiInfo.innerHTML = '';
    var fields = [
      { label: 'Jenis Asuransi', value: pasien.asuransi.jenis || '—' },
      { label: 'No. Peserta', value: pasien.asuransi.noPeserta || '—' },
      { label: 'Status', value: '<span class="badge ' + (pasien.asuransi.status === 'Aktif' ? 'badge-success' : 'badge-danger') + '"><span class="badge-dot"></span>' + pasien.asuransi.status + '</span>' },
      { label: 'Faskes / Catatan', value: pasien.asuransi.faskes || '—' }
    ];
    if (pasien.asuransi.jenis === 'Tidak memiliki asuransi') {
      fields[3] = { label: 'Catatan', value: 'Pembayaran tunai' };
    }
    for (var f = 0; f < fields.length; f++) {
      var div = document.createElement('div');
      div.className = 'insurance-item';
      div.innerHTML = '<span class="label">' + fields[f].label + '</span><span class="value">' + fields[f].value + '</span>';
      asuransiInfo.appendChild(div);
    }

    var editBtn = document.getElementById('btn-edit');
    if (editBtn) editBtn.href = 'form.html?mode=edit&id=' + pasien.id;

    var deleteBtn = document.getElementById('btn-delete');
    if (deleteBtn) {
      deleteBtn.onclick = function () {
        confirmDelete(pasien.id, pasien.nama);
      };
    }

    if (detailDiv) detailDiv.style.display = 'block';
  });
}

/* ===================== */
/* Delete */
/* ===================== */
function confirmDelete(id, nama) {
  if (confirm('Yakin ingin menghapus pasien "' + nama + '" (' + id + ')? Data tidak bisa dikembalikan.')) {
    DataPasien.hapus(id).then(function () {
      window.location.href = 'index.html';
    });
  }
}

/* ===================== */
/* Init */
/* ===================== */
document.addEventListener('DOMContentLoaded', function () {
  if (document.getElementById('patientTable')) {
    renderTable();
  }
  if (document.getElementById('patient-detail')) {
    renderDetail();
  }
});
