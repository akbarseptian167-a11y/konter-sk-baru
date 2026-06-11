/* =========================================
   API SHEETBEST (UPDATED)
========================================= */

const API_DETAIL =
"https://api.sheetbest.com/sheets/1994dc40-f00c-486e-a715-4b2bd046c767";

const API_SUMMARY =
"https://api.sheetbest.com/sheets/62f6d701-7b0f-44db-be7c-bda4909eb7a9";

/* =========================================
   LOCAL STORAGE
========================================= */

let sales =
JSON.parse(localStorage.getItem("sales")) || [];

let saldo =
JSON.parse(localStorage.getItem("saldo")) || {
    fazzpay: 0,
    kuota: 0,
    pulsa: 0
};

let saldoHistory =
JSON.parse(localStorage.getItem("saldoHistory")) || [];

/* =========================================
   FORMAT RUPIAH
========================================= */

function rupiah(nominal) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR"
    }).format(nominal || 0);
}

/* =========================================
   GENERATE TRX ID (UNIQUE)
   dipakai untuk SHEET DETAIL
========================================= */

function generateTrxId() {
    const time = Date.now();
    const random = Math.floor(Math.random() * 9999);
    return `TRX-${time}-${random}`;
}

/* =========================================
   SAVE LOCAL STORAGE
========================================= */

function saveData() {
    localStorage.setItem("sales", JSON.stringify(sales));
    localStorage.setItem("saldo", JSON.stringify(saldo));
    localStorage.setItem("saldoHistory", JSON.stringify(saldoHistory));
}
/* =========================================
   TAMBAH SALDO
========================================= */

function tambahSaldoForm() {

    const type =
        document.getElementById("saldoType").value;

    const nominal =
        Number(document.getElementById("saldoNominal").value);

    if (!nominal || nominal <= 0) {
        alert("Nominal tidak valid");
        return;
    }

    // tambah saldo sesuai tipe
    saldo[type] += nominal;

    // simpan riwayat
    saldoHistory.push({
        waktu: new Date().toLocaleString(),
        jenis: type,
        nominal: nominal
    });

    saveData();

    document.getElementById("saldoNominal").value = "";

    render();
}

/* =========================================
   RENDER RIWAYAT SALDO
========================================= */

function renderSaldoHistory() {

    const container =
        document.getElementById("saldoHistoryList");

    if (!container) return;

    let html = "";

    // terbaru di atas
    saldoHistory
        .slice()
        .reverse()
        .forEach(item => {

            html += `
                <div class="item">
                    <b>${item.jenis.toUpperCase()}</b>
                    <br>
                    ${item.waktu}
                    <br>
                    Tambah Saldo: ${rupiah(item.nominal)}
                </div>
            `;
        });

    if (saldoHistory.length === 0) {
        html = `
            <div class="item">
                Belum ada riwayat saldo
            </div>
        `;
    }

    container.innerHTML = html;
}

/* =========================================
   RENDER SALDO DASHBOARD (FUNGSI KECIL)
========================================= */

function renderSaldoDashboard() {

    const fazz = document.getElementById("fazz");
    const kuota = document.getElementById("kuota");
    const pulsa = document.getElementById("pulsa");

    if (fazz) fazz.innerText = rupiah(saldo.fazzpay);
    if (kuota) kuota.innerText = rupiah(saldo.kuota);
    if (pulsa) pulsa.innerText = rupiah(saldo.pulsa);
}

/* =========================================
   NOTE:
   PART 2 selesai:
   - tambah saldo aman
   - history saldo
   - render saldo dashboard helper
========================================= */
/* =========================================
   TAMBAH PENJUALAN (KASIR)
========================================= */

