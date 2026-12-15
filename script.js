
// ======================================
// 1. KONEKSI SUPABASE
// ======================================

const SUPABASE_URL = "https://surglrrzuqdzeszxdxti.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qk1umsSXs03n5r0JLwUgTw_KcBKJ171";

const db = window.supabase.createClient(
    https://surglrrzuqdzeszxdxti.supabase.co,
    sb_publishable_qk1umsSXs03n5r0JLwUgTw_KcBKJ171
);

// ======================================
// 2. ELEMENT HTML
// ======================================

const siswaBtn = document.getElementById("siswaBtn");
const guruBtn = document.getElementById("guruBtn");

const judul = document.getElementById("judul");
const deskripsi = document.getElementById("deskripsi");

const tambahBtn = document.getElementById("tambahBtn");
const searchInput = document.getElementById("searchInput");

const dataContainer = document.getElementById("dataContainer");
const loading = document.getElementById("loading");
const emptyMessage = document.getElementById("emptyMessage");

const modal = document.getElementById("modal");
const dataForm = document.getElementById("dataForm");

const namaInput = document.getElementById("nama");
const kelasInput = document.getElementById("kelas");
const mapelInput = document.getElementById("mapel");

const kelasField = document.getElementById("kelasField");
const mapelField = document.getElementById("mapelField");

const formTitle = document.getElementById("formTitle");
const formMessage = document.getElementById("formMessage");

// ======================================
// 3. VARIABEL
// ======================================

let currentType = "siswa";
let allData = [];

// ======================================
// 4. MEMUAT DATA DARI SUPABASE
// ======================================

async function loadData() {

    loading.hidden = false;
    dataContainer.innerHTML = "";
    emptyMessage.hidden = true;

    const tableName = currentType === "siswa"
        ? "siswa_publik"
        : "guru_publik";

    const { data, error } = await db
        .from(tableName)
        .select("*")
        .order("nama", { ascending: true });

    loading.hidden = true;

    if (error) {

        emptyMessage.hidden = false;

        emptyMessage.textContent =
            "Gagal memuat data: " + error.message;

        return;
    }

    allData = data || [];

    renderData();
}

// ======================================
// 5. MENGAMANKAN TEKS
// ======================================

function safeText(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );

}

// ======================================
// 6. MENAMPILKAN DATA
// ======================================

function renderData() {

    const keyword = searchInput.value
        .toLowerCase()
        .trim();

    const filtered = allData.filter(item => {

        return item.nama
            .toLowerCase()
            .includes(keyword);

    });

    if (filtered.length === 0) {

        dataContainer.innerHTML = "";

        emptyMessage.hidden = false;
        emptyMessage.textContent =
            "Data tidak ditemukan.";

        return;
    }

    emptyMessage.hidden = true;

    dataContainer.innerHTML = filtered.map(item => {

        if (currentType === "siswa") {

            return `
                <div class="data-card">
                    <h3>${safeText(item.nama)}</h3>
                    <p>Kelas: ${safeText(item.kelas)}</p>
                </div>
            `;

        }

        return `
            <div class="data-card">
                <h3>${safeText(item.nama)}</h3>
                <p>
                    Mata Pelajaran:
                    ${safeText(item.mata_pelajaran)}
                </p>
            </div>
        `;

    }).join("");

}

// ======================================
// 7. MENU SISWA
// ======================================

siswaBtn.addEventListener("click", () => {

    currentType = "siswa";

    siswaBtn.classList.add("active");
    guruBtn.classList.remove("active");

    judul.textContent = "Data Siswa";

    deskripsi.textContent =
        "Cari siswa berdasarkan nama atau kelas.";

    searchInput.placeholder = "Cari nama siswa...";

    tambahBtn.textContent = "+ Tambah Siswa";

    searchInput.value = "";

    loadData();

});

// ======================================
// 8. MENU GURU
// ======================================

guruBtn.addEventListener("click", () => {

    currentType = "guru";

    guruBtn.classList.add("active");
    siswaBtn.classList.remove("active");

    judul.textContent = "Data Guru";

    deskripsi.textContent =
        "Cari guru berdasarkan nama atau mata pelajaran.";

    searchInput.placeholder = "Cari nama guru...";

    tambahBtn.textContent = "+ Tambah Guru";

    searchInput.value = "";

    loadData();

});

// ======================================
// 9. PENCARIAN
// ======================================

searchInput.addEventListener("input", () => {

    renderData();

});

// ======================================
// 10. MEMBUKA FORM
// ======================================

tambahBtn.addEventListener("click", () => {

    dataForm.reset();

    formMessage.textContent = "";

    formTitle.textContent =
        currentType === "siswa"
            ? "Tambah Siswa"
            : "Tambah Guru";

    kelasField.hidden = currentType !== "siswa";
    mapelField.hidden = currentType !== "guru";

    kelasInput.required = currentType === "siswa";
    mapelInput.required = currentType === "guru";

    modal.hidden = false;

});

// ======================================
// 11. MENUTUP FORM
// ======================================

document.getElementById("closeBtn")
    .addEventListener("click", () => {

        modal.hidden = true;

    });

modal.addEventListener("click", (e) => {

    if (e.target === modal) {
        modal.hidden = true;
    }

});

// ======================================
// 12. MENGIRIM PENGAJUAN
// ======================================

dataForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const nama = namaInput.value.trim();

    if (nama.length < 2) {

        formMessage.textContent =
            "Nama minimal 2 karakter.";

        return;
    }

    let tableName;
    let newData;

    if (currentType === "siswa") {

        const kelas = kelasInput.value.trim();

        if (!kelas) return;

        tableName = "pengajuan_siswa";

        newData = {
            nama: nama,
            kelas: kelas
        };

    } else {

        const mapel = mapelInput.value.trim();

        if (!mapel) return;

        tableName = "pengajuan_guru";

        newData = {
            nama: nama,
            mata_pelajaran: mapel
        };

    }

    const submitButton =
        dataForm.querySelector(".submit-btn");

    submitButton.disabled = true;
    submitButton.textContent = "Mengirim...";

    const { error } = await db
        .from(tableName)
        .insert([newData]);

    submitButton.disabled = false;
    submitButton.textContent = "Kirim Pengajuan";

    if (error) {

        formMessage.style.color = "red";

        formMessage.textContent =
            "Pengajuan gagal: " + error.message;

        return;
    }

    formMessage.style.color = "green";

    formMessage.textContent =
        "Pengajuan berhasil dikirim. Menunggu persetujuan pengelola.";

    dataForm.reset();

});

// ======================================
// 13. MUAT ULANG DATA
// ======================================

document.getElementById("refreshBtn")
    .addEventListener("click", loadData);

// ======================================
// 14. JALANKAN WEBSITE
// ======================================

loadData();
