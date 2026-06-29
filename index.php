<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$DB_PATH = __DIR__ . '/../database/klinik.db';

$dbDir = dirname($DB_PATH);
if (!is_dir($dbDir)) {
    mkdir($dbDir, 0755, true);
}

try {
    $db = new PDO("sqlite:$DB_PATH");
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $db->exec("PRAGMA journal_mode=WAL");

    initDatabase($db);
    seedIfEmpty($db);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
    exit;
}

function toCamelCase($row) {
    $map = [
        'jenis_kelamin' => 'jenisKelamin',
        'no_telp' => 'noTelp',
    ];
    foreach ($map as $snake => $camel) {
        if (isset($row[$snake])) {
            $row[$camel] = $row[$snake];
            unset($row[$snake]);
        }
    }
    return $row;
}

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'getAll':
        handleGetAll($db);
        break;
    case 'getById':
        handleGetById($db);
        break;
    case 'save':
        handleSave($db);
        break;
    case 'update':
        handleUpdate($db);
        break;
    case 'delete':
        handleDelete($db);
        break;
    default:
        http_response_code(400);
        echo json_encode(['error' => 'Unknown action']);
}

function initDatabase($db) {
    $db->exec("
        CREATE TABLE IF NOT EXISTS pasien (
            id TEXT PRIMARY KEY,
            nama TEXT NOT NULL,
            ttl TEXT DEFAULT '',
            jenis_kelamin TEXT DEFAULT '',
            alamat TEXT DEFAULT '',
            no_telp TEXT DEFAULT '',
            jadwal TEXT DEFAULT '',
            dokter TEXT DEFAULT '',
            alergi TEXT DEFAULT '[]',
            kunjungan TEXT DEFAULT '[]',
            asuransi TEXT DEFAULT '{}'
        )
    ");
}

function seedIfEmpty($db) {
    $count = $db->query("SELECT COUNT(*) as cnt FROM pasien")->fetch();
    if ($count['cnt'] > 0) return;

    $dummy = [
        [
            'id' => 'RM-001', 'nama' => 'Andi Pratama',
            'ttl' => 'Jakarta, 12 Maret 1981', 'jenis_kelamin' => 'Laki-laki',
            'alamat' => 'Jl. Merdeka No. 45, Jakarta Pusat', 'no_telp' => '0812-3456-7890',
            'jadwal' => '12 Jun 2026, 09:00', 'dokter' => 'dr. Firman (Sp. Jantung)',
            'alergi' => json_encode([
                ['jenis' => 'Obat', 'pemicu' => 'Penisilin', 'reaksi' => 'Ruam kulit, gatal'],
                ['jenis' => 'Makanan', 'pemicu' => 'Udang', 'reaksi' => 'Bengkak pada bibir']
            ]),
            'kunjungan' => json_encode([
                ['tanggal' => '10 Mar 2026', 'diagnosa' => 'Hipertensi Stage 1', 'tindakan' => 'Rekomendasi diet rendah garam, resep Amlodipin', 'dokter' => 'dr. Firman (Sp. Jantung)'],
                ['tanggal' => '15 Jan 2026', 'diagnosa' => 'Nyeri dada (non-kardiak)', 'tindakan' => 'EKG, observasi', 'dokter' => 'dr. Firman (Sp. Jantung)']
            ]),
            'asuransi' => json_encode(['jenis' => 'BPJS Kesehatan', 'noPeserta' => '0001 2345 6789 0123', 'status' => 'Aktif', 'faskes' => 'Puskesmas Kec. Menteng'])
        ],
        [
            'id' => 'RM-002', 'nama' => 'Siti Rahmawati',
            'ttl' => 'Bandung, 23 Agustus 1994', 'jenis_kelamin' => 'Perempuan',
            'alamat' => 'Jl. Cihampelas No. 78, Bandung', 'no_telp' => '0821-2345-6789',
            'jadwal' => '13 Jun 2026, 10:30', 'dokter' => 'dr. Lestari (Sp. Anak)',
            'alergi' => json_encode([
                ['jenis' => 'Lingkungan', 'pemicu' => 'Debu', 'reaksi' => 'Bersin-bersin, hidung tersumbat'],
                ['jenis' => 'Makanan', 'pemicu' => 'Kacang tanah', 'reaksi' => 'Gatal tenggorokan, bentol']
            ]),
            'kunjungan' => json_encode([
                ['tanggal' => '2 Jun 2026', 'diagnosa' => 'Demam tifoid', 'tindakan' => 'Rawat inap 5 hari, antibiotik', 'dokter' => 'dr. Lestari (Sp. Anak)'],
                ['tanggal' => '18 Apr 2026', 'diagnosa' => 'ISPA', 'tindakan' => 'Resep antibiotik & ekspektoran', 'dokter' => 'dr. Lestari (Sp. Anak)'],
                ['tanggal' => '5 Feb 2026', 'diagnosa' => 'Imunisasi DPT lanjutan', 'tindakan' => 'Vaksinasi DPT', 'dokter' => 'dr. Lestari (Sp. Anak)']
            ]),
            'asuransi' => json_encode(['jenis' => 'BPJS Kesehatan', 'noPeserta' => '0002 3456 7890 1234', 'status' => 'Aktif', 'faskes' => 'Puskesmas Kec. Cihampelas'])
        ],
        [
            'id' => 'RM-003', 'nama' => 'Budi Santoso',
            'ttl' => 'Surabaya, 5 November 1968', 'jenis_kelamin' => 'Laki-laki',
            'alamat' => 'Jl. Kertajaya No. 120, Surabaya', 'no_telp' => '0831-2345-6789',
            'jadwal' => '14 Jun 2026, 08:00', 'dokter' => 'dr. Hendra (Sp. Saraf)',
            'alergi' => json_encode([
                ['jenis' => 'Obat', 'pemicu' => 'Sulfa', 'reaksi' => 'Ruam merah, demam ringan']
            ]),
            'kunjungan' => json_encode([
                ['tanggal' => '20 Mei 2026', 'diagnosa' => 'Stroke ringan (TIA)', 'tindakan' => 'MRI, resep antiplatelet, fisioterapi', 'dokter' => 'dr. Hendra (Sp. Saraf)']
            ]),
            'asuransi' => json_encode(['jenis' => 'Tidak memiliki asuransi', 'noPeserta' => '', 'status' => 'Tidak Aktif', 'faskes' => ''])
        ],
        [
            'id' => 'RM-004', 'nama' => 'Dewi Lestari',
            'ttl' => 'Yogyakarta, 17 Maret 1999', 'jenis_kelamin' => 'Perempuan',
            'alamat' => 'Jl. Malioboro No. 25, Yogyakarta', 'no_telp' => '0857-1234-5678',
            'jadwal' => '15 Jun 2026, 11:00', 'dokter' => 'dr. Putri (Sp. Kulit)',
            'alergi' => json_encode([
                ['jenis' => 'Lingkungan', 'pemicu' => 'Lateks (sarung tangan)', 'reaksi' => 'Kulit merah, gatal'],
                ['jenis' => 'Makanan', 'pemicu' => 'Ikan tongkol', 'reaksi' => 'Mual, pusing, bentol']
            ]),
            'kunjungan' => json_encode([
                ['tanggal' => '8 Jun 2026', 'diagnosa' => 'Jerawat kistik', 'tindakan' => 'Resep retinoid topikal, kontrol 2 minggu', 'dokter' => 'dr. Putri (Sp. Kulit)'],
                ['tanggal' => '12 Apr 2026', 'diagnosa' => 'Dermatitis kontak', 'tindakan' => 'Krim kortikosteroid, hindari alergen', 'dokter' => 'dr. Putri (Sp. Kulit)'],
                ['tanggal' => '20 Feb 2026', 'diagnosa' => 'Konsultasi skincare', 'tindakan' => 'Edukasi rutinitas skincare', 'dokter' => 'dr. Putri (Sp. Kulit)'],
                ['tanggal' => '3 Jan 2026', 'diagnosa' => 'Eksim kering', 'tindakan' => 'Emolien, resep antihistamin', 'dokter' => 'dr. Putri (Sp. Kulit)']
            ]),
            'asuransi' => json_encode(['jenis' => 'BPJS Kesehatan + Prudential', 'noPeserta' => '0004 5678 9012 3456', 'status' => 'Aktif', 'faskes' => 'Puskesmas Kec. Gondokusuman'])
        ],
        [
            'id' => 'RM-005', 'nama' => 'Ahmad Fauzi',
            'ttl' => 'Semarang, 9 Juli 1991', 'jenis_kelamin' => 'Laki-laki',
            'alamat' => 'Jl. Pandanaran No. 55, Semarang', 'no_telp' => '0815-6789-0123',
            'jadwal' => '16 Jun 2026, 13:00', 'dokter' => 'dr. Rina (Sp. Gigi)',
            'alergi' => json_encode([]),
            'kunjungan' => json_encode([]),
            'asuransi' => json_encode(['jenis' => 'BPJS Kesehatan', 'noPeserta' => '0005 6789 0123 4567', 'status' => 'Tidak Aktif', 'faskes' => ''])
        ]
    ];

    $stmt = $db->prepare("
        INSERT INTO pasien (id, nama, ttl, jenis_kelamin, alamat, no_telp, jadwal, dokter, alergi, kunjungan, asuransi)
        VALUES (:id, :nama, :ttl, :jenis_kelamin, :alamat, :no_telp, :jadwal, :dokter, :alergi, :kunjungan, :asuransi)
    ");

    foreach ($dummy as $p) {
        $stmt->execute($p);
    }
}

function handleGetAll($db) {
    $rows = $db->query("SELECT * FROM pasien ORDER BY id ASC")->fetchAll();
    $result = [];
    foreach ($rows as $r) {
        $r = toCamelCase($r);
        $r['alergi'] = json_decode($r['alergi'], true) ?: [];
        $r['kunjungan'] = json_decode($r['kunjungan'], true) ?: [];
        $r['asuransi'] = json_decode($r['asuransi'], true) ?: [];
        $result[] = $r;
    }
    echo json_encode($result);
}

function handleGetById($db) {
    $id = isset($_GET['id']) ? $_GET['id'] : '';
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'ID required']);
        return;
    }

    $stmt = $db->prepare("SELECT * FROM pasien WHERE id = :id");
    $stmt->execute([':id' => $id]);
    $r = $stmt->fetch();

    if (!$r) {
        http_response_code(404);
        echo json_encode(['error' => 'Patient not found']);
        return;
    }

    $r = toCamelCase($r);
    $r['alergi'] = json_decode($r['alergi'], true) ?: [];
    $r['kunjungan'] = json_decode($r['kunjungan'], true) ?: [];
    $r['asuransi'] = json_decode($r['asuransi'], true) ?: [];
    echo json_encode($r);
}

