
const gambarDefault = "/static/img/hero-jogja.png";

const fotoDestinasi = {
    "Malioboro": "jalan-malioboro.jpg",
    "Candi Prambanan": "prambanan.jpg",
    "Gembira Loka Zoo": "gembira-loka.jpg",
    "Taman Pintar Yogyakarta": "taman-pintar.jpg",
    "Taman Sari": "taman-sari.jpg",
    "The Palace of Yogyakarta (Keraton Yogyakarta)": "keraton.jpg",
    "Hutan Pinus Mangunan Dlingo": "hutan-pinus.jpg",
    "Candi Borobudur": "borobudur.jpg",
    "Heha Sky View": "heha.jpg",
    "Obelix Hills Sunset View": "obelix.jpg"
};

// Mengambil data dashboard dari Flask.
async function muatDashboard() {
    try {
        const response = await fetch("/api/dashboard");

        if (!response.ok) {
            throw new Error("Data dashboard gagal dimuat.");
        }

        const data = await response.json();

        // Memastikan data tersedia
        if (!Array.isArray(data.populer) || !Array.isArray(data.peta)) {
            throw new Error("Format data dashboard tidak sesuai.");
        }

        tampilkanDestinasi(data.populer);
        tampilkanPeta(data.peta);

        document.getElementById("pesanError").textContent = "";

    } catch (error) {
        console.error("Dashboard error:", error);

        document.getElementById("pesanError").textContent =
            "Data destinasi belum berhasil dimuat. Silakan refresh halaman.";
    }
}


// Menampilkan 10 destinasi populer dalam bentuk kartu ranking.
function tampilkanDestinasi(destinasi) {
    const container = document.getElementById("destinationList");
    container.innerHTML = "";

    destinasi.slice(0, 10).forEach((tempat, index) => {
        const kartu = document.createElement("article");
        kartu.className = "destination-card";

        const namaFile = fotoDestinasi[tempat.nama];
        const foto = namaFile
            ? `/static/img/${namaFile}`
            : gambarDefault;
        const peringkat = index + 1;

        const rating = Number(tempat.rating_tempat);
        const jumlahPenilaian = Number(tempat.jumlah_penilaian);

        kartu.innerHTML = `
            <div class="destination-image">
                <img
                    src="${escapeHTML(foto)}"
                    alt="${escapeHTML(tempat.nama)}"
                    loading="lazy"
                    onerror="this.onerror=null; this.src='${gambarDefault}'"
                >

                <span class="rank-badge ${peringkat === 1 ? "first" : ""}">
                    ${String(peringkat).padStart(2, "0")}
                </span>
            </div>

            <div class="destination-info">
                <span class="destination-category">
                    ${escapeHTML(tempat.kategori || "Destinasi Wisata")}
                </span>

                <h3>${escapeHTML(tempat.nama)}</h3>

                <div class="destination-meta">
                    <span class="destination-rating">
                        ★ ${Number.isFinite(rating) ? rating.toFixed(1) : "-"}
                    </span>

                    <span>
                        ${Number.isFinite(jumlahPenilaian)
                            ? jumlahPenilaian.toLocaleString("id-ID")
                            : "0"} penilaian
                    </span>
                </div>
            </div>
        `;

        container.appendChild(kartu);
    });
}


// Menghindari karakter HTML dari data masuk ke dalam markup.
function escapeHTML(nilai) {
    return String(nilai ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}


// Menampilkan peta persebaran wisata.
function tampilkanPeta(destinasi) {
    const elemenPeta = document.getElementById("map");

    if (!elemenPeta) {
        return;
    }

    // Hindari membuat peta berulang kali
    if (elemenPeta._leaflet_id) {
        return;
    }

    const peta = L.map("map").setView([-7.7956, 110.3695], 10);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(peta);

    destinasi.forEach(tempat => {
        const lat = Number(tempat.latitude);
        const lon = Number(tempat.longitude);

        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            return;
        }

        if (lat < -9 || lat > -6 || lon < 108 || lon > 112) {
            return;
        }

        const popup = `
            <b>${escapeHTML(tempat.nama)}</b><br>
            Kategori: ${escapeHTML(tempat.kategori)}<br>
            Rating: ${Number(tempat.rating_tempat).toFixed(1)}
        `;

        L.marker([lat, lon])
            .addTo(peta)
            .bindPopup(popup);
    });
}


// Jalankan setelah halaman selesai dimuat.
document.addEventListener("DOMContentLoaded", muatDashboard);
