
let produk = [
    {
        id: 1,
        nama: "Sneakers Casual",
        harga: 175000,
        gambar: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        id: 2,
        nama: "Jam Tangan",
        harga: 125000,
        gambar: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 3,
        nama: "Tas Modern",
        harga: 95000,
        gambar: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500"
    },
    {
        id: 4,
        nama: "Headphone",
        harga: 210000,
        gambar: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    }
];

const produkTersimpan = JSON.parse(
    localStorage.getItem("xshop_produk") || "[]"
);

produkTersimpan.forEach(item => {
    item.tambahan = true;
});

produk = [...produk, ...produkTersimpan];

let keranjang = JSON.parse(
    localStorage.getItem("xshop_keranjang") || "[]"
);

function formatRupiah(angka) {
    return "Rp" + angka.toLocaleString("id-ID");
}

function simpanKeranjang() {
    localStorage.setItem(
        "xshop_keranjang",
        JSON.stringify(keranjang)
    );
}

function tampilkanProduk(data = produk) {
    const daftar = document.getElementById("daftar-produk");

    daftar.innerHTML = "";

    data.forEach(item => {
        const tersimpan = favorit.includes(item.id);
        const produkTambahan = item.tambahan === true;

        daftar.innerHTML += `
            <div class="product-card">

                <button
                    class="favorite-heart ${tersimpan ? "active" : ""}"
                    onclick="toggleFavorit(${item.id})">
                    ${tersimpan ? "♥" : "♡"}
                </button>

                <img
                    src="${item.gambar}"
                    alt="${item.nama}"
                    onclick="detailProduk(${item.id})">

                <h3 onclick="detailProduk(${item.id})">
                    ${item.nama}
                </h3>

                <p>${formatRupiah(item.harga)}</p>

                <p class="stok-produk">
                    Stok: ${item.stok ?? "Tidak dicatat"}
                </p>

                <button
                    onclick="tambahKeranjang(${item.id})"
                    ${item.stok === 0 ? "disabled" : ""}>
                    ${item.stok === 0 ? "Stok Habis" : "+ Keranjang"}
                </button>

                ${produkTambahan ? `
                    <button
                        class="btn-hapus-produk"
                        onclick="hapusProduk(${item.id})">
                        Hapus Produk
                    </button>
                ` : ""}

            </div>
        `;
    });
}


function detailProduk(id) {
    const item = produk.find(p => p.id === id);

    if (!item) return;

    let modal = document.getElementById("detail-produk");

    if (!modal) {
        document.body.insertAdjacentHTML("beforeend", `
            <div id="detail-produk" class="detail-modal">
                <div class="detail-content" id="detail-isi"></div>
            </div>
        `);

        modal = document.getElementById("detail-produk");
    }

    document.getElementById("detail-isi").innerHTML = `
        <button class="detail-close" onclick="tutupDetail()">
            ✕
        </button>

        <img class="detail-image" src="${item.gambar}" alt="${item.nama}">

        <div class="detail-info">
            <p class="detail-label">PRODUK XSHOP</p>

            <h2>${item.nama}</h2>

            <h3>${formatRupiah(item.harga)}</h3>

            <div class="detail-divider"></div>

            <h4>Deskripsi Produk</h4>

            <p class="detail-description">
                ${item.nama} merupakan pilihan produk
                yang menarik untuk kebutuhan sehari-hari.
                Dapatkan produk ini melalui XShop.
            </p>

            <div class="seller-info">
                <span>🏪</span>
                <div>
                    <strong>Penjual XShop</strong>
                    <p>Penjual marketplace</p>
                </div>
            </div>

            <button 
                class="detail-cart-button"
                onclick="tambahKeranjang(${item.id}); tutupDetail();"
            >
                + Tambahkan ke Keranjang
            </button>
        </div>
    `;

    modal.classList.add("show");
}

function tutupDetail() {
    document.getElementById("detail-produk")
        .classList.remove("show");
}

