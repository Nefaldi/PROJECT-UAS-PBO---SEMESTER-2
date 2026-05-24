// ==========================================================================
// PILAR 2 & 3: ABSTRAKSI & INHERITANCE - USER MANAGEMENT ROLE
// ==========================================================================
class User {
    constructor(displayNama, role) {
        this._displayNama = displayNama;
        this._role = role;
    }
    getNama() { return this._displayNama; }
    getRole() { return this._role; }
}

class Kasir extends User {
    constructor(username, displayNama) {
        super(displayNama, "Kasir");
        this._username = username;
    }
}

class Pelanggan extends User {
    constructor(nama) {
        super(nama, "Pelanggan");
        this._poin = 0;
    }
    getPoin() { return this._poin; }
    tambahPoin(p) { this._poin += p; }
    kurangiPoin(p) { this._poin -= p; }
}

// ==========================================================================
// PILAR 1: ENKAPSULASI - CENTRAL AUTHENTICATOR
// ==========================================================================
class Authenticator {
    constructor() {
        this._daftarKasir = [
            { user: "admin", pass: "12345", nama: "Arum (Admin)" },
            { user: "kasir1", pass: "palu2026", nama: "Siti (Kasir)" }
        ];
        this._daftarPelangganTerdaftar = []; // Menyimpan data poin pelanggan agar tidak hilang saat logout
        this._sessionUser = null;
    }

    loginPelanggan(nama) {
        if(!nama.trim()) return false;
        
        let pelanggan = this._daftarPelangganTerdaftar.find(p => p.getNama().toLowerCase() === nama.toLowerCase());
        if(!pelanggan) {
            pelanggan = new Pelanggan(nama);
            this._daftarPelangganTerdaftar.push(pelanggan);
        }
        this._sessionUser = pelanggan;
        return true;
    }

    loginKasir(username, password) {
        const akun = this._daftarKasir.find(k => k.user === username && k.pass === password);
        if (akun) {
            this._sessionUser = new Kasir(akun.user, akun.nama);
            return true;
        }
        return false;
    }

    logout() { this._sessionUser = null; }
    getCurrentUser() { return this._sessionUser; }
}

const authSystem = new Authenticator();

// ==========================================================================
// PILAR 2 & 4: ABSTRAKSI & POLIMORFISME - METODE BAYAR
// ==========================================================================
class MetodeBayar {
    nama() { return ""; }
    hitung(subtotal) { return subtotal; }
    info(subtotal) { return "Biaya tambahan: Tidak ada"; }
}

class Tunai extends MetodeBayar {
    nama() { return "Tunai"; }
    hitung(subtotal) { return subtotal; }
    info(subtotal) { return "  Biaya tambahan : Tidak ada"; }
}

class QRIS extends MetodeBayar {
    nama() { return "QRIS"; }
    hitung(subtotal) { return subtotal * 1.007; }
    info(subtotal) { return `  Biaya QRIS 0.7%: Rp ${Math.floor(subtotal * 0.007)}`; }
}

class Debit extends MetodeBayar {
    nama() { return "Debit"; }
    hitung(subtotal) { return subtotal * 1.005; }
    info(subtotal) { return `  Biaya Debit 0.5%: Rp ${Math.floor(subtotal * 0.005)}`; }
}

function buatMetode(pilihan) {
    switch(pilihan) {
        case "2": return new QRIS();
        case "3": return new Debit();
        default: return new Tunai();
    }
}

// ==========================================================================
// BUSINESS OBJECT: PRODUK, MAKANAN, MINUMAN
// ==========================================================================
class Produk {
    constructor(nama, harga, stok, kategori) {
        this._nama = nama;
        this._harga = harga;
        this._stok = stok;
        this._kategori = kategori;
    }
    getNama() { return this._nama; }
    getHarga() { return this._harga; }
    getStok() { return this._stok; }
    getKategori() { return this._kategori; }
    kurangiStok(jumlah) {
        if(this._stok >= jumlah) { this._stok -= jumlah; return true; }
        return false;
    }
    hitungHarga(jumlah) { return 0; }
    infoPajak() { return ""; }
}

class KelasMakanan extends Produk {
    constructor(nama, harga, stok) { super(nama, harga, stok, "Makanan"); }
    hitungHarga(jumlah) { return this.getHarga() * jumlah * 1.10; } // PPN 10%
    infoPajak() { return "PPN 10%"; }
}

class KelasMinuman extends Produk {
    constructor(nama, harga, stok) { super(nama, harga, stok, "Minuman"); }
    hitungHarga(jumlah) { return this.getHarga() * jumlah * 1.05; } // Pajak 5%
    infoPajak() { return "Pajak 5%"; }
}