function addSale() {

    const kategori =
        document.getElementById("kategori").value;

    const metode =
        document.getElementById("metode").value;

    const nama =
        document.getElementById("nama").value;

    const modal =
        Number(document.getElementById("modal").value);

    const jual =
        Number(document.getElementById("jual").value);

    const qty =
        Number(document.getElementById("qty").value);

    if (!kategori || !nama || !modal || !jual || !qty) {
        alert("Lengkapi data terlebih dahulu");
        return;
    }

    const totalModal = modal * qty;
    const totalJual = jual * qty;
    const profit = (jual - modal) * qty;

    let metodeFinal = metode;

    /* =========================================
       VALIDASI & POTONG SALDO
    ========================================= */

    if (kategori === "elektrik") {

        if (!metode) {
            alert("Pilih sumber saldo");
            return;
        }

        if (metode === "kuota") {

            if (saldo.kuota < totalModal) {
                alert("Saldo Kuota tidak cukup");
                return;
            }

            saldo.kuota -= totalModal;
        }

        if (metode === "pulsa") {

            if (saldo.pulsa < totalModal) {
                alert("Saldo Pulsa tidak cukup");
                return;
            }

            saldo.pulsa -= totalModal;
        }
    }

    if (kategori === "tf") {

        metodeFinal = "fazzpay";

        if (saldo.fazzpay < totalModal) {
            alert("Saldo Fazzpay tidak cukup");
            return;
        }

        saldo.fazzpay -= totalModal;
    }

    /* =========================================
       DATA TRANSAKSI (DETAIL SHEET)
    ========================================= */

    const data = {
        trx_id: generateTrxId(),
        waktu: new Date().toLocaleString(),
        kategori: kategori,
        metode: metodeFinal,
        nama: nama,
        modal: modal,
        jual: jual,
        qty: qty,

        total_modal: totalModal,
        total_jual: totalJual,
        profit: profit,

        saldo_fazzpay: saldo.fazzpay,
        saldo_kuota: saldo.kuota,
        saldo_pulsa: saldo.pulsa
    };

    sales.push(data);

    saveData();

    kirimDetail(data);

    /* reset form */
    document.getElementById("nama").value = "";
    document.getElementById("modal").value = "";
    document.getElementById("jual").value = "";
    document.getElementById("qty").value = "1";

    render();
}

/* =========================================
   KIRIM DETAIL KE SHEETBEST
========================================= */

function kirimDetail(data) {

    fetch(API_DETAIL, {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)
    })
        .then(res => {
            console.log("DETAIL STATUS:", res.status);
        })
        .catch(err => {
            console.log("DETAIL ERROR:", err);
        });
}

/* =========================================
   NOTE:
   - Data otomatis masuk Sheet DETAIL (append)
   - Tidak overwrite (aman menurun)
   - Sudah include saldo snapshot
========================================= */

/* =========================================
   TOTAL TRANSAKSI
========================================= */

function getTotalPenjualan() {
    return sales.length;
}

/* =========================================
   TOTAL MODAL
========================================= */

function getTotalModal() {

    let total = 0;

    sales.forEach(item => {
        total += Number(item.total_modal || 0);
    });

    return total;
}

/* =========================================
   TOTAL OMSET
========================================= */

function getTotalOmset() {

    let total = 0;

    sales.forEach(item => {
        total += Number(item.total_jual || 0);
    });

    return total;
}

/* =========================================
   TOTAL PROFIT
========================================= */

function getTotalProfit() {

    let total = 0;

    sales.forEach(item => {
        total += Number(item.profit || 0);
    });

    return total;
}

/* =========================================
   RENDER DASHBOARD
========================================= */

function renderDashboard() {

    const fazz = document.getElementById("fazz");
    const kuota = document.getElementById("kuota");
    const pulsa = document.getElementById("pulsa");

    if (fazz) fazz.innerText = rupiah(saldo.fazzpay);
    if (kuota) kuota.innerText = rupiah(saldo.kuota);
    if (pulsa) pulsa.innerText = rupiah(saldo.pulsa);

    document.getElementById("totalSales").innerText =
        getTotalPenjualan();

    document.getElementById("dashboardModal").innerText =
        rupiah(getTotalModal());

    document.getElementById("dashboardOmset").innerText =
        rupiah(getTotalOmset());

    document.getElementById("dashboardProfit").innerText =
        rupiah(getTotalProfit());
}

