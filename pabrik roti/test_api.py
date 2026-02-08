import requests
import json

try:
    print("Testing API Connection to Database...")
    response = requests.get('http://localhost:3000/api/products')
    
    if response.status_code == 200:
        products = response.json()
        print(f"\n✅ Sukses! Berhasil mengambil {len(products)} produk dari database via API.")
        print("-" * 50)
        for p in products:
            print(f"ID: {p['id']} | Nama: {p['name']} | Stok: {p['stock']} | Harga: Rp {p['price']}")
        print("-" * 50)
    else:
        print(f"❌ Gagal: Status Code {response.status_code}")

except Exception as e:
    print(f"❌ Error: {e}")
    print("Pastikan server.py sedang berjalan!")
