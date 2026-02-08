
const STORE_KEY = 'pabrik_roti_db';

const defaultData = {
    settings: {
        shopName: 'Nisa Bakery',
        username: 'admin',
        password: 'admin123'
    },
    inventory: [
        { id: 'inv_1', name: 'Tepung Terigu', unit: 'kg', quantity: 100, minStock: 20 },
        { id: 'inv_2', name: 'Gula Pasir', unit: 'kg', quantity: 50, minStock: 10 },
        { id: 'inv_4', name: 'Ragi', unit: 'gram', quantity: 500, minStock: 100 },
        { id: 'inv_5', name: 'Mentega', unit: 'kg', quantity: 30, minStock: 5 },
        { id: 'inv_7', name: 'Kalsium', unit: 'gram', quantity: 1000, minStock: 100 },
        { id: 'inv_9', name: 'Garam', unit: 'kg', quantity: 10, minStock: 1 },
        { id: 'inv_10', name: 'Susu Bubuk', unit: 'gram', quantity: 1000, minStock: 100 }
    ],
    products: [
        { 
            id: 'prod_1', 
            name: 'Roti Tawar', 
            price: 15000, 
            stock: 10
        },
        { 
            id: 'prod_2', 
            name: 'Roti Manis Coklat', 
            price: 8000, 
            stock: 5
        }
    ],
    orders: [
        { id: 'ord_1', customerName: 'Ibu Ratna', contact: '08123456789', date: '2026-02-10', items: [{productId: 'prod_1', quantity: 50}], status: 'Pending', deliveryStatus: 'Waiting', total: 750000, notes: 'Dikemas satuan plastik' }
    ],
    production: [
        { id: 'prod_run_1', date: new Date().toISOString(), productId: 'prod_1', quantity: 20, status: 'Completed' },
        { id: 'prod_run_2', date: new Date().toISOString(), productId: 'prod_2', quantity: 50, status: 'In Progress' }
    ],
    employees: [
        { 
            id: 'emp_1', 
            name: 'Budi Santoso', 
            role: 'Baker', 
            salary: 3500000, 
            joinDate: '2025-01-10',
            phone: '081234567890',
            address: 'Jl. Merdeka No. 10',
            status: 'Aktif'
        },
        { 
            id: 'emp_2', 
            name: 'Siti Aminah', 
            role: 'Kasir', 
            salary: 3000000, 
            joinDate: '2025-02-01',
            phone: '089876543210',
            address: 'Jl. Sudirman No. 5',
            status: 'Aktif'
        }
    ],
    customers: [
        { id: 'cust_1', name: 'Ibu Ratna', phone: '08123456789', address: 'Jl. Melati No. 5', notes: 'Langganan Roti Tawar' },
        { id: 'cust_2', name: 'Warung Pak Joko', phone: '08129876543', address: 'Pasar Baru Blok A', notes: 'Reseller' }
    ],
    finance: [
        { id: 'fin_1', date: '2026-02-01', type: 'expense', amount: 5000000, description: 'Belanja Bahan Baku Awal' },
        { id: 'fin_2', date: '2026-02-04', type: 'income', amount: 1500000, description: 'Penjualan Harian' }
    ],
    attendance: [],
    holidays: []
};

class Store {
    constructor() {
        // Use relative path so it works on localhost and mobile IP automatically
        this.apiUrl = '/api';
        this.data = this.load();
    }