/* =========================================
   RENDER SALES LIST
========================================= */

function renderSales() {

    const container =
        document.getElementById("salesList");

    if (!container) return;

    let html = "";

    sales.forEach((item, index) => {

        html += `
        <div class="item">

            <b>${item.nama}</b>
            <br>
            ${item.kategori}
            <br>
            Qty: ${item.qty}
            <br>
            Modal: ${rupiah(item.modal)}
            <br>
            Jual: ${rupiah(item.jual)}
            <br>
            Profit: ${rupiah(item.profit)}
            <br><br>

            <button onclick="hapusPenjualan(${index})">
                Hapus
            </button>

        </div>
        `;
    });

    container.innerHTML =
        html || "<div class='item'>Belum ada transaksi</div>";

    document.getElementById("salesCount").innerText =
        sales.length;

    document.getElementById("totalModal").innerText =
        rupiah(getTotalModal());

    document.getElementById("totalOmset").innerText =
        rupiah(getTotalOmset());

    document.getElementById("totalProfit").innerText =
        rupiah(getTotalProfit());
}

/* =========================================
   HAPUS PENJUALAN
========================================= */

function hapusPenjualan(index) {

    sales.splice(index, 1);

    saveData();

    render();
}

/* =========================================
   RENDER MASTER
========================================= */

function render() {
    renderDashboard();
    renderSales();
    renderSaldoHistory();
}

/* =========================================
   SHOW PAGE NAVIGATION
========================================= */

function show(id) {

    document.querySelectorAll(".page")
        .forEach(page => {
            page.classList.remove("active");
        });

    const target = document.getElementById(id);

    if (target) {
        target.classList.add("active");
    }
}

/* =========================================
   NOTE:
   PART 4 selesai:
   - dashboard realtime
   - sales list UI
   - delete transaksi
   - render master sync
========================================= */

/* =========================================
   CLOSE STORE (SUMMARY REPORT)
========================================= */

function closeStore() {

    if (sales.length === 0) {
        alert("Belum ada transaksi");
        return;
    }

    const summary = {
        tanggal: new Date().toLocaleString(),

        total_penjualan: getTotalPenjualan(),
        total_modal: getTotalModal(),
        total_harga_jual: getTotalOmset(),
        total_profit: getTotalProfit(),

        saldo_fazzpay: saldo.fazzpay,
        saldo_kuota: saldo.kuota,
        saldo_pulsa: saldo.pulsa
    };

    fetch(API_SUMMARY, {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(summary)
    })
        .then(res => {

            if (res.ok) {

                const result =
                    document.getElementById("result");

                if (result) {

                    result.innerHTML = `
                        <h3>📊 Laporan Tutup Toko</h3>

                        <p>Total Transaksi: ${summary.total_penjualan}</p>
                        <p>Total Modal: ${rupiah(summary.total_modal)}</p>
                        <p>Total Harga Jual: ${rupiah(summary.total_harga_jual)}</p>
                        <p>Total Profit: ${rupiah(summary.total_profit)}</p>

                        <p>Saldo Fazzpay: ${rupiah(summary.saldo_fazzpay)}</p>
                        <p>Saldo Kuota: ${rupiah(summary.saldo_kuota)}</p>
                        <p>Saldo Pulsa: ${rupiah(summary.saldo_pulsa)}</p>

                        <p><b>✅ Data berhasil dikirim ke Summary</b></p>
                        <p><b>🧹 Data penjualan akan direset</b></p>
                    `;
                }

                // RESET SALES
                sales = [];
                saveData();
                render();

            } else {
                alert("Gagal mengirim Summary");
            }

        })
        .catch(err => {
            console.log("SUMMARY ERROR:", err);
            alert("Gagal mengirim Summary");
        });
}

/* =========================================
   INIT FIRST LOAD
========================================= */

render();

/* =========================================
   FINAL NOTE:
   - DETAIL → SheetBest detail (append)
   - SUMMARY → SheetBest summary (append)
   - Tidak overwrite data
   - Aman untuk pemakaian harian
========================================= */