function handleSave($db) {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || empty($input['nama'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid data']);
        return;
    }

    $id = generateId($db);
    $input['id'] = $id;

    $stmt = $db->prepare("
        INSERT INTO pasien (id, nama, ttl, jenis_kelamin, alamat, no_telp, jadwal, dokter, alergi, kunjungan, asuransi)
        VALUES (:id, :nama, :ttl, :jenis_kelamin, :alamat, :no_telp, :jadwal, :dokter, :alergi, :kunjungan, :asuransi)
    ");

    $stmt->execute([
        ':id' => $input['id'],
        ':nama' => $input['nama'],
        ':ttl' => isset($input['ttl']) ? $input['ttl'] : '',
        ':jenis_kelamin' => isset($input['jenisKelamin']) ? $input['jenisKelamin'] : '',
        ':alamat' => isset($input['alamat']) ? $input['alamat'] : '',
        ':no_telp' => isset($input['noTelp']) ? $input['noTelp'] : '',
        ':jadwal' => isset($input['jadwal']) ? $input['jadwal'] : '',
        ':dokter' => isset($input['dokter']) ? $input['dokter'] : '',
        ':alergi' => isset($input['alergi']) ? json_encode($input['alergi']) : '[]',
        ':kunjungan' => isset($input['kunjungan']) ? json_encode($input['kunjungan']) : '[]',
        ':asuransi' => isset($input['asuransi']) ? json_encode($input['asuransi']) : '{}'
    ]);

    http_response_code(201);
    echo json_encode(['success' => true, 'id' => $id]);
}

function handleUpdate($db) {
    $id = isset($_GET['id']) ? $_GET['id'] : '';
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'ID required']);
        return;
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid data']);
        return;
    }

    $stmt = $db->prepare("
        UPDATE pasien SET
            nama = :nama, ttl = :ttl, jenis_kelamin = :jenis_kelamin,
            alamat = :alamat, no_telp = :no_telp, jadwal = :jadwal,
            dokter = :dokter, alergi = :alergi, kunjungan = :kunjungan,
            asuransi = :asuransi
        WHERE id = :id
    ");

    $affected = $stmt->execute([
        ':id' => $id,
        ':nama' => $input['nama'],
        ':ttl' => isset($input['ttl']) ? $input['ttl'] : '',
        ':jenis_kelamin' => isset($input['jenisKelamin']) ? $input['jenisKelamin'] : '',
        ':alamat' => isset($input['alamat']) ? $input['alamat'] : '',
        ':no_telp' => isset($input['noTelp']) ? $input['noTelp'] : '',
        ':jadwal' => isset($input['jadwal']) ? $input['jadwal'] : '',
        ':dokter' => isset($input['dokter']) ? $input['dokter'] : '',
        ':alergi' => isset($input['alergi']) ? json_encode($input['alergi']) : '[]',
        ':kunjungan' => isset($input['kunjungan']) ? json_encode($input['kunjungan']) : '[]',
        ':asuransi' => isset($input['asuransi']) ? json_encode($input['asuransi']) : '{}'
    ]);

    if ($affected === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Patient not found']);
        return;
    }

    echo json_encode(['success' => true]);
}

function handleDelete($db) {
    $id = isset($_GET['id']) ? $_GET['id'] : '';
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'ID required']);
        return;
    }

    $stmt = $db->prepare("DELETE FROM pasien WHERE id = :id");
    $stmt->execute([':id' => $id]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Patient not found']);
        return;
    }

    echo json_encode(['success' => true]);
}

function generateId($db) {
    $max = $db->query("SELECT MAX(CAST(SUBSTR(id, 4) AS INTEGER)) as max_id FROM pasien")->fetch();
    $next = ($max['max_id'] ?: 0) + 1;
    $num = str_pad((string)$next, 3, '0', STR_PAD_LEFT);
    $newId = 'RM-' . $num;

    // Ensure uniqueness (just in case)
    $check = $db->prepare("SELECT COUNT(*) as cnt FROM pasien WHERE id = :id");
    $check->execute([':id' => $newId]);
    if ($check->fetch()['cnt'] > 0) {
        return generateId($db);
    }

    return $newId;
}