let favorit = JSON.parse(
    localStorage.getItem("xshop_favorit") || "[]"
);


function tambahKeranjang(id) {
    const item = produk.find(p => p.id === id);

    if (!item) return;

    const ada = keranjang.find(p => p.id === id);

    if (ada) {
        ada.jumlah++;
    } else {
        keranjang.push({
            ...item,
            jumlah: 1
        });
    }

    simpanKeranjang();
    updateKeranjang();

    tampilkanNotifikasi(
        item.nama + " berhasil ditambahkan ke keranjang!"
    );
}

function updateKeranjang() {
    const jumlah = keranjang.reduce(
        (total, item) => total + item.jumlah,
        0
    );

    document.getElementById("jumlah-keranjang").textContent = jumlah;
}

function ubahJumlah(id, perubahan) {
    const item = keranjang.find(p => p.id === id);

    if (!item) return;

    item.jumlah += perubahan;

    if (item.jumlah <= 0) {
        keranjang = keranjang.filter(p => p.id !== id);
    }

    simpanKeranjang();
    updateKeranjang();
    tampilkanKeranjang();
}

function hapusDariKeranjang(id) {
    keranjang = keranjang.filter(p => p.id !== id);

    simpanKeranjang();
    updateKeranjang();
    tampilkanKeranjang();

    tampilkanNotifikasi("Produk dihapus dari keranjang!");
}
function buatTampilanKeranjang() {
    if (document.getElementById("modal-keranjang")) return;

    document.body.insertAdjacentHTML("beforeend", `
        <div id="modal-keranjang" class="cart-modal">
            <div class="cart-content">
                <div class="cart-header">
                    <h2>Keranjang Saya</h2>
                    <button onclick="tutupKeranjang()">✕</button>
                </div>

                <div id="isi-keranjang"></div>

                <div class="cart-footer">
                    <div class="cart-total">
                        <span>Total belanja</span>
                        <strong id="total-belanja">Rp0</strong>
                    </div>
                    <button class="checkout-button" onclick="bukaCheckout()">
                                   Lanjut Checkout
                    </button>
                    </button>
                </div>
            </div>
        </div>
    `);
}

function bukaKeranjang() {
    buatTampilanKeranjang();

    document.getElementById("modal-keranjang")
        .classList.add("show");

    tampilkanKeranjang();
}

function tutupKeranjang() {
    document.getElementById("modal-keranjang")
        .classList.remove("show");
}

function tampilkanKeranjang() {
    const isi = document.getElementById("isi-keranjang");
    const totalElement = document.getElementById("total-belanja");

    if (keranjang.length === 0) {
        isi.innerHTML = `
            <div class="cart-empty">
                <div>🛒</div>
                <h3>Keranjang masih kosong</h3>
                <p>Yuk, temukan produk favoritmu!</p>
            </div>
        `;

        totalElement.textContent = "Rp0";
        return;
    }

    let total = 0;

    isi.innerHTML = keranjang.map(item => {
        total += item.harga * item.jumlah;

        return `
            <div class="cart-item">
                <img src="${item.gambar}" alt="${item.nama}">

                <div class="cart-info">
                    <h3>${item.nama}</h3>
                    <strong>${formatRupiah(item.harga)}</strong>

                    <div class="quantity">
                        <button onclick="ubahJumlah(${item.id}, -1)">−</button>
                        <span>${item.jumlah}</span>
                        <button onclick="ubahJumlah(${item.id}, 1)">+</button>
                    </div>
                </div>

                <button class="delete-button"
    onclick="hapusDariKeranjang(${item.id})">
    Hapus
</button>
        `;
    }).join("");

    totalElement.textContent = formatRupiah(total);
}

function cariProduk() {
    const kata = document.getElementById("pencarian")
        .value.toLowerCase();

    const hasil = produk.filter(item =>
        item.nama.toLowerCase().includes(kata)
    );

    tampilkanProduk(hasil);
}