    async init() {
        try {
            const [invRes, empRes, prodRes, ordRes, prodRunRes, custRes, finRes, attRes, holRes] = await Promise.all([
                fetch(`${this.apiUrl}/inventory`),
                fetch(`${this.apiUrl}/employees`),
                fetch(`${this.apiUrl}/products`),
                fetch(`${this.apiUrl}/orders`),
                fetch(`${this.apiUrl}/production`),
                fetch(`${this.apiUrl}/customers`),
                fetch(`${this.apiUrl}/finance`),
                fetch(`${this.apiUrl}/attendance`),
                fetch(`${this.apiUrl}/holidays`)
            ]);

            if (invRes.ok) this.data.inventory = await invRes.json();
            if (empRes.ok) this.data.employees = await empRes.json();
            if (prodRes.ok) this.data.products = await prodRes.json();
            if (ordRes.ok) this.data.orders = await ordRes.json();
            if (prodRunRes.ok) this.data.production = await prodRunRes.json();
            if (custRes.ok) this.data.customers = await custRes.json();
            if (finRes.ok) this.data.finance = await finRes.json();
            if (attRes.ok) this.data.attendance = await attRes.json();
            if (holRes.ok) this.data.holidays = await holRes.json();
            
            console.log('Connected to Backend Database');
        } catch (error) {
            console.error('Backend connection failed:', error);
            // Fallback to local data is already handled by constructor -> load()
        }
    }

    load() {
        const stored = localStorage.getItem(STORE_KEY);
        if (stored) {
            const data = JSON.parse(stored);
            
            // Auto-migration: Add missing default inventory items
            if (data.inventory) {
                const existingNames = new Set(data.inventory.map(i => i.name));
                let modified = false;
                
                defaultData.inventory.forEach(defItem => {
                    if (!existingNames.has(defItem.name)) {
                        // Use a new ID to ensure uniqueness if necessary, or use default ID if sure no conflict
                        // Safe approach: Generate new ID if default ID might conflict, but here we can try to keep it simple.
                        // Let's just append.
                        const newItem = { ...defItem };
                        // Ensure ID is unique
                        if (data.inventory.some(i => i.id === newItem.id)) {
                             newItem.id = 'inv_' + Math.random().toString(36).substr(2, 9);
                        }
                        data.inventory.push(newItem);
                        modified = true;
                    }
                });
                
                if (modified) {
                    localStorage.setItem(STORE_KEY, JSON.stringify(data));
                }
            }
            
            // Auto-migration: Remove deprecated items (Telur)
            if (data.inventory) {
                const deprecated = ['Telur'];
                const initialLen = data.inventory.length;
                data.inventory = data.inventory.filter(i => !deprecated.includes(i.name));
                
                if (data.inventory.length !== initialLen) {
                    localStorage.setItem(STORE_KEY, JSON.stringify(data));
                }
            }

            return data;
        } else {
            localStorage.setItem(STORE_KEY, JSON.stringify(defaultData));
            return defaultData;
        }
    }

    save() {
        localStorage.setItem(STORE_KEY, JSON.stringify(this.data));
    }

    getSettings() {
        return this.data.settings || defaultData.settings;
    }

    updateSettings(newSettings) {
        this.data.settings = { ...this.data.settings, ...newSettings };
        this.save();
    }

    // Generic Getters
    getAll(collection) {
        return this.data[collection] || [];
    }

    getById(collection, id) {
        return this.data[collection].find(item => item.id === id);
    }

    // Inventory Actions
    updateStock(id, amount, operation = 'add') {
        const item = this.getById('inventory', id);
        if (item) {
            const newQty = operation === 'add' ? item.quantity + Number(amount) : item.quantity - Number(amount);
            // Optimistic update
            item.quantity = newQty;
            this.save(); // Update local cache
            
            // Sync with Backend
            this.updateInventoryItem(id, { quantity: newQty });
            return true;
        }
        return false;
    }

    async addInventoryItem(item) {
        // Generate ID if not present
        if (!item.id) {
            item.id = 'inv_' + Date.now();
        }

        // Optimistic update
        this.data.inventory.push(item);
        this.save();

        // Background sync
        fetch(`${this.apiUrl}/inventory`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        }).then(async res => {
            if (!res.ok) throw new Error('Server error');
        }).catch(e => {
            console.error('Sync failed', e);
        });