// ==========================================================================
// SYSTEM GLOBAL STATES
// ==========================================================================
let menu = [
    new KelasMakanan("Kaledo", 50000, 10),
    new KelasMakanan("Uta Dada", 30000, 15),
    new KelasMakanan("Duo Shole", 15000, 20),
    new KelasMakanan("Pallu Butung", 20000, 12),
    new KelasMinuman("Es Teh Manis", 5000, 30),
    new KelasMinuman("Es Jeruk", 7000, 25),
    new KelasMinuman("Air Mineral", 3000, 50)
];

let keranjang = [];
let riwayatTransKasir = [];

function toggleLoginFields() {
    const role = document.getElementById("loginRole").value;
    const labelUser = document.getElementById("labelUser");
    const usernameInput = document.getElementById("username");
    const passwordField = document.getElementById("passwordField");

    if (role === "kasir") {
        labelUser.innerText = "Username Kasir:";
        usernameInput.placeholder = "Masukkan username kasir";
        passwordField.style.display = "block";
    } else {
        labelUser.innerText = "Nama Pelanggan:";
        usernameInput.placeholder = "Masukkan nama Anda";
        passwordField.style.display = "none";
    }
}

function prosesLogin() {
    const role = document.getElementById("loginRole").value;
    const userIn = document.getElementById("username").value;
    const passIn = document.getElementById("password").value;
    const errorMsg = document.getElementById("loginError");
    
    let sukses = false;
    if (role === "kasir") {
        sukses = authSystem.loginKasir(userIn, passIn);
    } else {
        sukses = authSystem.loginPelanggan(userIn);
    }

    if (sukses) {
        errorMsg.style.display = "none";
        document.getElementById("loginContainer").style.display = "none";
        document.getElementById("appContainer").style.display = "block";
        
        adjustInterfaceByRole();
        
        document.getElementById("username").value = "";
        document.getElementById("password").value = "";
    } else {
        errorMsg.style.display = "block";
    }
}

function adjustInterfaceByRole() {
    const user = authSystem.getCurrentUser();
    document.getElementById("namaUserAktif").innerText = user.getNama();
    document.getElementById("roleUserAktif").innerText = user.getRole();

    const crmSection = document.getElementById("crmSection");
    const riwayatCard = document.getElementById("riwayatCard");
    const sideWorkspace = document.getElementById("sideWorkspace");

    if (user.getRole() === "Kasir") {
        crmSection.style.display = "none";
        riwayatCard.style.display = "block";
        sideWorkspace.style.display = "none"; 
        document.getElementsByClassName("main-layout")[0].style.gridTemplateColumns = "1fr";
    } else {
        crmSection.style.display = "flex";
        riwayatCard.style.display = "none";
        sideWorkspace.style.display = "block";
        document.getElementsByClassName("main-layout")[0].style.gridTemplateColumns = "1.2fr 0.8fr";
        
        document.getElementById("displayNamaPelanggan").innerText = user.getNama();
        document.getElementById("displayPoin").innerText = user.getPoin();
        
        keranjang = []; 
        document.getElementById("strukContainer").innerHTML = "";
        renderKeranjang();
    }
    renderMenu();
    renderRiwayat();
}

function prosesLogout() {
    authSystem.logout();
    document.getElementById("appContainer").style.display = "none";
    document.getElementById("loginContainer").style.display = "block";
}

function renderMenu() {
    const container = document.getElementById("menuContainer");
    if (!container) return;
    container.innerHTML = "";
    
    const isKasir = (authSystem.getCurrentUser().getRole() === "Kasir");

    menu.forEach((item, index) => {
        const itemDiv = document.createElement("div");
        itemDiv.className = `menu-item ${item.getKategori().toLowerCase()}`;
        itemDiv.innerHTML = `
            <div>
                <span class="badge">${item.getKategori()}</span>
                <div style="font-weight: bold; margin: 5px 0;">${item.getNama()}</div>
                <div style="color: #555;">Rp ${item.getHarga().toLocaleString()}</div>
                <div style="font-size: 12px; color: #888; margin-top:4px;">
                    Stok: ${item.getStok()} | <small>${item.infoPajak()}</small>
                </div>
            </div>
            ${isKasir ? '' : `
            <button onclick="tambahKeKeranjang(${index})" style="margin-top:10px; font-size:12px;" ${item.getStok() <= 0 ? 'disabled' : ''}>
                ${item.getStok() <= 0 ? 'Habis' : 'Tambah'}
            </button>`}
        `;
        container.appendChild(itemDiv);
    });
}

function tambahKeKeranjang(index) {
    const produk = menu[index];
    if(produk.getStok() <= 0) return;

    produk.kurangiStok(1);
    
    const itemDiCart = keranjang.find(i => i.nama === produk.getNama());
    if(itemDiCart) {
        itemDiCart.jumlah += 1;
        itemDiCart.subtotal = produk.hitungHarga(itemDiCart.jumlah);
    } else {
        keranjang.push({
            nama: produk.getNama(),
            jumlah: 1,
            subtotal: produk.hitungHarga(1)
        });
    }
    renderMenu();
    renderKeranjang();
}