function simpanFavorit() {
    localStorage.setItem(
        "xshop_favorit",
        JSON.stringify(favorit)
    );
}

function toggleFavorit(id) {
    if (favorit.includes(id)) {
        favorit = favorit.filter(item => item !== id);
    } else {
        favorit.push(id);
    }

    simpanFavorit();

    tampilkanProduk();

    const modal = document.getElementById("modal-favorit");

    if (modal && modal.classList.contains("show")) {
        tampilkanFavorit();
    }
}

function buatModalFavorit() {
    if (document.getElementById("modal-favorit")) return;

    document.body.insertAdjacentHTML("beforeend", `
        <div id="modal-favorit" class="favorite-modal">
            <div class="favorite-content">
                <div class="favorite-header">
                    <h2>Produk Favorit ❤️</h2>
                    <button onclick="tutupFavorit()">✕</button>
                </div>

                <div id="isi-favorit"></div>
            </div>
        </div>
    `);
}

function bukaFavorit() {
    buatModalFavorit();

    document.getElementById("modal-favorit")
        .classList.add("show");

    tampilkanFavorit();
}

function tutupFavorit() {
    document.getElementById("modal-favorit")
        .classList.remove("show");
}

function tampilkanFavorit() {
    const isi = document.getElementById("isi-favorit");

    const daftarFavorit = produk.filter(item =>
        favorit.includes(item.id)
    );

    if (daftarFavorit.length === 0) {
        isi.innerHTML = `
            <div class="favorite-empty">
                <div>♡</div>
                <h3>Belum ada favorit</h3>
                <p>Produk yang kamu sukai akan muncul di sini.</p>
            </div>
        `;
        return;
    }

    isi.innerHTML = daftarFavorit.map(item => `
        <div class="favorite-item">
            <img src="${item.gambar}" alt="${item.nama}">

            <div class="favorite-info">
                <h3>${item.nama}</h3>
                <strong>${formatRupiah(item.harga)}</strong>

                <button onclick="detailProduk(${item.id}); tutupFavorit();">
                    Lihat Produk
                </button>
            </div>

            <button class="favorite-remove"
                onclick="toggleFavorit(${item.id})">
                ♥
            </button>
        </div>
    `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
    tampilkanProduk();
    updateKeranjang();
});

function bukaProfil() {
    const halaman = document.getElementById("halaman-profil");
    const utama = document.querySelector("main");

    utama.style.display = "none";
    halaman.style.display = "block";

    const nama = localStorage.getItem("xshop_nama") || "";

    document.getElementById("nama-profil").value = nama;
    document.getElementById("nama-tampilan-profil").textContent =
        nama || "Pengguna XShop";

    document.querySelector(".profil-btn-simpan").style.display = "block";

    document.getElementById("nama-akun-atas").textContent =
        nama || "Pengguna XShop";

    document.getElementById("hasil-profil").textContent = "";

    ubahNavigasi(3);
}


function simpanProfil() {
    const input = document.getElementById("nama-profil");
    const nama = input.value.trim();

    if (!nama) {
        alert("Masukkan nama terlebih dahulu.");
        return;
    }

    localStorage.setItem("xshop_nama", nama);

    document.getElementById("nama-tampilan-profil").textContent = nama;
    document.getElementById("nama-akun-atas").textContent = nama;
    document.getElementById("hasil-profil").textContent =
        "Profil berhasil disimpan!";

    document.querySelector(".profil-btn-simpan").style.display = "none";
}

