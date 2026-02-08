

const Auth = {
    check: () => {
        const user = localStorage.getItem('currentUser');
        if (user) {
            document.getElementById('login-page').classList.add('hidden');
            document.getElementById('main-layout').classList.remove('hidden');
            return true;
        } else {
            document.getElementById('login-page').classList.remove('hidden');
            document.getElementById('main-layout').classList.add('hidden');
            return false;
        }
    },
    
    login: (e) => {
        e.preventDefault();
        const u = document.getElementById('username').value;
        const p = document.getElementById('password').value;
        
        const settings = db.getSettings();
        if (u === settings.username && p === settings.password) {
            localStorage.setItem('currentUser', JSON.stringify({ name: 'Admin', role: 'Manager' }));
            Auth.check();
            router.navigate('dashboard');
            Toast.show('Login berhasil! Selamat datang.');
        } else {
            Toast.show('Username atau Password salah!', 'error');
        }
    },
    
    logout: () => {
        if(confirm('Yakin ingin keluar dari sistem?')) {
            localStorage.removeItem('currentUser');
            Auth.check();
            document.getElementById('username').value = '';
            document.getElementById('password').value = '';
            Toast.show('Berhasil logout');
        }
    }
};

const router = {
    currentPage: 'dashboard',
    
    navigate: function(page) {
        this.currentPage = page;
        this.render();
        this.updateNav();
    },

    updateNav: function() {
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.remove('bg-gray-100', 'text-orange-600');
            el.classList.add('text-gray-600');
        });
        const activeBtn = document.getElementById(`nav-${this.currentPage}`);
        if (activeBtn) {
            activeBtn.classList.add('bg-gray-100', 'text-orange-600');
            activeBtn.classList.remove('text-gray-600');
        }
    },

    render: function() {
        const root = document.getElementById('app-root');
        const title = document.getElementById('page-title');
        
        switch(this.currentPage) {
            case 'dashboard':
                title.innerText = 'Dashboard Overview';
                root.innerHTML = Pages.dashboard();
                this.initDashboardChart();
                break;
            case 'orders':
                title.innerText = 'Manajemen Pesanan Khusus';
                root.innerHTML = Pages.orders();
                break;
            case 'inventory':
                title.innerText = 'Manajemen Stok Bahan Baku';
                root.innerHTML = Pages.inventory();
                break;
            case 'products':
                title.innerText = 'Daftar Produk Roti';
                root.innerHTML = Pages.products();
                break;
            case 'production':
                title.innerText = 'Jadwal & Status Produksi';
                root.innerHTML = Pages.production();
                break;
            case 'finance':
                title.innerText = 'Laporan Keuangan';
                root.innerHTML = Pages.finance();
                break;
            case 'employees':
                title.innerText = 'Manajemen Pegawai';
                root.innerHTML = Pages.employees();
                break;
            case 'attendance':
                title.innerText = 'Absensi Harian';
                root.innerHTML = Pages.attendance();
                break;
            case 'customers':
                title.innerText = 'Database Pelanggan';
                root.innerHTML = Pages.customers();
                break;
            default:
                root.innerHTML = '<p>Page not found</p>';
        }
        lucide.createIcons();
    },

    initDashboardChart: function() {
        const ctx = document.getElementById('salesChart');
        if (!ctx) return;

        const transactions = db.getAll('finance') || [];
        const incomeTransactions = transactions.filter(t => t.type === 'income');
        
        // Group income by date (last 7 days)
        const days = 7;
        const labels = [];
        const data = [];
        
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString('id-ID');
            labels.push(dateStr);
            
            // Filter income for this day
            const dayIncome = incomeTransactions.filter(s => new Date(s.date).toDateString() === d.toDateString())
                                  .reduce((sum, s) => sum + s.amount, 0);
            data.push(dayIncome);
        }

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Pemasukan (Rp)',
                    data: data,
                    borderColor: '#ea580c',
                    backgroundColor: 'rgba(234, 88, 12, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
};