        return item;
    }

    async updateInventoryItem(id, updates) {
        // Optimistic update
        const item = this.getById('inventory', id);
        if (item) {
            Object.assign(item, updates);
            this.save();
            
            // Background sync
            fetch(`${this.apiUrl}/inventory/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            }).catch(e => console.error('Sync failed', e));
            
            return true;
        }
        return false;
    }

    async deleteInventoryItem(id) {
        // Optimistic update
        this.data.inventory = this.data.inventory.filter(i => i.id !== id);
        this.save();

        // Background sync
        fetch(`${this.apiUrl}/inventory/${id}`, {
            method: 'DELETE'
        }).catch(e => console.error('Sync failed', e));
    }

    // Product Actions
    async addProduct(product) {
        const newProduct = { 
            ...product, 
            id: 'prod_' + Date.now(), 
            stock: Number(product.stock) || 0 
        };
        this.data.products.push(newProduct);
        this.save();

        try {
            const res = await fetch(`${this.apiUrl}/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProduct)
            });
            // If backend returns new ID, could update here
        } catch (e) {
            console.error('Sync failed', e);
        }
        return newProduct;
    }

    async updateProduct(id, updates) {
        const item = this.getById('products', id);
        if (item) {
            Object.assign(item, updates);
            this.save();
            
            fetch(`${this.apiUrl}/products/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            }).catch(e => console.error('Sync failed', e));
            return true;
        }
        return false;
    }

    async updateProductRecipe(id, recipe) {
        return this.updateProduct(id, { recipe });
    }

    async deleteProduct(id) {
        this.data.products = this.data.products.filter(p => p.id !== id);
        this.save();
        
        fetch(`${this.apiUrl}/products/${id}`, {
            method: 'DELETE'
        }).catch(e => console.error('Sync failed', e));
    }

    // Production Actions
    async addProduction(run) {
        const newRun = { 
            ...run, 
            id: 'run_' + Date.now(), 
            date: new Date().toISOString(),
            status: 'Planned' 
        };
        this.data.production.unshift(newRun);
        this.save();
        
        try {
            await fetch(`${this.apiUrl}/production`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newRun)
            });
        } catch (e) { console.error('Sync failed', e); }
        
        return newRun;
    }

    async completeProduction(id) {
        const run = this.getById('production', id);
        if (run && run.status !== 'Completed') {
            const product = this.getById('products', run.productId);
            
            // Check Recipe & Stock Availability
            if (product && product.recipe && product.recipe.length > 0) {
                const multiplier = Number(run.quantity); // Production quantity (e.g., in Kg)
                
                // 1. Check if we have enough stock for all ingredients
                for (const item of product.recipe) {
                    const invItem = this.getById('inventory', item.inventoryId);
                    const requiredAmount = Number(item.amount) * multiplier;
                    
                    if (!invItem || invItem.quantity < requiredAmount) {
                        return { 
                            success: false, 
                            message: `Stok bahan tidak cukup: ${invItem ? invItem.name : 'Bahan tidak ditemukan'} (Butuh: ${requiredAmount}, Ada: ${invItem ? invItem.quantity : 0})` 
                        };
                    }
                }

                // 2. Deduct Stock
                for (const item of product.recipe) {
                    const invItem = this.getById('inventory', item.inventoryId);
                    const requiredAmount = Number(item.amount) * multiplier;
                    invItem.quantity -= requiredAmount;
                    this.updateInventoryItem(invItem.id, { quantity: invItem.quantity });
                }
            }

            run.status = 'Completed';
            
            // Increase Product Stock
            if (product) {
                if (!product.stock) product.stock = 0;
                const yieldPerBatch = Number(product.yield) || 1;
                product.stock += (Number(run.quantity) * yieldPerBatch);
                this.updateProduct(product.id, { stock: product.stock });
            }

            this.save();
            
            fetch(`${this.apiUrl}/production/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'Completed' })
            }).catch(e => console.error('Sync failed', e));

            return { success: true };
        }
        return { success: false, message: 'Produksi tidak ditemukan atau sudah selesai' };
    }

    async deleteProduction(id) {
        this.data.production = this.data.production.filter(p => p.id !== id);
        this.save();
        
        fetch(`${this.apiUrl}/production/${id}`, {
            method: 'DELETE'
        }).catch(e => console.error('Sync failed', e));
    }

    // Employee Actions
    async addEmployee(employee) {
        // Generate ID if not present
        if (!employee.id) {
            employee.id = 'emp_' + Date.now();
        }

        // Optimistic update
        this.data.employees.push(employee);
        this.save();

        // Background Sync
        fetch(`${this.apiUrl}/employees`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(employee)
        }).then(async res => {
            if (!res.ok) throw new Error('Server error');
            // Optional: update with server response if needed
        }).catch(e => {
            console.error('Sync failed', e);
            // We keep the local data even if sync fails
        });
        
        return employee;
    }

    async updateEmployee(id, updates) {
        const item = this.getById('employees', id);
        if (item) {
            Object.assign(item, updates);
            this.save();
            
            // Sync
            fetch(`${this.apiUrl}/employees/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            }).catch(e => console.error('Sync failed', e));

            return true;
        }
        return false;
    }

    async deleteEmployee(id) {
        this.data.employees = this.data.employees.filter(e => e.id !== id);
        this.save();
        
        // Sync
        fetch(`${this.apiUrl}/employees/${id}`, {
            method: 'DELETE'
        }).catch(e => console.error('Sync failed', e));
    }

    // Attendance Actions
    async markAttendance(data) {
        if (!this.data.attendance) this.data.attendance = [];
        
        // Remove existing record for same employee and date to avoid duplicates
        this.data.attendance = this.data.attendance.filter(
            a => !(a.employeeId === data.employeeId && a.date === data.date)
        );

        const newRecord = {
            ...data,
            id: 'att_' + Date.now() + Math.random().toString(36).substr(2, 5)
        };
        this.data.attendance.push(newRecord);
        this.save();

        try {
            await fetch(`${this.apiUrl}/attendance`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newRecord)
            });
        } catch (e) { console.error('Sync failed', e); }
    }

    getAttendance(date) {
        return (this.data.attendance || []).filter(a => a.date === date);
    }

    getAttendanceByMonth(month, year) {
        return (this.data.attendance || []).filter(a => {
            const [y, m, d] = a.date.split('-').map(Number);
            return m === Number(month) && y === Number(year);
        });
    }

    // Holiday Actions
    async addHoliday(holiday) {
        if (!this.data.holidays) this.data.holidays = [];
        const newHoliday = { ...holiday, id: 'hol_' + Date.now() };
        this.data.holidays.push(newHoliday);
        this.save();
        
        fetch(`${this.apiUrl}/holidays`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newHoliday)
        }).catch(e => console.error('Sync failed', e));
    }

    async deleteHoliday(id) {
        if (!this.data.holidays) return;
        this.data.holidays = this.data.holidays.filter(h => h.id !== id);
        this.save();
        
        fetch(`${this.apiUrl}/holidays/${id}`, {
            method: 'DELETE'
        }).catch(e => console.error('Sync failed', e));
    }

    isHoliday(date) {
        return (this.data.holidays || []).find(h => h.date === date);
    }

    // Customer Actions
    async addCustomer(customer) {
        if (!this.data.customers) this.data.customers = [];
        const newCustomer = { ...customer, id: 'cust_' + Date.now() };
        this.data.customers.push(newCustomer);
        this.save();
        
        fetch(`${this.apiUrl}/customers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCustomer)
        }).catch(e => console.error('Sync failed', e));
    }

    async updateCustomer(id, updates) {
        const item = this.getById('customers', id);
        if (item) {
            Object.assign(item, updates);
            this.save();
            
            fetch(`${this.apiUrl}/customers/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            }).catch(e => console.error('Sync failed', e));
            return true;
        }
        return false;
    }

    async deleteCustomer(id) {
        if (!this.data.customers) return;
        this.data.customers = this.data.customers.filter(c => c.id !== id);
        this.save();
        
        fetch(`${this.apiUrl}/customers/${id}`, {
            method: 'DELETE'
        }).catch(e => console.error('Sync failed', e));
    }

    // Finance Actions
    async addTransaction(transaction) {
        const newTransaction = { 
            date: new Date().toISOString().split('T')[0], // Default date
            ...transaction, 
            id: 'fin_' + Date.now() 
        };
        this.data.finance.unshift(newTransaction);
        this.save();
        
        fetch(`${this.apiUrl}/finance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTransaction)
        }).catch(e => console.error('Sync failed', e));
    }

    getFinancialSummary() {
        const income = this.data.finance.filter(f => f.type === 'income').reduce((sum, item) => sum + item.amount, 0);
        const expense = this.data.finance.filter(f => f.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
        return { income, expense, profit: income - expense };
    }

    async updateTransaction(id, updates) {
        const item = this.getById('finance', id);
        if (item) {
            Object.assign(item, updates);
            this.save();
            
            fetch(`${this.apiUrl}/finance/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            }).catch(e => console.error('Sync failed', e));
            return true;
        }
        return false;
    }

    async deleteTransaction(id) {
        this.data.finance = this.data.finance.filter(f => f.id !== id);
        this.save();
        
        fetch(`${this.apiUrl}/finance/${id}`, {
            method: 'DELETE'
        }).catch(e => console.error('Sync failed', e));
    }

    // Special Orders Actions
    async addOrder(order) {
        const newOrder = {
            ...order,
            id: 'ord_' + Date.now(),
            status: 'Pending',
            deliveryStatus: 'Waiting'
        };
        if (!this.data.orders) this.data.orders = [];
        this.data.orders.unshift(newOrder);
        this.save();
        
        try {
            await fetch(`${this.apiUrl}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newOrder)
            });
        } catch (e) {
            console.error('Sync failed', e);
        }
        return newOrder;
    }

    async updateOrder(id, updates) {
        const order = this.getById('orders', id);
        if (order) {
            Object.assign(order, updates);
            this.save();
            
            fetch(`${this.apiUrl}/orders/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            }).catch(e => console.error('Sync failed', e));

            return true;
        }
        return false;
    }

    async updateDeliveryStatus(id, status) {
        const order = this.getById('orders', id);
        if (order) {
            order.deliveryStatus = status;
            this.save();
            
            fetch(`${this.apiUrl}/orders/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ deliveryStatus: status })
            }).catch(e => console.error('Sync failed', e));

            return true;
        }
        return false;
    }

    async updateOrderStatus(id, status) {
        const order = this.getById('orders', id);
        if (order) {
            // Logic validation for 'Completed' status
            if (status === 'Completed' && order.status !== 'Completed') {
                // Check stock availability first
                for (const item of order.items) {
                    const product = this.getById('products', item.productId);
                    if (!product || product.stock < item.quantity) {
                        return { 
                            success: false, 
                            message: `Stok tidak cukup untuk produk: ${product ? product.name : 'Unknown'}` 
                        };
                    }
                }

                // Deduct stock
                for (const item of order.items) {
                    const product = this.getById('products', item.productId);
                    product.stock -= Number(item.quantity);
                    this.updateProduct(product.id, { stock: product.stock });
                }

                // Add to finance
                this.addTransaction({
                    type: 'income',
                    category: 'Penjualan',
                    amount: order.total,
                    description: `Pelunasan Pesanan: ${order.customerName} (${order.id})`
                });
            }

            order.status = status;
            this.save();
            
            fetch(`${this.apiUrl}/orders/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: status })
            }).catch(e => console.error('Sync failed', e));

            return { success: true };
        }
        return { success: false, message: 'Pesanan tidak ditemukan' };
    }

    async deleteOrder(id) {
        if (!this.data.orders) return;
        this.data.orders = this.data.orders.filter(o => o.id !== id);
        this.save();
        
        fetch(`${this.apiUrl}/orders/${id}`, {
            method: 'DELETE'
        }).catch(e => console.error('Sync failed', e));
    }
    
    // Reset Data (Debugging)
    reset() {
        localStorage.setItem(STORE_KEY, JSON.stringify(defaultData));
        this.data = defaultData;
        window.location.reload();
    }
}

window.db = new Store();