function tutupProfil() {
    document.getElementById("modal-profil").style.display = "none";
}
function bukaCheckout() {
    if (keranjang.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    let total = keranjang.reduce(
        (sum, item) => sum + item.harga * item.jumlah, 0
    );

    let modal = document.createElement("div");
    modal.id = "modal-checkout";
    modal.className = "cart-modal show";

    modal.innerHTML = `
        <div class="cart-content">
            <div class="cart-header">
                <h2>Checkout</h2>
                <button onclick="tutupCheckout()">✕</button>
            </div>

            <h3>Ringkasan Pesanan</h3>
            <p>Total: <strong>${formatRupiah(total)}</strong></p>

            <label>Alamat Pengiriman</label>
            <textarea id="alamat-checkout"
                placeholder="Masukkan alamat lengkap"></textarea>

            <label>Metode Pembayaran</label>
            <select id="metode-checkout">
                <option value="COD">COD (Simulasi)</option>
                <option value="Transfer">Transfer (Simulasi)</option>
            </select>

            <button class="checkout-button"
                onclick="buatPesanan()">
                Buat Pesanan
            </button>
        </div>
    `;

    document.body.appendChild(modal);
}

function tutupCheckout() {
    document.getElementById("modal-checkout")?.remove();
}


function buatPesanan() {
    const alamat = document.getElementById("alamat-checkout").value.trim();

    if (!alamat) {
        alert("Alamat pengiriman harus diisi!");
        return;
    }

    if (keranjang.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    let riwayatPesanan = JSON.parse(
        localStorage.getItem("xshop_pesanan") || "[]"
    );

    const pesananBaru = {
        id: Date.now(),
        tanggal: new Date().toLocaleString("id-ID"),

        produk: keranjang.map(item => ({
            nama: item.nama,
            harga: item.harga,
            jumlah: item.jumlah,
            gambar: item.gambar
        })),

        alamat: alamat,
        metode: document.getElementById("metode-checkout").value,

        total: keranjang.reduce(
            (sum, item) => sum + item.harga * item.jumlah, 0
        ),

        status: "Menunggu"
    };

    riwayatPesanan.unshift(pesananBaru);

    localStorage.setItem(
        "xshop_pesanan",
        JSON.stringify(riwayatPesanan)
    );

    alert("Pesanan berhasil dibuat (simulasi)!");

    tutupCheckout();

    keranjang = [];
    simpanKeranjang();
    updateKeranjang();
    tampilkanKeranjang();
}

function bukaRiwayat() {
    document.getElementById("halaman-profil").style.display = "none";

    let modal = document.getElementById("modal-riwayat");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "modal-riwayat";
        modal.className = "cart-modal";

        modal.innerHTML = `
            <div class="cart-content">
                <div class="cart-header">
                    <h2>Riwayat Pesanan</h2>
                    <button onclick="tutupRiwayat()">✕</button>
                </div>
                <div id="isi-riwayat"></div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    modal.classList.add("show");
    tampilkanRiwayat();
}

function tutupRiwayat() {
    document.getElementById("modal-riwayat")
        .classList.remove("show");

    document.getElementById("halaman-profil")
        .style.display = "block";

    ubahNavigasi(3);
}

function tampilkanRiwayat() {
    const isi = document.getElementById("isi-riwayat");

    const pesanan = JSON.parse(
        localStorage.getItem("xshop_pesanan") || "[]"
    );

    if (pesanan.length === 0) {
        isi.innerHTML = `
            <div class="cart-empty">
                <h3>Belum Ada Pesanan</h3>
                <p>Pesanan kamu akan muncul di sini.</p>
            </div>
        `;
        return;
    }

    isi.innerHTML = pesanan.map(p => `
        <div class="riwayat-item">
            <h3>Pesanan #${p.id}</h3>
            <p>${p.tanggal}</p>
            <p>Total: <strong>${formatRupiah(p.total)}</strong></p>
            <p>Status:
    <span class="status-pesanan status-${p.status.toLowerCase()}">
        ${p.status}
    </span>
</p>
            <button onclick="detailRiwayat(${p.id})">
                Lihat Detail
            </button>
        </div>
    `).join("");
}
function detailRiwayat(id) {
    const pesanan = JSON.parse(
        localStorage.getItem("xshop_pesanan") || "[]"
    ).find(p => p.id === id);

    if (!pesanan) return;

    const daftarProduk = pesanan.produk.map(item => `
        <div class="detail-produk">
            <img
    src="${item.gambar || ''}"
    alt="${item.nama}"
    loading="eager"
    onerror="this.style.display='none'"
>

            <div class="detail-produk-info">
                <h4>${item.nama}</h4>
                <p>${formatRupiah(item.harga)}</p>
                <span>Jumlah: ${item.jumlah}</span>
            </div>

            <strong>
                ${formatRupiah(item.harga * item.jumlah)}
            </strong>
        </div>
    `).join("");

    const isi = document.getElementById("isi-riwayat");

    isi.innerHTML = `
        <div class="detail-pesanan">
            <h2>Detail Pesanan</h2>

            <div class="detail-nomor">
                <span>Nomor Pesanan</span>
                <strong>#${pesanan.id}</strong>
            </div>

            <p>Tanggal: ${pesanan.tanggal}</p>

            <hr>

            <h3>Produk Dipesan</h3>
            ${daftarProduk}

            <hr>

            <h3>Informasi Pengiriman</h3>
            <p>${pesanan.alamat}</p>

            <h3>Metode Pembayaran</h3>
            <p>${pesanan.metode}</p>

            <h3>Status Pesanan</h3>
            <span class="status-pesanan status-${pesanan.status.toLowerCase()}">
                ${pesanan.status}
            </span>

            <hr>

            <div class="detail-total">
                <span>Total Pembayaran</span>
                <strong>${formatRupiah(pesanan.total)}</strong>
            </div>

            <button onclick="tampilkanRiwayat()">
                Kembali ke Riwayat
            </button>
        </div>
    `;
}
function bukaFormProduk() {
    document.getElementById("modal-tambah-produk")?.remove();

    const modal = document.createElement("div");
    modal.className = "cart-modal show";
    modal.id = "modal-tambah-produk";

    modal.innerHTML = `
        <div class="cart-content form-produk-content">
            <div class="cart-header">
                <div>
                    <h2>Tambah Produk</h2>
                    <p class="form-subtitle">Lengkapi informasi produkmu</p>
                </div>
                <button onclick="tutupFormProduk()">✕</button>
            </div>

            <form id="form-produk" onsubmit="simpanProdukBaru(event)">

                <label>Nama Produk</label>
                <input type="text" id="nama-produk"
                    placeholder="Contoh: Sepatu Sport" required>

                <div class="form-row">
                    <div>
                        <label>Harga (Rp)</label>
                        <input type="number" id="harga-produk"
                            placeholder="150000" min="1" required>
                    </div>

                    <div>
                        <label>Stok</label>
                        <input type="number" id="stok-produk"
                            placeholder="20" min="0" required>
                    </div>
                </div>

                <label>Deskripsi Produk</label>
                <textarea id="deskripsi-produk"
                    placeholder="Jelaskan detail produk..."></textarea>

                <label>Foto Produk</label>
                <input type="file" id="gambar-produk"
                    accept="image/*" required>

                <button type="submit" class="btn-simpan-produk">
                    Simpan Produk
                </button>
            </form>
        </div>
    `;

    document.body.appendChild(modal);
}

function tutupFormProduk() {
    document.getElementById("modal-tambah-produk")?.remove();
}
function simpanProdukBaru(event) {
    event.preventDefault();

    const nama = document.getElementById("nama-produk").value.trim();
    const harga = Number(document.getElementById("harga-produk").value);
    const stok = Number(document.getElementById("stok-produk").value);
    const deskripsi = document.getElementById("deskripsi-produk").value.trim();
    const file = document.getElementById("gambar-produk").files[0];

    if (!nama || harga <= 0 || stok < 0 || !Number.isInteger(stok) || !file) {
        alert("Lengkapi semua data produk!");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar!");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        const gambar = new Image();

        gambar.onload = function() {
            const canvas = document.createElement("canvas");
            const batas = 800;

            let lebar = gambar.width;
            let tinggi = gambar.height;

            if (lebar > tinggi && lebar > batas) {
                tinggi *= batas / lebar;
                lebar = batas;
            } else if (tinggi > batas) {
                lebar *= batas / tinggi;
                tinggi = batas;
            }

            canvas.width = lebar;
            canvas.height = tinggi;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(gambar, 0, 0, lebar, tinggi);

            const gambarKompres = canvas.toDataURL("image/jpeg", 0.7);

            const produkBaru = {
    id: Date.now(),
    nama: nama,
    harga: harga,
    stok: stok,
    deskripsi: deskripsi,
    gambar: gambarKompres,
    tambahan: true
};

            const produkTambahan = JSON.parse(
                localStorage.getItem("xshop_produk") || "[]"
            );

            produkTambahan.push(produkBaru);

            try {
                localStorage.setItem(
                    "xshop_produk",
                    JSON.stringify(produkTambahan)
                );

                produk.push(produkBaru);

                tampilkanProduk();
                tutupFormProduk();

                tampilkanNotifikasi("Produk berhasil ditambahkan!");
            } catch (error) {
                tampilkanNotifikasi(
    "Penyimpanan penuh. Coba gunakan foto yang lebih kecil.",
    "error"
);
            }
        };

        gambar.onerror = function() {
            alert("Gambar gagal dibaca.");
        };

        gambar.src = e.target.result;
    };

    reader.readAsDataURL(file);
}
function hapusProduk(id) {
    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus produk ini?"
    );

    if (!konfirmasi) return;

    produk = produk.filter(item => item.id !== id);

    const produkTersimpan = produk.filter(item => item.tambahan === true);

    localStorage.setItem(
        "xshop_produk",
        JSON.stringify(produkTersimpan)
    );

    favorit = favorit.filter(item => item !== id);

    localStorage.setItem(
        "xshop_favorit",
        JSON.stringify(favorit)
    );

    tampilkanProduk();

    tampilkanNotifikasi("Produk berhasil dihapus!");
}
function tampilkanNotifikasi(pesan, tipe = "success") {
    document.getElementById("xshop-toast")?.remove();

    const toast = document.createElement("div");
    toast.id = "xshop-toast";
    toast.className = `xshop-toast`;

    const judul = tipe === "success" ? "Berhasil!" : "Gagal!";
const ikon = tipe === "success" ? "✓" : "!";

    toast.innerHTML = `
        <div class="toast-icon">${ikon}</div>

        <div class="toast-content">
            <strong>${judul}</strong>
            <p>${pesan}</p>
        </div>

        <button class="toast-close"
            onclick="this.parentElement.remove()">×</button>

        <div class="toast-progress"></div>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("toast-hide");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
  
function bukaHalaman(halaman) {
    const beranda = document.querySelector("main");
    const profil = document.getElementById("halaman-profil");

    beranda.style.display = halaman === "beranda" ? "block" : "none";
    profil.style.display = halaman === "profil" ? "block" : "none";

    document.getElementById("nav-beranda").classList.toggle(
        "active", halaman === "beranda"
    );

    document.getElementById("nav-profil").classList.toggle(
        "active", halaman === "profil"
    );

    if (halaman === "profil") {
        const nama = localStorage.getItem("xshop_nama") || "";

        document.getElementById("nama-profil").value = nama;
        document.getElementById("nama-tampilan-profil").textContent =
            nama || "Pengguna XShop";
    }

    window.scrollTo(0, 0);
}
function bukaBeranda() {
    document.querySelector("main").style.display = "block";
    document.getElementById("halaman-profil").style.display = "none";
  ubahNavigasi(0);
}
  function ubahNavigasi(index) {
    const menu = document.querySelectorAll(".bottom-nav a");

    menu.forEach((item, i) => {
        item.classList.toggle("active", i === index);
    });
  }
  console.log(
    "Produk tersimpan:",
    localStorage.getItem("xshop_produk")
);