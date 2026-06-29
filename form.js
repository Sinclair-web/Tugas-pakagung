var editId = null;

function initForm() {
  var mode = getUrlParam('mode');
  var form = document.getElementById('patientForm');
  var title = document.getElementById('formTitle');
  var idField = document.getElementById('field-id');

  if (!form) return;

  if (mode === 'edit') {
    editId = getUrlParam('id');
    title.textContent = 'Edit Pasien';
    idField.style.display = 'block';
    populateForm(editId);
  } else {
    title.textContent = 'Tambah Pasien Baru';
    editId = null;
    idField.style.display = 'none';
    document.getElementById('form-id').value = '(otomatis)';
    /* Add one empty alergi row for new patients */
    addAlergiRow();
  }
}

function populateForm(id) {
  DataPasien.getById(id).then(function (pasien) {
    if (!pasien || pasien.error) {
      alert('Pasien tidak ditemukan');
      window.location.href = 'index.html';
      return;
    }

    document.getElementById('form-id').value = pasien.id;
    document.getElementById('field-nama').value = pasien.nama;
    document.getElementById('field-ttl').value = pasien.ttl;
    document.getElementById('field-jk').value = pasien.jenisKelamin;
    document.getElementById('field-alamat').value = pasien.alamat;
    document.getElementById('field-telp').value = pasien.noTelp;
    document.getElementById('field-jadwal').value = pasien.jadwal;
    document.getElementById('field-dokter').value = pasien.dokter;

    var alergiContainer = document.getElementById('alergi-container');
    alergiContainer.innerHTML = '';
    if (pasien.alergi.length === 0) {
      addAlergiRow();
    } else {
      for (var i = 0; i < pasien.alergi.length; i++) {
        addAlergiRow(pasien.alergi[i]);
      }
    }

    document.getElementById('field-asuransi-jenis').value = pasien.asuransi.jenis;
    document.getElementById('field-asuransi-no').value = pasien.asuransi.noPeserta || '';
    document.getElementById('field-asuransi-status').value = pasien.asuransi.status;
    document.getElementById('field-asuransi-faskes').value = pasien.asuransi.faskes || '';
  });
}

/* ===================== */
/* Alergi Dynamic Rows */
/* ===================== */
function addAlergiRow(data) {
  data = data || { jenis: '', pemicu: '', reaksi: '' };
  var container = document.getElementById('alergi-container');

  var div = document.createElement('div');
  div.className = 'alergi-row';

  var jenisOptions = ['', 'Obat', 'Makanan', 'Lingkungan'];
  var jenisSel = '<select class="form-input alergi-jenis">';
  for (var i = 0; i < jenisOptions.length; i++) {
    var sel = jenisOptions[i] === data.jenis ? ' selected' : '';
    jenisSel += '<option value="' + jenisOptions[i] + '"' + sel + '>' + (jenisOptions[i] || 'Pilih jenis') + '</option>';
  }
  jenisSel += '</select>';

  div.innerHTML =
    jenisSel +
    '<input type="text" class="form-input alergi-pemicu" placeholder="Pemicu" value="' + escapeHtml(data.pemicu) + '">' +
    '<input type="text" class="form-input alergi-reaksi" placeholder="Reaksi" value="' + escapeHtml(data.reaksi) + '">' +
    '<button type="button" class="btn btn-sm btn-danger-outline" onclick="removeAlergiRow(this)" title="Hapus">&times;</button>';

  container.appendChild(div);
}

function removeAlergiRow(btn) {
  var container = document.getElementById('alergi-container');
  if (container.children.length <= 0) {
    return;
  }
  btn.parentElement.remove();
}

/* ===================== */
/* Submit */
/* ===================== */
function handleSubmit(e) {
  e.preventDefault();

  var pasien = {
    nama: document.getElementById('field-nama').value.trim(),
    ttl: document.getElementById('field-ttl').value.trim(),
    jenisKelamin: document.getElementById('field-jk').value,
    alamat: document.getElementById('field-alamat').value.trim(),
    noTelp: document.getElementById('field-telp').value.trim(),
    jadwal: document.getElementById('field-jadwal').value.trim(),
    dokter: document.getElementById('field-dokter').value.trim(),
    alergi: collectAlergi(),
    kunjungan: [],
    asuransi: {
      jenis: document.getElementById('field-asuransi-jenis').value.trim(),
      noPeserta: document.getElementById('field-asuransi-no').value.trim(),
      status: document.getElementById('field-asuransi-status').value,
      faskes: document.getElementById('field-asuransi-faskes').value.trim()
    }
  };

  if (!pasien.nama || !pasien.ttl || !pasien.jadwal || !pasien.dokter) {
    alert('Harap isi semua field yang wajib.');
    return;
  }

  if (editId) {
    DataPasien.getById(editId).then(function (existing) {
      pasien.kunjungan = existing.kunjungan || [];
      DataPasien.update(editId, pasien).then(function () {
        window.location.href = 'detail.html?id=' + editId;
      });
    });
  } else {
    DataPasien.save(pasien).then(function (result) {
      if (result && result.id) {
        window.location.href = 'detail.html?id=' + result.id;
      }
    });
  }
}

function collectAlergi() {
  var rows = document.querySelectorAll('.alergi-row');
  var result = [];
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var jenis = row.querySelector('.alergi-jenis').value;
    var pemicu = row.querySelector('.alergi-pemicu').value.trim();
    var reaksi = row.querySelector('.alergi-reaksi').value.trim();
    if (jenis && pemicu && reaksi) {
      result.push({ jenis: jenis, pemicu: pemicu, reaksi: reaksi });
    }
  }
  return result;
}