const Pages = {
    dashboard: () => {
        const inventory = db.getAll('inventory');
        const production = db.getAll('production');
        
        const lowStock = inventory.filter(i => i.quantity <= i.minStock).length;
        const activeProduction = production.filter(p => p.status !== 'Completed').length;
        const completedProduction = production.filter(p => p.status === 'Completed').length;

        return `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <!-- Card 1 -->
                <div class="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-2xl shadow-lg text-white">
                    <div class="flex items-center justify-between mb-4">
                        <div class="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                            <i data-lucide="alert-triangle" class="text-white"></i>
                        </div>
                        <span class="text-xs font-bold text-orange-100 uppercase tracking-wider">Perlu Perhatian</span>
                    </div>
                    <h3 class="text-3xl font-bold mb-1">${lowStock} Item</h3>
                    <p class="text-sm text-orange-100">Stok menipis</p>
                </div>

                <!-- Card 2 -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div class="flex items-center justify-between mb-4">
                        <div class="p-2 bg-blue-100 rounded-xl text-blue-600">
                            <i data-lucide="loader"></i>
                        </div>
                        <span class="text-xs font-bold text-gray-400 uppercase tracking-wider">Sedang Berjalan</span>
                    </div>
                    <h3 class="text-3xl font-bold text-gray-800 mb-1">${activeProduction} Batch</h3>
                    <p class="text-sm text-gray-500">Produksi aktif</p>
                </div>

                <!-- Card 3 -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div class="flex items-center justify-between mb-4">
                        <div class="p-2 bg-green-100 rounded-xl text-green-600">
                            <i data-lucide="check-circle"></i>
                        </div>
                        <span class="text-xs font-bold text-gray-400 uppercase tracking-wider">Selesai</span>
                    </div>
                    <h3 class="text-3xl font-bold text-gray-800 mb-1">${completedProduction} Batch</h3>
                    <p class="text-sm text-gray-500">Total produksi selesai</p>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <!-- Chart Section -->
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 class="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <i data-lucide="bar-chart-3" class="w-5 h-5 text-orange-500"></i>
                        Tren Pemasukan (7 Hari Terakhir)
                    </h3>
                    <div class="h-64">
                        <canvas id="salesChart"></canvas>
                    </div>
                </div>

                <!-- Recent Activity -->
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 class="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <i data-lucide="activity" class="w-5 h-5 text-orange-500"></i>
                        Aktivitas Produksi Terbaru
                    </h3>
                    <div class="space-y-4">
                        ${production.slice(0, 5).map(p => {
                            const product = db.getById('products', p.productId);
                            return `
                            <div class="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 hover:bg-orange-50 transition-colors">
                                <div class="flex items-center gap-4">
                                    <div class="w-10 h-10 rounded-full flex items-center justify-center ${p.status === 'Completed' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}">
                                        <i data-lucide="${p.status === 'Completed' ? 'check' : 'clock'}" class="w-5 h-5"></i>
                                    </div>
                                    <div>
                                        <p class="text-sm font-bold text-gray-800">${product ? product.name : 'Unknown'}</p>
                                        <p class="text-xs text-gray-500">${new Date(p.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <span class="px-3 py-1 rounded-full text-xs font-bold ${p.status === 'Completed' ? 'bg-green-200 text-green-800' : 'bg-blue-200 text-blue-800'}">
                                    ${p.status}
                                </span>
                            </div>
                            `
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    },

    // Exporter Utility
    exportData: (type) => {
        let csvContent = "data:text/csv;charset=utf-8,";
        let filename = "";

        if (type === 'orders') {
            const orders = db.getAll('orders');
            if(orders.length === 0) { Toast.show('Data kosong', 'error'); return; }
            
            // Header
            csvContent += "ID Pesanan,Tanggal,Pelanggan,Kontak,Detail Item,Total (Rp),Status,Catatan\n";
            
            // Rows
            orders.forEach(row => {
                const itemsStr = row.items.map(i => {
                    const p = db.getById('products', i.productId);
                    return `${p ? p.name : 'Unknown'} (${i.quantity}x)`;
                }).join('; ');
                
                const line = [
                    row.id,
                    new Date(row.date).toLocaleDateString(),
                    `"${row.customerName}"`,
                    `"${row.contact}"`,
                    `"${itemsStr}"`,
                    row.total,
                    row.status,
                    `"${row.notes || ''}"`
                ].join(",");
                csvContent += line + "\n";
            });
            filename = `Laporan_Pesanan_${new Date().toISOString().slice(0,10)}.csv`;
        } 
        else if (type === 'finance') {
            const finance = db.getAll('finance');
            if(finance.length === 0) { Toast.show('Data kosong', 'error'); return; }

            // Header
            csvContent += "ID Transaksi,Tanggal,Keterangan,Kategori,Tipe,Jumlah (Rp)\n";
            
            // Rows
            finance.forEach(row => {
                const line = [
                    row.id,
                    new Date(row.date).toLocaleDateString(),
                    `"${row.description}"`,
                    row.category || '-',
                    row.type,
                    row.amount
                ].join(",");
                csvContent += line + "\n";
            });
            filename = `Laporan_Keuangan_${new Date().toISOString().slice(0,10)}.csv`;
        }
        else if (type === 'inventory') {
            const inventory = db.getAll('inventory');
            if(inventory.length === 0) { Toast.show('Data kosong', 'error'); return; }

            // Header
            csvContent += "ID,Nama Bahan,Stok Saat Ini,Unit,Min Stok\n";
            
            // Rows
            inventory.forEach(row => {
                const line = [
                    row.id,
                    `"${row.name}"`,
                    row.quantity,
                    row.unit,
                    row.minStock
                ].join(",");
                csvContent += line + "\n";
            });
            filename = `Laporan_Stok_${new Date().toISOString().slice(0,10)}.csv`;
        }

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        Toast.show(`Berhasil mengunduh ${filename}`);
    },

    orders: () => {
        const orders = db.getAll('orders') || [];
        return `
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h3 class="text-lg font-bold text-gray-800">Daftar Pesanan Masuk</h3>
                        <p class="text-sm text-gray-500">Kelola pesanan khusus dan status pengerjaan</p>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="Pages.exportData('orders')" class="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all shadow-sm">
                            <i data-lucide="download" class="w-4 h-4"></i> Export CSV
                        </button>
                        <button onclick="Actions.openAddOrderModal()" class="bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                            <i data-lucide="plus-circle" class="w-4 h-4"></i> Pesanan Baru
                        </button>
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-sm text-left text-gray-500">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-100/80">
                            <tr>
                                <th class="px-6 py-4 rounded-tl-lg">ID Pesanan</th>
                                <th class="px-6 py-4">Pelanggan</th>
                                <th class="px-6 py-4">Detail Item</th>
                                <th class="px-6 py-4">Total</th>
                                <th class="px-6 py-4">Tenggat</th>
                                <th class="px-6 py-4">Status Order</th>
                                <th class="px-6 py-4">Pengiriman</th>
                                <th class="px-6 py-4 rounded-tr-lg">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100">
                            ${orders.length === 0 ? '<tr><td colspan="7" class="px-6 py-8 text-center text-gray-400 italic">Belum ada pesanan aktif</td></tr>' : 
                            orders.map(order => {
                                const itemDetails = order.items.map(i => {
                                    const p = db.getById('products', i.productId);
                                    return `${p ? p.name : 'Unknown'} (${i.quantity}x)`;
                                }).join(', ');
                                
                                let statusColor = 'bg-gray-100 text-gray-600';
                                if(order.status === 'In Progress') statusColor = 'bg-blue-100 text-blue-600';
                                if(order.status === 'Ready') statusColor = 'bg-orange-100 text-orange-600';
                                if(order.status === 'Completed') statusColor = 'bg-green-100 text-green-600';

                                return `
                                <tr class="bg-white hover:bg-orange-50/30 transition-colors group">
                                    <td class="px-6 py-4 font-mono text-xs text-gray-400">#${order.id.split('_')[1]}</td>
                                    <td class="px-6 py-4">
                                        <p class="font-bold text-gray-900">${order.customerName}</p>
                                        <p class="text-xs text-gray-500">${order.contact}</p>
                                    </td>
                                    <td class="px-6 py-4 text-gray-700">${itemDetails}</td>
                                    <td class="px-6 py-4 font-bold text-orange-600">Rp ${order.total.toLocaleString()}</td>
                                    <td class="px-6 py-4 text-gray-600 flex items-center gap-2">
                                        <i data-lucide="calendar" class="w-3 h-3"></i>
                                        ${new Date(order.date).toLocaleDateString()}
                                    </td>
                                    <td class="px-6 py-4">
                                        <span class="px-3 py-1 rounded-full text-xs font-bold ${statusColor} border border-opacity-20 shadow-sm">
                                            ${order.status}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4">
                                        <span class="px-2 py-1 rounded-full text-xs font-bold ${
                                            order.deliveryStatus === 'Delivered' ? 'bg-green-100 text-green-600' :
                                            order.deliveryStatus === 'Shipping' ? 'bg-blue-100 text-blue-600' :
                                            order.deliveryStatus === 'Ready' ? 'bg-orange-100 text-orange-600' :
                                            'bg-gray-100 text-gray-600'
                                        }">
                                            ${
                                                order.deliveryStatus === 'Delivered' ? 'Sampai' :
                                                order.deliveryStatus === 'Shipping' ? 'Dikirim' :
                                                order.deliveryStatus === 'Ready' ? 'Siap' :
                                                'Menunggu'
                                            }
                                        </span>
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onclick="Actions.openUpdateDeliveryStatusModal('${order.id}')" title="Update Pengiriman" class="p-1.5 text-orange-600 hover:bg-orange-100 rounded-lg transition-colors">
                                                <i data-lucide="truck" class="w-4 h-4"></i>
                                            </button>
                                            <button onclick="Actions.printDeliveryNote('${order.id}')" title="Surat Jalan" class="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                                                <i data-lucide="file-text" class="w-4 h-4"></i>
                                            </button>
                                            ${order.status !== 'Completed' ? `
                                            <button onclick="Actions.updateOrderStatus('${order.id}', 'Completed')" title="Selesai" class="p-1.5 text-green-600 hover:bg-green-100 rounded-lg transition-colors">
                                                <i data-lucide="check" class="w-4 h-4"></i>
                                            </button>
                                            <button onclick="Actions.updateOrderStatus('${order.id}', 'In Progress')" title="Proses" class="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors">
                                                <i data-lucide="loader" class="w-4 h-4"></i>
                                            </button>
                                            ` : ''}
                                            <button onclick="Actions.printReceipt('${order.id}')" title="Cetak Struk" class="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                                                <i data-lucide="printer" class="w-4 h-4"></i>
                                            </button>
                                            <button onclick="Actions.openEditOrderModal('${order.id}')" title="Edit Pesanan" class="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors">
                                                <i data-lucide="edit-2" class="w-4 h-4"></i>
                                            </button>
                                            <button onclick="Actions.deleteOrder('${order.id}')" title="Hapus" class="p-1.5 text-red-600 hover:bg-red-100 rounded-lg transition-colors">
                                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    inventory: () => {
        const inventory = db.getAll('inventory');
        return `
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 class="text-lg font-semibold">Daftar Bahan Baku</h3>
                    <div class="flex gap-2">
                        <button onclick="Pages.exportData('inventory')" class="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                            <i data-lucide="download" class="w-4 h-4"></i> Export
                        </button>
                        <button onclick="Actions.openAddInventoryModal()" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                            <i data-lucide="plus" class="w-4 h-4"></i> Tambah Stok
                        </button>
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-sm text-left text-gray-500">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th class="px-6 py-3">Nama Bahan</th>
                                <th class="px-6 py-3">Stok Saat Ini</th>
                                <th class="px-6 py-3">Min. Stok</th>
                                <th class="px-6 py-3">Unit</th>
                                <th class="px-6 py-3">Status</th>
                                <th class="px-6 py-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${inventory.map(item => `
                                <tr class="bg-white border-b hover:bg-gray-50">
                                    <td class="px-6 py-4 font-medium text-gray-900">${item.name}</td>
                                    <td class="px-6 py-4">${Math.floor(item.quantity)}</td>
                                    <td class="px-6 py-4">${item.minStock}</td>
                                    <td class="px-6 py-4">${item.unit}</td>
                                    <td class="px-6 py-4">
                                        ${item.quantity <= item.minStock 
                                            ? '<span class="px-2 py-1 bg-red-100 text-red-600 rounded-full text-xs font-bold">Low Stock</span>' 
                                            : '<span class="px-2 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">OK</span>'}
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="flex gap-2">
                                            <button onclick="Actions.openRestockModal('${item.id}')" title="Tambah Stok" class="text-green-600 hover:text-green-800 font-medium text-xs border border-green-600 px-2 py-1 rounded hover:bg-green-50 transition-colors flex items-center gap-1">
                                                <i data-lucide="plus-circle" class="w-3 h-3"></i>
                                            </button>
                                            <button onclick="Actions.openUsageModal('${item.id}')" title="Catat Pemakaian" class="text-orange-600 hover:text-orange-800 font-medium text-xs border border-orange-600 px-2 py-1 rounded hover:bg-orange-50 transition-colors flex items-center gap-1">
                                                <i data-lucide="minus-circle" class="w-3 h-3"></i>
                                            </button>
                                            <div class="w-px h-4 bg-gray-300 mx-1"></div>
                                            <button onclick="Actions.openEditInventoryModal('${item.id}')" class="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors">
                                                Edit
                                            </button>
                                            <button onclick="Actions.deleteInventoryItem('${item.id}')" class="text-red-600 hover:text-red-800 font-medium text-xs border border-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors">
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    products: () => {
        const products = db.getAll('products');
        return `
            <div class="mb-6 flex justify-between items-center">
                <h3 class="text-lg font-semibold">Daftar Produk</h3>
                <button onclick="Actions.openAddProductModal()" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                    <i data-lucide="plus" class="w-4 h-4"></i> Produk Baru
                </button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${products.map(prod => `
                    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
                        <div class="flex justify-between items-start mb-4">
                            <div class="p-3 bg-orange-50 rounded-lg text-orange-600">
                                <i data-lucide="croissant"></i>
                            </div>
                            <div class="flex flex-col items-end gap-2">
                                <span class="text-sm font-bold text-gray-900">Rp ${prod.price.toLocaleString()}</span>
                                <div class="flex gap-2">
                                    <button onclick="Actions.openManageRecipeModal('${prod.id}')" class="text-emerald-600 hover:text-emerald-800 text-xs font-medium hover:underline flex items-center gap-1">
                                        <i data-lucide="scroll-text" class="w-3 h-3"></i> Resep
                                    </button>
                                    <button onclick="Actions.openEditProductModal('${prod.id}')" class="text-blue-600 hover:text-blue-800 text-xs font-medium hover:underline flex items-center gap-1">
                                        <i data-lucide="edit-2" class="w-3 h-3"></i> Edit
                                    </button>
                                    <button onclick="Actions.deleteProduct('${prod.id}')" class="text-red-600 hover:text-red-800 text-xs font-medium hover:underline flex items-center gap-1">
                                        <i data-lucide="trash-2" class="w-3 h-3"></i> Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                        <h3 class="text-lg font-bold text-gray-900 mb-2">${prod.name}</h3>
                            <div class="flex items-center gap-2 mb-3">
                                <span class="bg-orange-100 text-orange-800 text-xs font-bold px-2 py-1 rounded-full">
                                    Stok: ${prod.stock || 0}
                                </span>
                                ${prod.recipe && prod.recipe.length > 0 ? 
                                    `<span class="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                                        <i data-lucide="check" class="w-3 h-3"></i> Resep Aktif
                                    </span>` : ''
                                }
                            </div>
                        </div>
                `).join('')}
            </div>
        `;
    },

    production: () => {
        const production = db.getAll('production');
        
        return `
            <div class="grid grid-cols-1 gap-8">
                <!-- Production Schedule -->
                <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 class="text-lg font-semibold">Jadwal Produksi</h3>
                        <button onclick="Actions.openAddProductionModal()" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                            <i data-lucide="plus" class="w-4 h-4"></i> Produksi Baru
                        </button>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-sm text-left text-gray-500">
                            <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th class="px-6 py-3">Tanggal</th>
                                    <th class="px-6 py-3">Produk</th>
                                    <th class="px-6 py-3">Jumlah (Batch)</th>
                                    <th class="px-6 py-3">Status</th>
                                    <th class="px-6 py-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${production.map(run => {
                                    const prod = db.getById('products', run.productId);
                                    const yieldVal = prod ? (prod.yield || 1) : 1;
                                    const estimated = run.quantity * yieldVal;
                                    
                                    return `
                                    <tr class="bg-white border-b hover:bg-gray-50">
                                        <td class="px-6 py-4">${new Date(run.date).toLocaleDateString()}</td>
                                        <td class="px-6 py-4 font-medium text-gray-900">${prod ? prod.name : 'Unknown'}</td>
                                        <td class="px-6 py-4">
                                            <div>${run.quantity} Batch</div>
                                            <div class="text-xs text-gray-400">Est. ${estimated} Unit</div>
                                        </td>
                                        <td class="px-6 py-4">
                                            <span class="px-2 py-1 rounded-full text-xs font-bold ${
                                                run.status === 'Completed' ? 'bg-green-100 text-green-600' : 
                                                run.status === 'Planned' ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-600'
                                            }">${run.status}</span>
                                        </td>
                                        <td class="px-6 py-4">
                                            <div class="flex gap-2">
                                                ${run.status !== 'Completed' ? `
                                                    <button onclick="Actions.completeProduction('${run.id}')" class="text-green-600 hover:text-green-800 font-medium text-xs border border-green-600 px-2 py-1 rounded hover:bg-green-50 transition-colors">
                                                        Selesaikan
                                                    </button>
                                                ` : ''}
                                                <button onclick="Actions.deleteProduction('${run.id}')" class="text-red-600 hover:text-red-800 font-medium text-xs border border-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors">
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },


    finance: () => {
        // 1. Init State
        if (!window.financeState) {
            const now = new Date();
            window.financeState = {
                filter: 'all', // all, income, expense
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                search: ''
            };
        }
        const { filter, month, year, search } = window.financeState;
        
        // 2. Filter Data (Current Period)
        const allFinance = db.getAll('finance');
        const filtered = allFinance.filter(f => {
            const d = new Date(f.date);
            const matchesPeriod = (d.getMonth() + 1) === month && d.getFullYear() === year;
            const matchesType = filter === 'all' ? true : f.type === filter;
            const matchesSearch = search ? f.description.toLowerCase().includes(search.toLowerCase()) : true;
            return matchesPeriod && matchesType && matchesSearch;
        });

        // 3. Calculate Summaries (Current Period Only)
        const income = filtered.filter(f => f.type === 'income').reduce((sum, i) => sum + i.amount, 0);
        const expense = filtered.filter(f => f.type === 'expense').reduce((sum, i) => sum + i.amount, 0);
        const profit = income - expense;

        // Helpers for UI
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        const years = [2024, 2025, 2026]; 

        return `
            <!-- Header & Filters -->
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">Laporan Keuangan</h2>
                    <p class="text-gray-500 text-sm">Ringkasan transaksi bulanan</p>
                </div>
                <div class="flex gap-2 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
                    <select onchange="window.financeState.month = parseInt(this.value); router.render()" class="border-none text-sm font-medium text-gray-700 focus:ring-0 cursor-pointer py-1">
                        ${months.map((m, i) => `<option value="${i+1}" ${month === i+1 ? 'selected' : ''}>${m}</option>`).join('')}
                    </select>
                    <div class="w-px bg-gray-200 my-1"></div>
                    <select onchange="window.financeState.year = parseInt(this.value); router.render()" class="border-none text-sm font-medium text-gray-700 focus:ring-0 cursor-pointer py-1">
                        ${years.map(y => `<option value="${y}" ${year === y ? 'selected' : ''}>${y}</option>`).join('')}
                    </select>
                </div>
            </div>

            <!-- Summary Cards (Simple) -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <!-- Income Card -->
                <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div class="relative z-10">
                        <p class="text-sm text-gray-500 mb-1">Total Pemasukan</p>
                        <h3 class="text-2xl font-bold text-gray-800">Rp ${income.toLocaleString()}</h3>
                    </div>
                    <div class="absolute right-0 top-0 p-4 opacity-5">
                        <i data-lucide="trending-up" class="w-20 h-20 text-green-600"></i>
                    </div>
                    <div class="absolute bottom-0 left-0 h-1 bg-green-500" style="width: ${income > 0 ? '100%' : '0%'}"></div>
                </div>

                <!-- Expense Card -->
                <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div class="relative z-10">
                        <p class="text-sm text-gray-500 mb-1">Total Pengeluaran</p>
                        <h3 class="text-2xl font-bold text-gray-800">Rp ${expense.toLocaleString()}</h3>
                    </div>
                    <div class="absolute right-0 top-0 p-4 opacity-5">
                        <i data-lucide="trending-down" class="w-20 h-20 text-red-600"></i>
                    </div>
                    <div class="absolute bottom-0 left-0 h-1 bg-red-500" style="width: ${expense > 0 ? '100%' : '0%'}"></div>
                </div>

                <!-- Profit Card -->
                <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div class="relative z-10">
                        <p class="text-sm text-gray-500 mb-1">Keuntungan Bersih</p>
                        <h3 class="text-2xl font-bold ${profit >= 0 ? 'text-blue-600' : 'text-red-600'}">Rp ${profit.toLocaleString()}</h3>
                    </div>
                    <div class="absolute right-0 top-0 p-4 opacity-5">
                        <i data-lucide="wallet" class="w-20 h-20 text-blue-600"></i>
                    </div>
                    <div class="absolute bottom-0 left-0 h-1 ${profit >= 0 ? 'bg-blue-500' : 'bg-red-500'}" style="width: 100%"></div>
                </div>
            </div>

            <!-- Main Transaction List (Full Width) -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                <div class="p-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    
                    <!-- Search & Filter -->
                    <div class="flex items-center gap-2 w-full sm:w-auto">
                        <div class="relative w-full sm:w-64">
                            <i data-lucide="search" class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4"></i>
                            <input type="text" 
                                   placeholder="Cari transaksi..." 
                                   value="${search || ''}"
                                   oninput="window.financeState.search = this.value; router.render()"
                                   class="pl-9 pr-4 py-2 w-full text-sm border border-gray-200 rounded-lg focus:ring-orange-500 focus:border-orange-500">
                        </div>
                    </div>

                    <!-- Tabs -->
                    <div class="flex bg-gray-100 p-1 rounded-lg shrink-0">
                        <button onclick="window.financeState.filter = 'all'; router.render()" 
                            class="px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === 'all' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}">
                            Semua
                        </button>
                        <button onclick="window.financeState.filter = 'income'; router.render()" 
                            class="px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === 'income' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}">
                            Masuk
                        </button>
                        <button onclick="window.financeState.filter = 'expense'; router.render()" 
                            class="px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === 'expense' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}">
                            Keluar
                        </button>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="px-4 py-2 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                    <span class="text-xs text-gray-500">${filtered.length} Transaksi ditemukan</span>
                    <div class="flex gap-2">
                        <button onclick="Actions.openAddTransactionModal('income')" class="text-green-600 hover:bg-green-50 px-3 py-1.5 rounded-lg text-xs font-medium border border-green-200 flex items-center gap-1 transition-colors">
                            <i data-lucide="plus-circle" class="w-3 h-3"></i> Pemasukan
                        </button>
                        <button onclick="Actions.openAddTransactionModal('expense')" class="text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 flex items-center gap-1 transition-colors">
                            <i data-lucide="minus-circle" class="w-3 h-3"></i> Pengeluaran
                        </button>
                    </div>
                </div>

                <div class="overflow-x-auto flex-1">
                    <table class="w-full text-sm text-left text-gray-500">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0">
                            <tr>
                                <th class="px-6 py-3">Tanggal</th>
                                <th class="px-6 py-3">Keterangan</th>
                                <th class="px-6 py-3">Kategori</th>
                                <th class="px-6 py-3 text-right">Jumlah</th>
                                <th class="px-6 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100">
                            ${filtered.length > 0 ? filtered.map(item => `
                                <tr class="bg-white hover:bg-gray-50 transition-colors group">
                                    <td class="px-6 py-4 whitespace-nowrap text-gray-600 text-xs">
                                        ${new Date(item.date).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="font-medium text-gray-900">${item.description}</div>
                                    </td>
                                    <td class="px-6 py-4">
                                        <span class="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide border ${
                                            item.type === 'income' 
                                            ? 'bg-green-50 text-green-700 border-green-100' 
                                            : 'bg-red-50 text-red-700 border-red-100'
                                        }">
                                            ${item.category || 'Umum'}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 text-right font-bold ${item.type === 'income' ? 'text-green-600' : 'text-red-600'}">
                                        ${item.type === 'expense' ? '-' : '+'} Rp ${item.amount.toLocaleString()}
                                    </td>
                                    <td class="px-6 py-4 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onclick="Actions.deleteTransaction('${item.id}')" class="text-gray-400 hover:text-red-600 transition-colors p-1" title="Hapus">
                                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('') : `
                                <tr>
                                    <td colspan="5" class="px-6 py-12 text-center text-gray-400">
                                        <div class="flex flex-col items-center gap-2">
                                            <i data-lucide="inbox" class="w-8 h-8 text-gray-300"></i>
                                            <p>Tidak ada transaksi yang sesuai</p>
                                        </div>
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    attendance: () => {
        if (!window.attState) {
            window.attState = { 
                mode: 'daily', 
                month: new Date().getMonth() + 1, 
                year: new Date().getFullYear(),
                selectedDate: new Date().toISOString().split('T')[0]
            };
        }
        const { mode, month, year, selectedDate } = window.attState;

        const employees = db.getAll('employees');
        const today = selectedDate;
        
        // Filter for Daily View
        const dailyEmployees = employees.filter(e => !e.joinDate || e.joinDate <= today);
        const todayAttendance = db.getAttendance(today).filter(a => 
            dailyEmployees.some(e => e.id === a.employeeId)
        );

        const holiday = db.isHoliday(today);

        const holidayBanner = (mode === 'daily' && holiday) ? `
            <div class="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-r-xl">
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <i data-lucide="calendar-off" class="h-5 w-5 text-red-500"></i>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm font-bold text-red-700">
                                HARI LIBUR: ${holiday.description}
                            </p>
                            <p class="text-xs text-red-600">
                                Absensi tidak diwajibkan hari ini.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        ` : '';

        let content = '';

        if (mode === 'daily') {
            content = `
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <p class="text-xs text-gray-500 mb-1 uppercase font-bold">Total Pegawai</p>
                        <h3 class="text-xl font-bold text-gray-800">${dailyEmployees.length}</h3>
                    </div>
                    <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <p class="text-xs text-gray-500 mb-1 uppercase font-bold">Hadir</p>
                        <h3 class="text-xl font-bold text-green-600">${todayAttendance.filter(a => a.status === 'Hadir').length}</h3>
                    </div>
                    <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <p class="text-xs text-gray-500 mb-1 uppercase font-bold">Izin / Sakit</p>
                        <h3 class="text-xl font-bold text-orange-600">${todayAttendance.filter(a => ['Izin', 'Sakit'].includes(a.status)).length}</h3>
                    </div>
                    <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <p class="text-xs text-gray-500 mb-1 uppercase font-bold">Alpha</p>
                        <h3 class="text-xl font-bold text-red-600">${todayAttendance.filter(a => a.status === 'Alpha').length}</h3>
                    </div>
                </div>

                <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                        <div>
                            <div class="flex items-center gap-3 mb-1">
                                <h3 class="text-lg font-semibold">Absensi Harian</h3>
                                <input type="date" value="${today}" onchange="Actions.setAttendanceDate(this.value)" class="border-gray-300 rounded-lg text-sm shadow-sm focus:border-orange-500 focus:ring-orange-500 font-medium">
                            </div>
                            <p class="text-sm text-gray-500">Silakan tandai kehadiran pegawai untuk tanggal yang dipilih</p>
                        </div>
                        <button onclick="Actions.openHolidayModal()" class="bg-white hover:bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                            <i data-lucide="calendar-off" class="w-4 h-4"></i> Kelola Libur
                        </button>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-sm text-left text-gray-500">
                            <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th class="px-6 py-3 sticky left-0 z-10 bg-gray-50 shadow-sm">Nama Pegawai</th>
                                    <th class="px-6 py-3">Jabatan</th>
                                    <th class="px-6 py-3">Tanggal Masuk</th>
                                    <th class="px-6 py-3 text-center">Status Kehadiran</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${dailyEmployees.map(emp => {
                                    const record = todayAttendance.find(a => a.employeeId === emp.id);
                                    const status = record ? record.status : '';
                                    
                                    return `
                                    <tr class="bg-white border-b hover:bg-gray-50 group">
                                        <td class="px-6 py-4 font-medium text-gray-900 sticky left-0 z-10 bg-white group-hover:bg-gray-50 border-r border-gray-100 shadow-sm">
                                            ${emp.name}
                                            <div class="text-xs text-gray-500">${emp.id}</div>
                                        </td>
                                        <td class="px-6 py-4">${emp.role}</td>
                                        <td class="px-6 py-4">
                                            <input type="date" 
                                                   value="${emp.joinDate || ''}" 
                                                   onchange="Actions.updateJoinDate('${emp.id}', this.value)"
                                                   class="border-gray-300 rounded-lg text-xs shadow-sm focus:border-orange-500 focus:ring-orange-500 w-full"
                                            >
                                        </td>
                                        <td class="px-6 py-4">
                                            <div class="flex justify-center gap-2">
                                                <button onclick="Actions.markAttendance('${emp.id}', 'Hadir')" class="px-3 py-1 rounded-full text-xs font-bold border transition-colors ${status === 'Hadir' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-white text-gray-500 border-gray-200 hover:bg-green-50 hover:text-green-600'}">
                                                    Hadir
                                                </button>
                                                <button onclick="Actions.markAttendance('${emp.id}', 'Sakit')" class="px-3 py-1 rounded-full text-xs font-bold border transition-colors ${status === 'Sakit' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-white text-gray-500 border-gray-200 hover:bg-orange-50 hover:text-orange-600'}">
                                                    Sakit
                                                </button>
                                                <button onclick="Actions.markAttendance('${emp.id}', 'Izin')" class="px-3 py-1 rounded-full text-xs font-bold border transition-colors ${status === 'Izin' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-white text-gray-500 border-gray-200 hover:bg-blue-50 hover:text-blue-600'}">
                                                    Izin
                                                </button>
                                                <button onclick="Actions.markAttendance('${emp.id}', 'Alpha')" class="px-3 py-1 rounded-full text-xs font-bold border transition-colors ${status === 'Alpha' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-white text-gray-500 border-gray-200 hover:bg-red-50 hover:text-red-600'}">
                                                    Alpha
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        } else {
            // Monthly View
            const lastDateObj = new Date(year, month, 0);
            const lastDayOfMonth = [
                lastDateObj.getFullYear(),
                String(lastDateObj.getMonth() + 1).padStart(2, '0'),
                String(lastDateObj.getDate()).padStart(2, '0')
            ].join('-');
            
            const monthlyAttendance = db.getAttendanceByMonth(month, year);
            const summary = employees
                .filter(emp => !emp.joinDate || emp.joinDate <= lastDayOfMonth)
                .map(emp => {
                     const records = monthlyAttendance.filter(a => {
                         if (a.employeeId !== emp.id) return false;
                         if (emp.joinDate && a.date < emp.joinDate) return false;
                         return true;
                     });
                     return {
                         ...emp,
                         hadir: records.filter(a => a.status === 'Hadir').length,
                         sakit: records.filter(a => a.status === 'Sakit').length,
                         izinCount: records.filter(a => a.status === 'Izin').length,
                         alpha: records.filter(a => a.status === 'Alpha').length
                     };
                });

            content = `
                <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 class="text-lg font-semibold">Rekap Absensi: ${new Date(year, month - 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h3>
                        <input type="month" value="${year}-${String(month).padStart(2, '0')}" onchange="Actions.setAttendanceMonth(event)" class="border-gray-300 rounded-lg text-sm shadow-sm focus:border-orange-500 focus:ring-orange-500">
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-sm text-left text-gray-500">
                            <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th class="px-6 py-3">Nama Pegawai</th>
                                    <th class="px-6 py-3 text-center">Hadir</th>
                                    <th class="px-6 py-3 text-center">Sakit</th>
                                    <th class="px-6 py-3 text-center">Izin</th>
                                    <th class="px-6 py-3 text-center">Alpha</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${summary.map(emp => `
                                    <tr class="bg-white border-b hover:bg-gray-50">
                                        <td class="px-6 py-4 font-medium text-gray-900">
                                            ${emp.name}
                                            <div class="text-xs text-gray-500">
                                                ${emp.role}
                                                ${emp.joinDate ? `<span class="text-orange-600 ml-1">• Join: ${new Date(emp.joinDate).toLocaleDateString('id-ID', {day: 'numeric', month: 'short'})}</span>` : ''}
                                            </div>
                                        </td>
                                        <td class="px-6 py-4 text-center">
                                            <span class="bg-green-100 text-green-700 font-bold px-2 py-1 rounded-lg">${emp.hadir}</span>
                                        </td>
                                        <td class="px-6 py-4 text-center">
                                            <span class="bg-orange-100 text-orange-700 font-bold px-2 py-1 rounded-lg">${emp.sakit}</span>
                                        </td>
                                        <td class="px-6 py-4 text-center">
                                            <span class="bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded-lg">${emp.izinCount}</span>
                                        </td>
                                        <td class="px-6 py-4 text-center">
                                            <span class="bg-red-100 text-red-700 font-bold px-2 py-1 rounded-lg">${emp.alpha}</span>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }

        return `
            <div class="flex gap-2 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
                <button onclick="Actions.setAttendanceView('daily')" class="px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'daily' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}">
                    Absensi Harian
                </button>
                <button onclick="Actions.setAttendanceView('monthly')" class="px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'monthly' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}">
                    Rekap Bulanan
                </button>
            </div>
            
            ${holidayBanner}
            ${content}
        `;
    },

    employees: () => {
        const employees = db.getAll('employees');
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();
        const attendance = db.getAttendanceByMonth(month, year);

        return `
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 class="text-lg font-semibold">Daftar Pegawai</h3>
                    <button onclick="Actions.openAddEmployeeModal()" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                        <i data-lucide="user-plus" class="w-4 h-4"></i> Pegawai Baru
                    </button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-sm text-left text-gray-500">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 sticky left-0 z-10 bg-gray-50 shadow-sm">Nama Pegawai</th>
                                <th class="px-6 py-3">Kontak</th>
                                <th class="px-6 py-3">Jabatan</th>
                                <th class="px-6 py-3">Gaji/Hari</th>
                                <th class="px-6 py-3">Makan/Hari</th>
                                <th class="px-6 py-3">Status</th>
                                <th class="px-6 py-3">Kehadiran (Bln Ini)</th>
                                <th class="px-6 py-3">Estimasi Gaji (${new Date().toLocaleString('id-ID', { month: 'short' })})</th>
                                <th class="px-6 py-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${employees.map(emp => {
                                // Filter attendance based on Join Date
                                const empAtt = attendance.filter(a => {
                                    if (a.employeeId !== emp.id) return false;
                                    if (emp.joinDate && a.date < emp.joinDate) return false;
                                    return true;
                                });
                                const hadir = empAtt.filter(a => a.status === 'Hadir').length;
                                const absen = empAtt.filter(a => ['Sakit', 'Izin', 'Alpha'].includes(a.status)).length;
                                
                                // Logic: Custom Salary + Custom Meal Allowance
                                const dailySalary = Number(emp.dailySalary) || 0;
                                const mealAllowance = Number(emp.mealAllowance) || 0;
                                const totalDaily = dailySalary + mealAllowance;
                                
                                // Hadir = Daily + Meal, Absen = Meal only
                                const estSalary = (hadir * totalDaily) + (absen * mealAllowance);

                                return `
                                <tr class="bg-white border-b hover:bg-gray-50 group">
                                    <td class="px-6 py-4 sticky left-0 z-10 bg-white group-hover:bg-gray-50 border-r border-gray-100 shadow-sm">
                                        <div class="font-medium text-gray-900">${emp.name}</div>
                                        <div class="text-xs text-gray-500">${emp.address || '-'}</div>
                                    </td>
                                    <td class="px-6 py-4 text-sm text-gray-600">${emp.phone || '-'}</td>
                                    <td class="px-6 py-4">
                                        <span class="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">${emp.role}</span>
                                    </td>
                                    <td class="px-6 py-4 text-sm text-gray-600">
                                        Rp ${dailySalary.toLocaleString()}
                                    </td>
                                    <td class="px-6 py-4 text-sm text-gray-600">
                                        Rp ${mealAllowance.toLocaleString()}
                                    </td>
                                    <td class="px-6 py-4">
                                        <span class="px-2 py-1 rounded-full text-xs font-bold ${emp.status === 'Aktif' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}">
                                            ${emp.status || 'Aktif'}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="text-xs">
                                            <span class="text-green-600 font-bold" title="Hadir">${hadir} H</span>
                                            <span class="text-gray-300 mx-1">|</span>
                                            <span class="text-orange-600" title="Sakit/Izin/Alpha">${absen} A</span>
                                        </div>
                                        ${emp.joinDate ? `<div class="text-[10px] text-gray-400 mt-0.5">Sejak ${new Date(emp.joinDate).getDate()}/${new Date(emp.joinDate).getMonth()+1}</div>` : ''}
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="font-bold text-gray-900">Rp ${estSalary.toLocaleString()}</div>
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="flex gap-2">
                                            <button onclick="Actions.paySalary('${emp.id}')" title="Bayar Gaji" class="text-green-600 hover:text-green-800 font-medium text-xs border border-green-600 px-2 py-1 rounded hover:bg-green-50 transition-colors flex items-center gap-1">
                                                <i data-lucide="banknote" class="w-3 h-3"></i> Bayar
                                            </button>
                                            <button onclick="Actions.openEditEmployeeModal('${emp.id}')" class="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors">
                                                Edit
                                            </button>
                                            <button onclick="Actions.deleteEmployee('${emp.id}')" class="text-red-600 hover:text-red-800 font-medium text-xs border border-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors">
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `}).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    customers: () => {
        const customers = db.getAll('customers') || [];
        const orders = db.getAll('orders') || [];

        // Calculate Customer Stats
        const customerStats = {};
        orders.forEach(o => {
            let custId = null;
            const customer = customers.find(c => c.name === o.customerName);
            if (customer) custId = customer.id;

            if (custId) {
                if (!customerStats[custId]) {
                    customerStats[custId] = { totalSpent: 0, orderCount: 0, lastOrder: null };
                }
                customerStats[custId].totalSpent += Number(o.total || 0);
                customerStats[custId].orderCount += 1;
                const orderDate = new Date(o.date);
                if (!customerStats[custId].lastOrder || orderDate > new Date(customerStats[custId].lastOrder)) {
                    customerStats[custId].lastOrder = o.date;
                }
            }
        });

        return `
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 class="text-lg font-semibold">Daftar Pelanggan & Riwayat (CRM)</h3>
                    <button onclick="Actions.openAddCustomerModal()" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                        <i data-lucide="user-plus" class="w-4 h-4"></i> Pelanggan Baru
                    </button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-sm text-left text-gray-500">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th class="px-6 py-3">Pelanggan</th>
                                <th class="px-6 py-3">Level</th>
                                <th class="px-6 py-3 text-right">Total Belanja</th>
                                <th class="px-6 py-3 text-center">Jml Order</th>
                                <th class="px-6 py-3">Terakhir Order</th>
                                <th class="px-6 py-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${customers.length === 0 ? '<tr><td colspan="6" class="px-6 py-4 text-center">Belum ada data pelanggan</td></tr>' : 
                            customers.map(c => {
                                const stats = customerStats[c.id] || { totalSpent: 0, orderCount: 0, lastOrder: '-' };
                                let levelBadge = '<span class="px-2 py-1 rounded text-xs bg-gray-100 text-gray-600">New</span>';
                                if (stats.totalSpent > 5000000) levelBadge = '<span class="px-2 py-1 rounded text-xs bg-purple-100 text-purple-700 border border-purple-200">Platinum</span>';
                                else if (stats.totalSpent > 2000000) levelBadge = '<span class="px-2 py-1 rounded text-xs bg-yellow-100 text-yellow-700 border border-yellow-200">Gold</span>';
                                else if (stats.totalSpent > 500000) levelBadge = '<span class="px-2 py-1 rounded text-xs bg-gray-200 text-gray-700 border border-gray-300">Silver</span>';
                                
                                return `
                                <tr class="bg-white border-b hover:bg-gray-50">
                                    <td class="px-6 py-4">
                                        <div class="font-medium text-gray-900">${c.name}</div>
                                        <div class="text-xs text-gray-500">${c.phone || '-'}</div>
                                    </td>
                                    <td class="px-6 py-4">${levelBadge}</td>
                                    <td class="px-6 py-4 text-right font-medium text-gray-900">Rp ${stats.totalSpent.toLocaleString()}</td>
                                    <td class="px-6 py-4 text-center">${stats.orderCount}</td>
                                    <td class="px-6 py-4 text-xs">${stats.lastOrder !== '-' ? new Date(stats.lastOrder).toLocaleDateString('id-ID') : '-'}</td>
                                    <td class="px-6 py-4">
                                        <div class="flex gap-2">
                                            <button onclick="Actions.openCustomerDetailModal('${c.id}')" class="text-emerald-600 hover:text-emerald-800 font-medium text-xs border border-emerald-600 px-2 py-1 rounded hover:bg-emerald-50 transition-colors" title="Lihat Riwayat">
                                                Detail
                                            </button>
                                            <button onclick="Actions.openEditCustomerModal('${c.id}')" class="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors">
                                                Edit
                                            </button>
                                            <button onclick="Actions.deleteCustomer('${c.id}')" class="text-red-600 hover:text-red-800 font-medium text-xs border border-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors">
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `}).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }
};

const Toast = {
    show: (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white font-medium transform transition-all duration-300 translate-y-0 z-50 ${type === 'success' ? 'bg-green-600' : 'bg-red-600'}`;
        toast.innerText = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('opacity-0', '-translate-y-2');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
};

const Modal = {
    show: ({ title, fields, onSubmit, submitText = 'Simpan' }) => {
        const root = document.getElementById('modal-root');
        
        const fieldsHtml = fields.map(f => {
            if (f.type === 'select') {
                return `
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">${f.label}</label>
                        <select name="${f.name}" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" ${f.required ? 'required' : ''}>
                            <option value="">-- Pilih --</option>
                            ${f.options.map(o => `<option value="${o.value}" ${o.selected ? 'selected' : ''}>${o.text}</option>`).join('')}
                        </select>
                    </div>
                `;
            }
            if (f.type === 'password') {
                const inputId = `input-${f.name}-${Math.random().toString(36).substr(2, 9)}`;
                return `
                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-1">${f.label}</label>
                    <div class="relative">
                        <input type="password" 
                               name="${f.name}" 
                               value="${f.value || ''}" 
                               class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500 pr-10" 
                               ${f.required ? 'required' : ''} 
                               placeholder="${f.placeholder || ''}"
                               id="${inputId}"
                        >
                        <button type="button" onclick="togglePassword('${inputId}', this)" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-600 transition-colors">
                            <i data-lucide="eye" class="w-5 h-5"></i>
                        </button>
                    </div>
                </div>
                `;
            }
            if (f.type === 'textarea') {
                return `
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">${f.label}</label>
                        <textarea name="${f.name}" 
                                  class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" 
                                  rows="3"
                                  ${f.required ? 'required' : ''} 
                                  placeholder="${f.placeholder || ''}">${f.value || ''}</textarea>
                    </div>
                `;
            }
            return `
                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-1">${f.label}</label>
                    <input type="${f.type || 'text'}" 
                           name="${f.name}" 
                           value="${f.value || ''}" 
                           class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500 ${f.readonly ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}" 
                           ${f.required ? 'required' : ''} 
                           ${f.readonly ? 'readonly' : ''}
                           ${f.min ? `min="${f.min}"` : ''}
                           ${f.step ? `step="${f.step}"` : ''}
                           placeholder="${f.placeholder || ''}"
                    >
                </div>
            `;
        }).join('');

        root.innerHTML = `
            <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                <div class="relative bg-white rounded-xl shadow-lg max-w-md w-full m-4 p-6 animate-fade-in">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-bold text-gray-800">${title}</h3>
                        <button type="button" onclick="Modal.close()" class="text-gray-400 hover:text-gray-600">
                            <i data-lucide="x" class="w-6 h-6"></i>
                        </button>
                    </div>
                    <form id="modal-form">
                        ${fieldsHtml}
                        <div class="flex justify-end gap-3 mt-6">
                            <button type="button" onclick="Modal.close()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Batal</button>
                            <button type="submit" class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium">${submitText}</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        lucide.createIcons();

        document.getElementById('modal-form').onsubmit = (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            onSubmit(data);
            Modal.close();
        };
    },

    close: () => {
        document.getElementById('modal-root').innerHTML = '';
    }
};

window.Actions = {
    openAddEmployeeModal: () => {
        Modal.show({
            title: 'Tambah Pegawai Baru',
            fields: [
                { label: 'Nama Pegawai', name: 'name', type: 'text', required: true, placeholder: 'Nama Lengkap Pegawai' },
                { label: 'Nomor Telepon', name: 'phone', type: 'text', required: true, placeholder: '08...' },
                { label: 'Alamat', name: 'address', type: 'textarea', placeholder: 'Alamat Domisili' },
                { label: 'Jabatan', name: 'role', type: 'text', required: true, placeholder: 'Baker, Admin, Sales...' },
                { 
                    label: 'Status', name: 'status', type: 'select', required: true,
                    options: [
                        { value: 'Aktif', text: 'Aktif', selected: true },
                        { value: 'Non-Aktif', text: 'Non-Aktif' }
                    ]
                },
                { label: 'Gaji Harian (Rp)', name: 'dailySalary', type: 'number', required: true, min: 0, placeholder: 'Contoh: 70000' },
                { label: 'Uang Makan (Rp)', name: 'mealAllowance', type: 'number', required: true, min: 0, placeholder: 'Contoh: 30000' },
                { label: 'Tanggal Bergabung', name: 'joinDate', type: 'date', required: true },
                { label: 'Catatan Khusus', name: 'notes', type: 'textarea', placeholder: 'Catatan kinerja atau info lainnya...' }
            ],
            submitText: 'Simpan',
            onSubmit: async (data) => {
                const newEmp = {
                    name: data.name,
                    role: data.role,
                    dailySalary: Number(data.dailySalary),
                    mealAllowance: Number(data.mealAllowance),
                    joinDate: data.joinDate,
                    phone: data.phone,
                    address: data.address,
                    status: data.status,
                    notes: data.notes
                };
                await db.addEmployee(newEmp);
                Toast.show('Pegawai baru berhasil ditambahkan');
                router.render();
            }
        });
    },

    openEditEmployeeModal: (id) => {
        const emp = db.getById('employees', id);
        if (!emp) return;

        Modal.show({
            title: 'Edit Data Pegawai',
            fields: [
                { label: 'Nama Lengkap', name: 'name', type: 'text', value: emp.name, required: true },
                { label: 'Nomor Telepon', name: 'phone', type: 'text', value: emp.phone, required: true },
                { label: 'Alamat', name: 'address', type: 'textarea', value: emp.address },
                { label: 'Jabatan', name: 'role', type: 'text', value: emp.role, required: true },
                { 
                    label: 'Status', name: 'status', type: 'select', required: true,
                    options: [
                        { value: 'Aktif', text: 'Aktif', selected: emp.status === 'Aktif' },
                        { value: 'Non-Aktif', text: 'Non-Aktif', selected: emp.status === 'Non-Aktif' }
                    ]
                },
                { label: 'Gaji Harian (Rp)', name: 'dailySalary', type: 'number', value: emp.dailySalary, required: true },
                { label: 'Uang Makan (Rp)', name: 'mealAllowance', type: 'number', value: emp.mealAllowance, required: true },
                { label: 'Tanggal Bergabung', name: 'joinDate', type: 'date', value: emp.joinDate, required: true },
                { label: 'Catatan Khusus', name: 'notes', type: 'textarea', value: emp.notes, placeholder: 'Catatan kinerja atau info lainnya...' }
            ],
            submitText: 'Simpan Perubahan',
            onSubmit: async (data) => {
                await db.updateEmployee(id, {
                    name: data.name,
                    role: data.role,
                    dailySalary: Number(data.dailySalary),
                    mealAllowance: Number(data.mealAllowance),
                    joinDate: data.joinDate,
                    phone: data.phone,
                    address: data.address,
                    status: data.status,
                    notes: data.notes
                });
                Toast.show('Data pegawai diperbarui');
                router.render();
            }
        });
    },

    deleteEmployee: async (id) => {
        if (confirm("Yakin ingin menghapus data pegawai ini?")) {
            await db.deleteEmployee(id);
            Toast.show('Data pegawai dihapus');
            router.render();
        }
    },

    paySalary: (id) => {
        const emp = db.getById('employees', id);
        if (!emp) return;

        // Calculate based on current month attendance OR selected context from Attendance view
        const now = new Date();
        let month = now.getMonth() + 1;
        let year = now.getFullYear();

        if (window.attState && window.attState.month && window.attState.year) {
            month = window.attState.month;
            year = window.attState.year;
        }
        
        // Filter attendance based on Join Date
        const attendance = db.getAttendanceByMonth(month, year).filter(a => {
            if (a.employeeId !== id) return false;
            if (emp.joinDate && a.date < emp.joinDate) return false;
            return true;
        });
        
        const hadir = attendance.filter(a => a.status === 'Hadir').length;
        const absen = attendance.filter(a => ['Sakit', 'Izin', 'Alpha'].includes(a.status)).length;
        
        // Logic: Custom Salary + Custom Meal Allowance
        const dailySalary = Number(emp.dailySalary) || 0;
        const mealAllowance = Number(emp.mealAllowance) || 0;
        const totalDaily = dailySalary + mealAllowance;

        // Logic: Hadir = Daily + Meal, Absen = Meal only
        const totalGaji = (hadir * totalDaily) + (absen * mealAllowance);

        // Period Info
        let periodInfo = `Bulan ${month}/${year}`;
        if (emp.joinDate) {
            const [jY, jM, jD] = emp.joinDate.split('-').map(Number);
            if (jM === month && jY === year) {
                periodInfo += ` (Mulai tgl ${jD})`;
            }
        }

        Modal.show({
            title: `Bayar Gaji: ${emp.name} (${new Date(year, month - 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})`,
            fields: [
                { label: 'Tanggal Pembayaran', name: 'date', type: 'date', required: true, value: now.toISOString().split('T')[0] },
                { 
                    label: `Nominal Gaji (${periodInfo})`, 
                    name: 'amount', 
                    type: 'number', 
                    value: totalGaji, 
                    required: true 
                },
                { 
                    label: 'Rincian Kehadiran', 
                    name: 'details_readonly', 
                    type: 'text', 
                    value: `Hadir: ${hadir}, Absen: ${absen} (Sejak ${emp.joinDate || 'Awal'})`,
                    required: false,
                    readonly: true 
                },
                { label: 'Catatan', name: 'notes', value: `Gaji ${periodInfo}`, placeholder: 'Catatan...' }
            ],
            submitText: 'Bayar Gaji',
            onSubmit: (data) => {
                db.addTransaction({
                    type: 'expense',
                    amount: Number(data.amount),
                    description: `Gaji Pegawai: ${emp.name} (${data.notes || '-'})`,
                    date: data.date
                });
                Toast.show('Pembayaran gaji berhasil dicatat');
                router.render();
            }
        });
    },

    openUpdateDeliveryStatusModal: (id) => {
        const order = db.getById('orders', id);
        if (!order) return;
        
        Modal.show({
            title: 'Update Status Pengiriman',
            fields: [
                {
                    label: 'Status',
                    name: 'status',
                    type: 'select',
                    required: true,
                    options: [
                        { value: 'Waiting', text: 'Menunggu', selected: order.deliveryStatus === 'Waiting' },
                        { value: 'Ready', text: 'Siap Kirim', selected: order.deliveryStatus === 'Ready' },
                        { value: 'Shipping', text: 'Sedang Dikirim', selected: order.deliveryStatus === 'Shipping' },
                        { value: 'Delivered', text: 'Sampai Tujuan', selected: order.deliveryStatus === 'Delivered' }
                    ]
                }
            ],
            onSubmit: (data) => {
                db.updateDeliveryStatus(id, data.status);
                Toast.show('Status pengiriman diperbarui');
                router.render();
            }
        });
    },

    printDeliveryNote: (id) => {
        const order = db.getById('orders', id);
        if (!order) return;

        const printWindow = window.open('', '', 'width=800,height=600');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Surat Jalan - ${order.id}</title>
                    <style>
                        body { font-family: sans-serif; padding: 20px; }
                        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
                        .info { margin-bottom: 20px; }
                        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .footer { margin-top: 50px; display: flex; justify-content: space-between; }
                        .sign { text-align: center; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h2>SURAT JALAN</h2>
                        <h3>Nisa Bakery</h3>
                    </div>
                    <div class="info">
                        <p><strong>No. Pesanan:</strong> ${order.id}</p>
                        <p><strong>Tanggal:</strong> ${new Date().toLocaleDateString()}</p>
                        <p><strong>Penerima:</strong> ${order.customerName}</p>
                        <p><strong>Kontak:</strong> ${order.contact}</p>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Produk</th>
                                <th>Jumlah</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.items.map(item => {
                                const product = db.getById('products', item.productId);
                                return `
                                    <tr>
                                        <td>${product ? product.name : 'Unknown'}</td>
                                        <td>${item.quantity}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                    <div class="footer">
                        <div class="sign">
                            <p>Penerima,</p>
                            <br><br><br>
                            <p>(________________)</p>
                        </div>
                        <div class="sign">
                            <p>Pengirim,</p>
                            <br><br><br>
                            <p>(________________)</p>
                        </div>
                    </div>
                    <script>
                        window.print();
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    },

    openRestockModal: (id) => {
        const item = db.getById('inventory', id);
        if (!item) return;

        Modal.show({
            title: `Tambah Stok: ${item.name}`,
            fields: [
                { label: 'Jumlah Masuk', name: 'amount', type: 'number', required: true, min: 1 },
                { label: 'Biaya Restock (Rp)', name: 'cost', type: 'number', placeholder: 'Kosongkan jika gratis', min: 0 },
                { label: 'Catatan', name: 'notes', placeholder: 'Suplier, Keterangan...' }
            ],
            submitText: 'Tambah Stok',
            onSubmit: (data) => {
                const amount = Number(data.amount);
                db.updateStock(id, amount, 'add');
                
                // Add expense if cost provided
                if (data.cost && Number(data.cost) > 0) {
                    db.addTransaction({
                        type: 'expense',
                        amount: Number(data.cost),
                        description: `Restock Bahan: ${item.name} (+${amount} ${item.unit})`
                    });
                }

                Toast.show(`Stok ${item.name} bertambah ${amount} ${item.unit}`);
                router.render();
            }
        });
    },

    openUsageModal: (id) => {
        const item = db.getById('inventory', id);
        if (!item) return;

        Modal.show({
            title: `Catat Pemakaian: ${item.name}`,
            fields: [
                { label: 'Jumlah Terpakai', name: 'amount', type: 'number', required: true, min: 1, max: item.quantity },
                { label: 'Keperluan', name: 'notes', required: true, placeholder: 'Produksi, Tumpah, dll...' }
            ],
            submitText: 'Kurangi Stok',
            onSubmit: (data) => {
                const amount = Number(data.amount);
                if (item.quantity < amount) {
                    Toast.show('Stok tidak cukup!', 'error');
                    return;
                }
                
                db.updateStock(id, amount, 'subtract');
                Toast.show(`Stok ${item.name} berkurang ${amount} ${item.unit}`);
                router.render();
            }
        });
    },

    openAddInventoryModal: () => {
        Modal.show({
            title: 'Tambah Stok Bahan Baku',
            fields: [
                { label: 'Nama Bahan Baku', name: 'name', required: true },
                { label: 'Jumlah Awal', name: 'quantity', type: 'number', required: true, min: 0, step: 'any' },
                { label: 'Satuan', name: 'unit', required: true, placeholder: 'kg, gram, butir' },
                { label: 'Minimal Stok (Peringatan)', name: 'minStock', type: 'number', required: true, min: 0 }
            ],
            onSubmit: (data) => {
                db.addInventoryItem({
                    name: data.name,
                    quantity: Number(data.quantity),
                    unit: data.unit,
                    minStock: Number(data.minStock)
                });
                Toast.show('Bahan baku berhasil ditambahkan');
                router.render();
            }
        });
    },

    openEditInventoryModal: (id) => {
        const item = db.getById('inventory', id);
        if (!item) return;
        
        Modal.show({
            title: 'Edit Bahan Baku',
            fields: [
                { label: 'Nama Bahan Baku', name: 'name', value: item.name, required: true },
                { label: 'Stok Saat Ini', name: 'quantity', type: 'number', value: item.quantity, required: true, min: 0, step: 'any' },
                { label: 'Satuan', name: 'unit', value: item.unit, required: true },
                { label: 'Minimal Stok', name: 'minStock', type: 'number', value: item.minStock, required: true }
            ],
            onSubmit: (data) => {
                db.updateInventoryItem(id, {
                    name: data.name,
                    quantity: Number(data.quantity),
                    unit: data.unit,
                    minStock: Number(data.minStock)
                });
                Toast.show('Data bahan baku diperbarui');
                router.render();
            }
        });
    },

    deleteInventoryItem: (id) => {
        if (confirm("Hapus bahan baku ini?")) {
            db.deleteInventoryItem(id);
            Toast.show('Bahan baku dihapus');
            router.render();
        }
    },

    openAddProductModal: () => {
        Modal.show({
            title: 'Tambah Produk Roti Baru',
            fields: [
                { label: 'Nama Produk', name: 'name', required: true },
                { label: 'Harga Jual (Rp)', name: 'price', type: 'number', required: true, min: 0 },
                { label: 'Stok Awal', name: 'stock', type: 'number', required: true, min: 0, value: 0 }
            ],
            onSubmit: (data) => {
                db.addProduct({
                    name: data.name,
                    price: Number(data.price),
                    stock: Number(data.stock)
                });
                Toast.show('Produk baru berhasil dibuat');
                router.render();
            }
        });
    },

    openEditProductModal: (id) => {
        const item = db.getById('products', id);
        if (!item) return;

        Modal.show({
            title: 'Edit Produk',
            fields: [
                { label: 'Nama Produk', name: 'name', value: item.name, required: true },
                { label: 'Harga (Rp)', name: 'price', type: 'number', value: item.price, required: true },
                { label: 'Stok Saat Ini', name: 'stock', type: 'number', value: item.stock || 0, required: true, min: 0 }
            ],
            onSubmit: (data) => {
                db.updateProduct(id, {
                    name: data.name,
                    price: Number(data.price),
                    stock: Number(data.stock)
                });
                Toast.show('Data produk diperbarui');
                router.render();
            }
        });
    },

    deleteProduct: (id) => {
        if (confirm("Hapus produk ini?")) {
            db.deleteProduct(id);
            Toast.show('Produk dihapus');
            router.render();
        }
    },

    openManageRecipeModal: (id) => {
        const product = db.getById('products', id);
        if (!product) return;

        const inventory = db.getAll('inventory') || [];
        let currentRecipe = product.recipe || [];
        let currentYield = product.yield || 1;

        const root = document.getElementById('modal-root');
        
        // Render Modal
        root.innerHTML = `
            <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                <div class="relative bg-white rounded-xl shadow-lg max-w-lg w-full m-4 p-6 animate-fade-in">
                    <div class="flex justify-between items-center mb-4">
                        <div>
                            <h3 class="text-xl font-bold text-gray-800">Atur Resep Produksi</h3>
                            <p class="text-sm text-gray-500">Produk: ${product.name}</p>
                        </div>
                        <button type="button" onclick="Modal.close()" class="text-gray-400 hover:text-gray-600">
                            <i data-lucide="x" class="w-6 h-6"></i>
                        </button>
                    </div>
                    
                    <div class="bg-blue-50 p-4 rounded-lg mb-6 text-sm text-blue-800 flex gap-3 items-start">
                        <i data-lucide="info" class="w-5 h-5 flex-shrink-0 mt-0.5"></i>
                        <div>
                            <p class="font-bold">Konsep Resep:</p>
                            <p>Tentukan bahan untuk <strong>1 Batch Produksi</strong> (misal: 1 Kg Adonan).</p>
                        </div>
                    </div>

                    <div class="mb-6 border-b border-gray-100 pb-4">
                        <h4 class="text-sm font-bold text-gray-700 uppercase mb-3">Hasil Produksi (Yield)</h4>
                        <div class="flex items-end gap-3">
                            <div class="flex-1">
                                <label class="block text-xs font-medium text-gray-600 mb-1">1 Batch (Kg) menghasilkan berapa pcs produk?</label>
                                <input type="number" id="recipe-yield-input" value="${currentYield}" min="1" class="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                            </div>
                            <button onclick="Actions._saveProductYield('${id}')" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                                Simpan
                            </button>
                        </div>
                        <p class="text-xs text-gray-500 mt-2 italic">Contoh: Jika 1 kg adonan jadi 40 roti, isi 40.</p>
                    </div>

                    <div class="mb-6">
                        <h4 class="text-sm font-bold text-gray-700 uppercase mb-3">Daftar Bahan Baku (per 1 Batch)</h4>
                        <div id="recipe-items-list" class="max-h-60 overflow-y-auto space-y-2">
                            ${currentRecipe.length === 0 ? '<div class="text-center text-gray-500 py-4 italic">Belum ada bahan baku diatur</div>' : 
                            currentRecipe.map((item, idx) => {
                                const inv = db.getById('inventory', item.inventoryId);
                                return `
                                    <div class="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        <div>
                                            <p class="font-medium text-gray-800">${inv ? inv.name : 'Unknown Item'}</p>
                                            <p class="text-xs text-gray-500">Stok: ${inv ? inv.quantity : 0} ${inv ? inv.unit : ''}</p>
                                        </div>
                                        <div class="flex items-center gap-4">
                                            <span class="font-bold text-gray-700 bg-white px-2 py-1 rounded border shadow-sm text-sm">${item.amount} ${inv ? inv.unit : ''}</span>
                                            <button onclick="Actions._removeRecipeItem('${id}', ${idx})" class="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded">
                                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                                            </button>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <div class="border-t border-gray-100 pt-4">
                        <h4 class="text-sm font-bold text-gray-700 uppercase mb-3">Tambah Bahan</h4>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div>
                                <label class="block text-xs font-medium text-gray-600 mb-1">Pilih Bahan</label>
                                <select id="recipe-inv-select" class="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                                    <option value="">-- Pilih --</option>
                                    ${inventory.map(i => `<option value="${i.id}" data-unit="${i.unit}">${i.name} (${i.unit})</option>`).join('')}
                                </select>
                            </div>
                            <div>
                                <label class="block text-xs font-medium text-gray-600 mb-1">Jumlah (untuk 1 Batch)</label>
                                <div class="relative">
                                    <input type="number" id="recipe-amount-input" step="0.01" class="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" placeholder="0.00">
                                    <span id="recipe-unit-display" class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">Unit</span>
                                </div>
                            </div>
                        </div>
                        <button onclick="Actions._addRecipeItem('${id}')" class="w-full bg-orange-100 text-orange-700 hover:bg-orange-200 font-medium py-2 rounded-lg text-sm transition-colors flex justify-center items-center gap-2">
                            <i data-lucide="plus" class="w-4 h-4"></i> Tambah ke Resep
                        </button>
                    </div>

                    <div class="flex justify-end gap-3 mt-6 border-t pt-4">
                        <button type="button" onclick="Modal.close()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Tutup</button>
                    </div>
                </div>
            </div>
        `;
        lucide.createIcons();

        // Update unit display when select changes
        const selectEl = document.getElementById('recipe-inv-select');
        if(selectEl) {
            selectEl.onchange = (e) => {
                const opt = e.target.selectedOptions[0];
                document.getElementById('recipe-unit-display').innerText = opt ? opt.dataset.unit : 'Unit';
            };
        }
    },

    _saveProductYield: (id) => {
        const yieldInput = document.getElementById('recipe-yield-input');
        if (yieldInput && yieldInput.value) {
            db.updateProduct(id, { yield: Number(yieldInput.value) });
            Toast.show('Konversi hasil produksi disimpan');
        }
    },

    _addRecipeItem: (productId) => {
        const invSelect = document.getElementById('recipe-inv-select');
        const amountInput = document.getElementById('recipe-amount-input');
        
        if (!invSelect.value || !amountInput.value) {
            Toast.show('Pilih bahan dan masukkan jumlah', 'error');
            return;
        }

        const product = db.getById('products', productId);
        if (!product.recipe) product.recipe = [];
        
        // Check if exists
        const existing = product.recipe.find(r => r.inventoryId === invSelect.value);
        if (existing) {
            existing.amount = Number(existing.amount) + Number(amountInput.value);
        } else {
            product.recipe.push({
                inventoryId: invSelect.value,
                amount: Number(amountInput.value)
            });
        }
        
        db.updateProductRecipe(productId, product.recipe);
        Actions.openManageRecipeModal(productId);
        Toast.show('Bahan ditambahkan ke resep');
    },

    _removeRecipeItem: (productId, index) => {
        const product = db.getById('products', productId);
        if (product && product.recipe) {
            product.recipe.splice(index, 1);
            db.updateProductRecipe(productId, product.recipe);
            Actions.openManageRecipeModal(productId);
            Toast.show('Bahan dihapus dari resep');
        }
    },

    openAddProductionModal: () => {
        const products = db.getAll('products');
        const root = document.getElementById('modal-root');
        
        root.innerHTML = `
            <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                <div class="relative bg-white rounded-xl shadow-lg max-w-md w-full m-4 p-6 animate-fade-in">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-gray-800">Jadwal Produksi Baru</h3>
                        <button type="button" onclick="Modal.close()" class="text-gray-400 hover:text-gray-600">
                            <i data-lucide="x" class="w-6 h-6"></i>
                        </button>
                    </div>
                    
                    <form onsubmit="Actions._submitProduction(event)">
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Pilih Produk</label>
                            <select id="prod-select" name="productId" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" required>
                                <option value="">-- Pilih --</option>
                                ${products.map(p => `<option value="${p.id}" data-yield="${p.yield || 1}">${p.name}</option>`).join('')}
                            </select>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Jumlah Batch / Kg Adonan</label>
                            <input type="number" id="prod-qty" name="quantity" min="1" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" required>
                            <p id="prod-est" class="text-xs text-blue-600 mt-2 font-medium bg-blue-50 p-2 rounded hidden">
                                <i data-lucide="info" class="w-3 h-3 inline mr-1"></i> Estimasi Hasil: - Unit
                            </p>
                        </div>

                        <div class="flex justify-end gap-3 mt-6">
                            <button type="button" onclick="Modal.close()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Batal</button>
                            <button type="submit" class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium">Simpan Jadwal</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        lucide.createIcons();

        // Logic
        const updateEst = () => {
            const sel = document.getElementById('prod-select');
            const qty = document.getElementById('prod-qty').value;
            const estEl = document.getElementById('prod-est');
            
            if (sel.value && qty) {
                const yieldVal = Number(sel.options[sel.selectedIndex].dataset.yield) || 1;
                const total = Number(qty) * yieldVal;
                estEl.innerHTML = `<i data-lucide="info" class="w-3 h-3 inline mr-1"></i> Estimasi Hasil: <strong>${total} Unit</strong> (dari ${qty} Batch)`;
                estEl.classList.remove('hidden');
                lucide.createIcons();
            } else {
                estEl.classList.add('hidden');
            }
        };

        document.getElementById('prod-select').onchange = updateEst;
        document.getElementById('prod-qty').oninput = updateEst;
    },

    _submitProduction: (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        db.addProduction({
            productId: formData.get('productId'),
            quantity: Number(formData.get('quantity'))
        });
        Toast.show('Jadwal produksi ditambahkan');
        router.render();
        Modal.close();
    },

    completeProduction: (id) => {
        if (confirm("Selesaikan produksi ini? Stok produk jadi akan ditambahkan.")) {
            const result = db.completeProduction(id);
            if (result.success) {
                Toast.show("Produksi selesai! Stok diperbarui.");
                router.render();
            } else {
                Toast.show("Gagal: " + result.message, 'error');
            }
        }
    },

    deleteProduction: (id) => {
        if (confirm("Hapus jadwal produksi ini?")) {
            db.deleteProduction(id);
            Toast.show('Jadwal produksi dihapus');
            router.render();
        }
    },

    openAddTransactionModal: (initialType = null) => {
        const inventory = db.getAll('inventory');
        const root = document.getElementById('modal-root');
        
        root.innerHTML = `
            <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                <div class="relative bg-white rounded-xl shadow-lg max-w-lg w-full m-4 p-6 animate-fade-in">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-gray-800">
                            ${initialType === 'income' ? 'Catat Pemasukan' : (initialType === 'expense' ? 'Catat Pengeluaran' : 'Catat Transaksi')}
                        </h3>
                        <button type="button" onclick="Modal.close()" class="text-gray-400 hover:text-gray-600">
                            <i data-lucide="x" class="w-6 h-6"></i>
                        </button>
                    </div>
                    
                    <form id="transaction-form">
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Tipe Transaksi</label>
                            <select name="type" id="trx-type" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" required onchange="Actions._toggleStockOption()">
                                <option value="income" ${initialType === 'income' ? 'selected' : ''}>Pemasukan</option>
                                <option value="expense" ${initialType === 'expense' ? 'selected' : ''}>Pengeluaran</option>
                            </select>
                        </div>

                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                            <select name="category" id="trx-category" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" required onchange="Actions._toggleStockOption()">
                                <option value="Penjualan">Penjualan</option>
                                <option value="Bahan Baku">Bahan Baku / Stok</option>
                                <option value="Gaji">Gaji Karyawan</option>
                                <option value="Operasional">Operasional & Transportasi</option>
                                <option value="Sewa">Sewa Tempat</option>
                                <option value="Peralatan">Peralatan & Aset</option>
                                <option value="Perlengkapan">Perlengkapan</option>
                                <option value="Lain-lain">Lain-lain</option>
                            </select>
                        </div>

                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Keterangan</label>
                            <input type="text" name="description" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" required placeholder="Contoh: Pembelian Stok Awal / Bensin">
                        </div>

                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Jumlah Uang (Rp)</label>
                            <input type="number" name="amount" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500" required min="0">
                        </div>

                        <!-- Stock Update Section -->
                        <div id="stock-update-section" class="hidden bg-orange-50 p-4 rounded-xl border border-orange-100 mb-4">
                            <div class="flex items-center gap-2 mb-3">
                                <input type="checkbox" id="update-stock-check" class="rounded text-orange-600 focus:ring-orange-500" onchange="document.getElementById('stock-fields').classList.toggle('hidden')">
                                <label for="update-stock-check" class="text-sm font-bold text-gray-800 select-none cursor-pointer">Update Stok Inventaris?</label>
                            </div>
                            
                            <div id="stock-fields" class="hidden space-y-3 pl-6 border-l-2 border-orange-200">
                                <div>
                                    <label class="block text-xs font-medium text-gray-700 mb-1">Pilih Item Stok</label>
                                    <select id="stock-item-id" class="w-full text-sm border-gray-300 rounded-lg">
                                        <option value="">-- Pilih Item --</option>
                                        ${inventory.map(i => `<option value="${i.id}">${i.name} (Stok: ${i.quantity} ${i.unit})</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label class="block text-xs font-medium text-gray-700 mb-1">Jumlah Masuk</label>
                                    <div class="flex gap-2">
                                        <input type="number" id="stock-qty" class="w-full text-sm border-gray-300 rounded-lg" placeholder="0">
                                        <span class="text-xs text-gray-500 self-center">Unit</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="flex justify-end gap-3 mt-6">
                            <button type="button" onclick="Modal.close()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Batal</button>
                            <button type="submit" class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium">Simpan Transaksi</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        lucide.createIcons();

        // Helper to toggle visibility
        Actions._toggleStockOption = () => {
            const type = document.getElementById('trx-type').value;
            const cat = document.getElementById('trx-category').value;
            const section = document.getElementById('stock-update-section');
            
            if (type === 'expense' && (cat === 'Bahan Baku' || cat === 'Perlengkapan')) {
                section.classList.remove('hidden');
            } else {
                section.classList.add('hidden');
                document.getElementById('update-stock-check').checked = false;
                document.getElementById('stock-fields').classList.add('hidden');
            }
        };

        // Initialize toggle state
        Actions._toggleStockOption();

        // Handle Submit
        document.getElementById('transaction-form').onsubmit = (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            
            // 1. Save Finance Transaction
            const trxData = {
                type: formData.get('type'),
                category: formData.get('category'),
                description: formData.get('description'),
                amount: Number(formData.get('amount'))
            };
            db.addTransaction(trxData);

            // 2. Update Stock if checked
            const updateStock = document.getElementById('update-stock-check').checked;
            if (updateStock) {
                const itemId = document.getElementById('stock-item-id').value;
                const qty = Number(document.getElementById('stock-qty').value);
                
                if (itemId && qty > 0) {
                    db.updateStock(itemId, qty, 'add');
                    Toast.show('Transaksi & Stok berhasil diperbarui');
                } else {
                    Toast.show('Transaksi disimpan (Stok tidak berubah: Data tidak lengkap)', 'warning');
                }
            } else {
                Toast.show('Transaksi berhasil dicatat');
            }
            
            Modal.close();
            router.render();
        };
    },

    deleteTransaction: (id) => {
        if (confirm("Hapus transaksi ini?")) {
            db.deleteTransaction(id);
            Toast.show('Transaksi dihapus');
            router.render();
        }
    },



    setAttendanceDate: (date) => {
        if (!window.attState) window.attState = {};
        window.attState.selectedDate = date;
        // Also update month/year for context if needed, though mostly handled by view
        const [y, m, d] = date.split('-').map(Number);
        window.attState.month = m;
        window.attState.year = y;
        router.render();
    },

    updateJoinDate: (id, date) => {
        const employees = db.getAll('employees');
        const index = employees.findIndex(e => e.id === id);
        if (index !== -1) {
            employees[index].joinDate = date;
            db.save('employees', employees);
            router.render();
            Toast.show('Tanggal bergabung diperbarui');
        }
    },

    markAttendance: (employeeId, status) => {
        // Use selectedDate from state if available, or default to today
        const date = (window.attState && window.attState.selectedDate) 
                     ? window.attState.selectedDate 
                     : new Date().toISOString().split('T')[0];

        db.markAttendance({
            employeeId,
            status,
            date: date,
            timestamp: new Date().toISOString()
        });
        Toast.show(`Absensi berhasil dicatat: ${status}`);
        // Only re-render if we are on the attendance page
        if (router.currentPage === 'attendance') {
            router.render();
        }
    },

    openAddOrderModal: () => {
        const products = db.getAll('products');
        const customers = db.getAll('customers') || [];
        const root = document.getElementById('modal-root');
        
        // Generate Options
        const productOptions = products.map(p => `<option value="${p.id}" data-price="${p.price}">${p.name} (@ Rp ${p.price.toLocaleString()})</option>`).join('');
        const customerOptions = customers.map(c => `<option value="${c.id}" data-name="${c.name}" data-phone="${c.phone}" data-address="${c.address}">${c.name}</option>`).join('');

        root.innerHTML = `
            <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                <div class="relative bg-white rounded-xl shadow-lg max-w-2xl w-full m-4 p-6 animate-fade-in">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-bold text-gray-800">Buat Pesanan Baru</h3>
                        <button type="button" onclick="Modal.close()" class="text-gray-400 hover:text-gray-600">
                            <i data-lucide="x" class="w-6 h-6"></i>
                        </button>
                    </div>
                    <form id="order-form">
                        <div class="bg-orange-50 p-4 rounded-lg mb-4 border border-orange-100">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Cari Pelanggan (Opsional)</label>
                            <select id="customer-select" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                                <option value="">-- Manual Input / Pilih Pelanggan --</option>
                                ${customerOptions}
                            </select>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Nama Pelanggan</label>
                                <input type="text" id="input-name" name="customerName" required class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Kontak / WA</label>
                                <input type="text" id="input-contact" name="contact" required class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal Ambil</label>
                                <input type="date" name="date" required class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                            </div>
                             <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Catatan Khusus</label>
                                <input type="text" name="notes" placeholder="Contoh: Tulisan Happy Birthday..." class="w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                            </div>
                        </div>

                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-2">Daftar Produk</label>
                            <div id="order-items" class="space-y-3 mb-3">
                                <!-- Items will be added here -->
                            </div>
                            <button type="button" id="add-item-btn" class="text-sm text-orange-600 font-medium hover:text-orange-800 flex items-center gap-1">
                                <i data-lucide="plus-circle" class="w-4 h-4"></i> Tambah Produk Lain
                            </button>
                        </div>

                        <div class="border-t border-gray-100 pt-4 flex justify-between items-center mb-6">
                            <span class="font-bold text-gray-700">Total Estimasi:</span>
                            <span id="total-display" class="font-bold text-xl text-orange-600">Rp 0</span>
                        </div>

                        <div class="flex justify-end gap-3">
                            <button type="button" onclick="Modal.close()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Batal</button>
                            <button type="submit" class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium">Buat Pesanan</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        lucide.createIcons();

        // Customer Selection Logic
        document.getElementById('customer-select').addEventListener('change', (e) => {
            const select = e.target;
            const option = select.options[select.selectedIndex];
            if (option.value) {
                document.getElementById('input-name').value = option.getAttribute('data-name');
                document.getElementById('input-contact').value = option.getAttribute('data-phone');
            } else {
                document.getElementById('input-name').value = '';
                document.getElementById('input-contact').value = '';
            }
        });

        // Logic for dynamic items
        const itemsContainer = document.getElementById('order-items');
        
        const calculateTotal = () => {
            let total = 0;
            const rows = itemsContainer.querySelectorAll('.item-row'); 
            rows.forEach(row => {
                const select = row.querySelector('.product-select');
                const input = row.querySelector('.quantity-input');
                if (select && input && select.value) {
                    const price = Number(select.options[select.selectedIndex].getAttribute('data-price')) || 0;
                    const qty = Number(input.value) || 0;
                    total += price * qty;
                }
            });
            document.getElementById('total-display').innerText = 'Rp ' + total.toLocaleString();
        };

        const addItemRow = () => {
            const div = document.createElement('div');
            div.className = 'item-row flex gap-3 items-start p-3 bg-gray-50 rounded-lg border border-gray-100 animate-fade-in';
            div.innerHTML = `
                <div class="flex-1">
                    <select name="productId[]" class="product-select w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500 text-sm" required>
                        <option value="">-- Pilih Produk --</option>
                        ${productOptions}
                    </select>
                </div>
                <div class="w-24">
                    <input type="number" name="quantity[]" placeholder="Qty" class="quantity-input w-full border-gray-300 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500 text-sm" required min="1">
                </div>
                <button type="button" class="remove-item text-red-500 hover:text-red-700 p-2">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            `;
            itemsContainer.appendChild(div);
            lucide.createIcons();
            
            div.querySelector('.product-select').addEventListener('change', calculateTotal);
            div.querySelector('.quantity-input').addEventListener('input', calculateTotal);
            div.querySelector('.remove-item').addEventListener('click', () => {
                if (itemsContainer.querySelectorAll('.item-row').length > 1) {
                    div.remove();
                    calculateTotal();
                } else {
                    Toast.show('Minimal satu item harus ada', 'error');
                }
            });
        };

        document.getElementById('add-item-btn').addEventListener('click', addItemRow);
        
        // Add first row by default
        addItemRow();

        document.getElementById('order-form').onsubmit = (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            
            const productIds = formData.getAll('productId[]');
            const quantities = formData.getAll('quantity[]');
            
            const items = [];
            let total = 0;

            for(let i=0; i<productIds.length; i++) {
                if(productIds[i] && quantities[i]) {
                    const p = products.find(prod => prod.id === productIds[i]);
                    if(p) {
                        items.push({
                            productId: productIds[i],
                            quantity: Number(quantities[i])
                        });
                        total += p.price * Number(quantities[i]);
                    }
                }
            }

            if(items.length === 0) {
                Toast.show('Minimal satu produk harus dipilih', 'error');
                return;
            }

            db.addOrder({
                customerName: formData.get('customerName'),
                contact: formData.get('contact'),
                date: formData.get('date'),
                items: items,
                total: total,
                notes: formData.get('notes')
            });
            
            Toast.show('Pesanan baru berhasil dibuat');
            router.render();
            Modal.close();
        };
    },

    updateOrderStatus: (id, status) => {
        if (confirm(`Ubah status pesanan menjadi ${status}?`)) {
            const result = db.updateOrderStatus(id, status);
            if (result.success) {
                Toast.show(`Status pesanan diperbarui: ${status}`);
                router.render();
            } else {
                Toast.show(result.message || 'Gagal memperbarui status', 'error');
            }
        }
    },

    openProfileModal: () => {
        const settings = db.getSettings();
        Modal.show({
            title: 'Pengaturan Profil & Toko',
            fields: [
                { label: 'Nama Toko', name: 'shopName', value: settings.shopName, required: true },
                { label: 'Username Login', name: 'username', value: settings.username, required: true },
                { label: 'Password Login', name: 'password', value: settings.password, required: true, type: 'password' } // Note: Modal.show helper might need to support 'password' type if not already
            ],
            submitText: 'Simpan Perubahan',
            onSubmit: (data) => {
                db.updateSettings({
                    shopName: data.shopName,
                    username: data.username,
                    password: data.password
                });
                
                // Update UI elements
                document.querySelectorAll('.shop-name-display').forEach(el => el.innerText = data.shopName);
                document.title = `Sistem Manajemen ${data.shopName}`;
                
                Toast.show('Pengaturan berhasil disimpan');
            }
        });
    },

    // Customer Management Actions
    openAddCustomerModal: () => {
        Modal.show({
            title: 'Tambah Pelanggan Baru',
            fields: [
                { label: 'Nama Pelanggan', name: 'name', required: true },
                { label: 'Nomor Kontak', name: 'phone', required: false, placeholder: '08...' },
                { label: 'Alamat', name: 'address', required: false },
                { label: 'Catatan', name: 'notes', required: false, placeholder: 'Preferensi, dll...' }
            ],
            submitText: 'Simpan Pelanggan',
            onSubmit: (data) => {
                db.addCustomer(data);
                Toast.show('Pelanggan berhasil ditambahkan');
                router.render();
            }
        });
    },

    openEditCustomerModal: (id) => {
        const customer = db.getById('customers', id);
        if (!customer) return;

        Modal.show({
            title: 'Edit Data Pelanggan',
            fields: [
                { label: 'Nama Pelanggan', name: 'name', value: customer.name, required: true },
                { label: 'Nomor Kontak', name: 'phone', value: customer.phone, required: false },
                { label: 'Alamat', name: 'address', value: customer.address, required: false },
                { label: 'Catatan', name: 'notes', value: customer.notes, required: false }
            ],
            submitText: 'Update Data',
            onSubmit: (data) => {
                db.updateCustomer(id, data);
                Toast.show('Data pelanggan diperbarui');
                router.render();
            }
        });
    },

    openCustomerDetailModal: (id) => {
        const customer = db.getById('customers', id);
        if (!customer) return;

        const orders = db.getAll('orders') || [];
        const customerOrders = orders.filter(o => o.customerName === customer.name || o.customerId === id).sort((a, b) => new Date(b.date) - new Date(a.date));
        
        const totalSpent = customerOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
        const totalOrders = customerOrders.length;

        const root = document.getElementById('modal-root');
        root.innerHTML = `
            <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                <div class="relative bg-white rounded-xl shadow-lg max-w-4xl w-full m-4 p-6 animate-fade-in">
                    <div class="flex justify-between items-center mb-6">
                        <div>
                            <h3 class="text-xl font-bold text-gray-800">Profil Pelanggan</h3>
                            <p class="text-sm text-gray-500">Detail dan riwayat belanja</p>
                        </div>
                        <button type="button" onclick="Modal.close()" class="text-gray-400 hover:text-gray-600">
                            <i data-lucide="x" class="w-6 h-6"></i>
                        </button>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div class="bg-gray-50 p-4 rounded-lg">
                            <h4 class="text-xs font-semibold text-gray-500 uppercase mb-2">Informasi Kontak</h4>
                            <p class="font-bold text-gray-900 text-lg">${customer.name}</p>
                            <p class="text-sm text-gray-600">${customer.phone || '-'}</p>
                            <p class="text-sm text-gray-600 mt-1">${customer.address || '-'}</p>
                        </div>
                        <div class="bg-blue-50 p-4 rounded-lg">
                            <h4 class="text-xs font-semibold text-blue-600 uppercase mb-2">Total Belanja</h4>
                            <p class="font-bold text-blue-900 text-2xl">Rp ${totalSpent.toLocaleString()}</p>
                            <p class="text-sm text-blue-700 mt-1">${totalOrders} Pesanan</p>
                        </div>
                        <div class="bg-purple-50 p-4 rounded-lg">
                            <h4 class="text-xs font-semibold text-purple-600 uppercase mb-2">Status</h4>
                            <div class="flex items-center gap-2">
                                <span class="px-2 py-1 rounded bg-white text-xs font-bold border shadow-sm">
                                    ${totalSpent > 5000000 ? 'Platinum Member' : (totalSpent > 2000000 ? 'Gold Member' : (totalSpent > 500000 ? 'Silver Member' : 'New Member'))}
                                </span>
                            </div>
                            <p class="text-xs text-purple-700 mt-2 italic">"${customer.notes || 'Tidak ada catatan'}"</p>
                        </div>
                    </div>

                    <h4 class="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <i data-lucide="history" class="w-4 h-4"></i> Riwayat Pesanan
                    </h4>
                    <div class="overflow-x-auto border rounded-lg">
                        <table class="w-full text-sm text-left text-gray-500">
                            <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th class="px-4 py-3">ID</th>
                                    <th class="px-4 py-3">Tanggal</th>
                                    <th class="px-4 py-3">Item</th>
                                    <th class="px-4 py-3 text-right">Total</th>
                                    <th class="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${customerOrders.length === 0 ? '<tr><td colspan="5" class="px-4 py-8 text-center text-gray-400">Belum ada riwayat pesanan</td></tr>' : 
                                customerOrders.map(o => {
                                    const itemsSummary = o.items.map(i => {
                                        const p = db.getById('products', i.productId);
                                        return `${p ? p.name : 'Unknown'} (${i.quantity})`;
                                    }).join(', ');
                                    return `
                                    <tr class="bg-white border-b hover:bg-gray-50">
                                        <td class="px-4 py-3 font-mono text-xs">${o.id.split('_')[1] || o.id}</td>
                                        <td class="px-4 py-3">${new Date(o.date).toLocaleDateString('id-ID')}</td>
                                        <td class="px-4 py-3 text-gray-900">${itemsSummary}</td>
                                        <td class="px-4 py-3 text-right font-medium">Rp ${o.total.toLocaleString()}</td>
                                        <td class="px-4 py-3">
                                            <span class="px-2 py-1 rounded-full text-xs font-bold ${o.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
                                                ${o.status}
                                            </span>
                                        </td>
                                    </tr>
                                `}).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        lucide.createIcons();
    },

    deleteCustomer: (id) => {
        if (confirm('Hapus data pelanggan ini?')) {
            db.deleteCustomer(id);
            Toast.show('Pelanggan dihapus');
            router.render();
        }
    },

    printReceipt: (id) => {
        const order = db.getById('orders', id);
        if (!order) return;
        
        const settings = db.getSettings();
        const itemsHtml = order.items.map(item => {
            const product = db.getById('products', item.productId);
            const price = product ? product.price : 0;
            const subtotal = price * item.quantity;
            return `
                <tr>
                    <td style="padding: 5px 0;">${product ? product.name : 'Unknown'}</td>
                    <td style="padding: 5px 0; text-align: center;">${item.quantity}</td>
                    <td style="padding: 5px 0; text-align: right;">${price.toLocaleString()}</td>
                    <td style="padding: 5px 0; text-align: right;">${subtotal.toLocaleString()}</td>
                </tr>
            `;
        }).join('');

        const receiptHtml = `
            <html>
            <head>
                <title>Struk Pesanan #${order.id}</title>
                <style>
                    body { font-family: 'Courier New', monospace; font-size: 12px; max-width: 300px; margin: 0 auto; padding: 20px; }
                    .header { text-align: center; margin-bottom: 20px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
                    .shop-name { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
                    .meta { margin-bottom: 15px; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
                    .total { border-top: 1px dashed #000; padding-top: 10px; text-align: right; font-weight: bold; font-size: 14px; }
                    .footer { margin-top: 20px; text-align: center; font-size: 10px; }
                    @media print { .no-print { display: none; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="shop-name">${settings.shopName}</div>
                    <div>Struk Pesanan</div>
                </div>
                
                <div class="meta">
                    <div>No: #${order.id.split('_')[1]}</div>
                    <div>Tgl: ${new Date(order.date).toLocaleDateString('id-ID')}</div>
                    <div>Pelanggan: ${order.customerName}</div>
                </div>
                
                <table>
                    <thead>
                        <tr style="border-bottom: 1px solid #000;">
                            <th style="text-align: left;">Item</th>
                            <th style="text-align: center;">Qty</th>
                            <th style="text-align: right;">Hrg</th>
                            <th style="text-align: right;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                    </tbody>
                </table>
                
                <div class="total">
                    Total: Rp ${order.total.toLocaleString()}
                </div>
                
                <div class="footer">
                    Terima Kasih atas pesanan Anda!<br>
                    ${settings.shopName}
                </div>
                
                <div class="no-print" style="margin-top: 20px; text-align: center;">
                    <button onclick="window.print()" style="padding: 10px 20px; cursor: pointer;">Cetak Struk</button>
                    <button onclick="window.close()" style="padding: 10px 20px; cursor: pointer;">Tutup</button>
                </div>

                <script>
                    window.onload = function() { setTimeout(() => window.print(), 500); }
                </script>
            </body>
            </html>
        `;
        
        const popup = window.open('', '_blank', 'width=400,height=600');
        popup.document.write(receiptHtml);
        popup.document.close();
    },



    deleteOrder: (id) => {
        if (confirm('Hapus pesanan ini?')) {
            db.deleteOrder(id);
            Toast.show('Pesanan dihapus');
            router.render();
        }
    },

    // Holiday Management Actions
    openHolidayModal: () => {
        const holidays = db.getAll('holidays') || [];
        // Sort holidays by date
        holidays.sort((a, b) => new Date(a.date) - new Date(b.date));

        const holidayRows = holidays.map(h => `
            <tr class="border-b last:border-0">
                <td class="py-2 text-sm">${new Date(h.date).toLocaleDateString('id-ID')}</td>
                <td class="py-2 text-sm">${h.description}</td>
                <td class="py-2 text-right">
                    <button onclick="Actions.deleteHoliday('${h.id}')" class="text-red-500 hover:text-red-700 text-xs p-1 hover:bg-red-50 rounded">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        const root = document.getElementById('modal-root');
        root.innerHTML = `
            <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                <div class="relative bg-white rounded-xl shadow-lg max-w-lg w-full m-4 p-6 animate-fade-in">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-bold text-gray-800">Manajemen Hari Libur</h3>
                        <button type="button" onclick="Modal.close()" class="text-gray-400 hover:text-gray-600">
                            <i data-lucide="x" class="w-6 h-6"></i>
                        </button>
                    </div>
                    
                    <div class="mb-6">
                        <h4 class="text-sm font-bold text-gray-700 mb-2">Tambah Hari Libur</h4>
                        <form onsubmit="Actions.addHoliday(event)" class="flex gap-3 items-end bg-orange-50 p-4 rounded-xl border border-orange-100">
                            <div class="flex-1">
                                <label class="block text-xs font-bold text-orange-800 mb-1">Tanggal</label>
                                <input type="date" name="date" required class="w-full text-sm border-orange-200 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                            </div>
                            <div class="flex-[2]">
                                <label class="block text-xs font-bold text-orange-800 mb-1">Keterangan</label>
                                <input type="text" name="description" placeholder="Contoh: Idul Fitri" required class="w-full text-sm border-orange-200 rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500">
                            </div>
                            <button type="submit" class="bg-orange-600 hover:bg-orange-700 text-white p-2.5 rounded-lg transition-colors shadow-sm">
                                <i data-lucide="plus" class="w-5 h-5"></i>
                            </button>
                        </form>
                    </div>

                    <div>
                        <h4 class="text-sm font-bold text-gray-700 mb-2">Daftar Hari Libur</h4>
                        <div class="bg-gray-50 rounded-lg p-4 border border-gray-100 max-h-60 overflow-y-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="text-xs text-gray-500 text-left border-b border-gray-200">
                                        <th class="pb-2 font-medium">Tanggal</th>
                                        <th class="pb-2 font-medium">Keterangan</th>
                                        <th class="pb-2 text-right font-medium">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${holidayRows || '<tr><td colspan="3" class="text-center text-xs text-gray-400 py-4 italic">Belum ada hari libur</td></tr>'}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
        lucide.createIcons();
    },

    addHoliday: (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const date = formData.get('date');
        const description = formData.get('description');

        if (db.isHoliday(date)) {
            Toast.show('Hari libur untuk tanggal ini sudah ada', 'error');
            return;
        }

        db.addHoliday({ date, description });
        Toast.show('Hari libur ditambahkan');
        
        // Refresh modal
        Actions.openHolidayModal();
        
        // Refresh page if on attendance
        if (router.currentPage === 'attendance') router.render();
    },

    deleteHoliday: (id) => {
        if (confirm('Hapus hari libur ini?')) {
            db.deleteHoliday(id);
            Toast.show('Hari libur dihapus');
            
            // Refresh modal
            Actions.openHolidayModal();
            
            // Refresh page if on attendance
            if (router.currentPage === 'attendance') router.render();
        }
    },

    setAttendanceView: (mode) => {
        if (!window.attState) window.attState = { mode: 'daily', month: new Date().getMonth() + 1, year: new Date().getFullYear() };
        window.attState.mode = mode;
        router.render();
    },

    setAttendanceMonth: (e) => {
        const [year, month] = e.target.value.split('-');
        if (!window.attState) window.attState = { mode: 'monthly' };
        window.attState.year = Number(year);
        window.attState.month = Number(month);
        router.render();
    }
};

// Initial Render
document.addEventListener('DOMContentLoaded', () => {
    // Set date
    document.getElementById('current-date').innerText = new Date().toLocaleDateString('id-ID', { 
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });

    if (Auth.check()) {
        router.navigate('dashboard');
    }
});