function renderKeranjang() {
    const container = document.getElementById("keranjangContainer");
    const actionSection = document.getElementById("cartActionSection");
    const poinOffer = document.getElementById("poinOffer");
    const user = authSystem.getCurrentUser();

    if(keranjang.length === 0 || user.getRole() !== "Pelanggan") {
        container.innerHTML = "Keranjang kosong.";
        actionSection.style.display = "none";
        return;
    }

    container.innerHTML = "";
    let total = 0;

    keranjang.forEach(item => {
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `<div><strong>${item.nama}</strong> <small>x${item.jumlah}</small></div><div>Rp ${Math.floor(item.subtotal).toLocaleString()}</div>`;
        total += item.subtotal;
        container.appendChild(div);
    });

    const totalDiv = document.createElement("div");
    totalDiv.style.cssText = "margin-top: 15px; font-weight: bold; text-align: right;";
    totalDiv.innerHTML = `Subtotal: Rp ${Math.floor(total).toLocaleString()}`;
    container.appendChild(totalDiv);

    if (user.getPoin() >= 10) {
        poinOffer.innerHTML = `<input type="checkbox" id="usePoinCheck"> <label for="usePoinCheck">Gunakan 10 Poin (Diskon Rp 5.000)</label>`;
    } else {
        poinOffer.innerHTML = `<small style="color:#888">Kumpulkan 10 poin untuk diskon Rp 5.000</small>`;
    }
    actionSection.style.display = "block";
}

function checkout() {
    const user = authSystem.getCurrentUser();
    if(keranjang.length === 0 || user.getRole() !== "Pelanggan") return;

    let subtotal = keranjang.reduce((acc, item) => acc + item.subtotal, 0);
    let diskon = 0;

    const usePoinCheck = document.getElementById("usePoinCheck");
    if(usePoinCheck && usePoinCheck.checked) {
        user.kurangiPoin(10);
        diskon = 5000;
        subtotal -= diskon;
    }

    const tipeMetode = document.getElementById("selectMetode").value;
    const metode = buatMetode(tipeMetode);
    let totalBayar = metode.hitung(subtotal);

    let strukTeks = `==========================================\n`;
    strukTeks += `         STRUK PEMBAYARAN\n`;
    strukTeks += `==========================================\n`;
    strukTeks += `Pelanggan: ${user.getNama()}\n`;
    keranjang.forEach(item => {
        strukTeks += `  ${item.nama} x${item.jumlah} = Rp ${Math.floor(item.subtotal).toLocaleString()}\n`;
    });
    strukTeks += `------------------------------------------\n`;
    if(diskon > 0) strukTeks += `  Diskon Poin: -Rp ${diskon.toLocaleString()}\n`;
    strukTeks += `${metode.info(subtotal + diskon)}\n`;
    strukTeks += `  TOTAL BAYAR: Rp ${Math.floor(totalBayar).toLocaleString()}\n`;
    strukTeks += `==========================================\n`;
    strukTeks += `Terima kasih, ${user.getNama()}!\n`;

    document.getElementById("strukContainer").innerHTML = `
        <div class="card">
            <h2>Struk Terakhir</h2>
            <div class="struk">${strukTeks}</div>
        </div>
    `;

    let poinBaru = Math.floor(totalBayar / 10000);
    if(poinBaru > 0) {
        user.tambahPoin(poinBaru);
        alert(`Transaksi Berhasil! Anda mendapatkan tambahan +${poinBaru} poin.`);
    }
    document.getElementById("displayPoin").innerText = user.getPoin();

    riwayatTransKasir.push({
        pelanggan: user.getNama(),
        metode: metode.nama(),
        items: [...keranjang],
        total: totalBayar
    });

    keranjang = [];
    renderKeranjang();
}

function renderRiwayat() {
    const container = document.getElementById("riwayatContainer");
    if(!container) return;
    if(riwayatTransKasir.length === 0) {
        container.innerHTML = "Belum ada transaksi di warung.";
        return;
    }

    container.innerHTML = "";
    riwayatTransKasir.forEach((riw, idx) => {
        const div = document.createElement("div");
        div.className = "history-item";
        let itemTeks = riw.items.map(i => `${i.nama} (x${i.jumlah})`).join(", ");
        div.innerHTML = `
            <div style="width: 100%; display: flex; justify-content: space-between; font-size:13px;">
                <strong>[#${idx+1}] ${riw.pelanggan} via ${riw.metode}</strong>
                <span style="color:var(--accent); font-weight:bold;">Rp ${Math.floor(riw.total).toLocaleString()}</span>
            </div>
            <div style="font-size: 12px; color: #666; margin-top: 3px;">${itemTeks}</div>
        `;
        container.appendChild(div);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    toggleLoginFields();
});