# Dashboard

`/dasbor` shows only what the Shopee Open API returns. Shopee doesn't know what the goods cost the seller, so there is no profit figure. Sales made on WhatsApp are not included.

| On screen | Shopee API call | How it is worked out |
|---|---|---|
| Penjualan, Pesanan, Barang terjual, Rata-rata | `order.get_order_list`, `order.get_order_detail` | Item price × quantity. Cancelled and unpaid orders are left out |
| Uang yang diterima | `payment.get_escrow_detail_batch` | Completed orders only. "Penyesuaian lain" is whatever is needed to reach the amount Shopee paid, such as shipping differences, tax or refunds |
| Status pesanan | `order.get_order_detail` | All orders placed in the period |
| Produk terlaris | `order.get_order_detail` | Ranked by sales value |
| Stok dan penilaian produk | `product.get_item_list`, `get_item_base_info`, `get_item_extra_info`, `get_model_list` | Days left = stock ÷ average daily sales over the last 30 days, or since the first order in a new shop. Variants show the lowest price that is in stock |
| Pembeli | `order.get_order_detail` | Share of buyers who had bought before |
| Batal dan dikembalikan | `order.get_order_detail`, `returns.get_return_list` | Reasons come from Shopee |
| Kesehatan toko | `account_health.get_shop_performance` | Shown when Shopee returns it |

Dates follow Jakarta time. Comparisons use equal periods: 1 to 12 May is compared with 1 to 12 April, and a day with the same weekday a week earlier. Today is still running, so it is left out of percentages.

## Sync

- Shopee allows 15 days of orders per request, so history is read in 15-day steps by order date.
- After that, only orders that changed since the last sync are read.
- Returns from the last 60 days are read again each time, because their status can change late.
- If Shopee refuses the payout details, stock and prices are still updated and the payouts are tried again a day later.
- A warning appears when the data is more than 36 hours old.
- Progress is saved after every step.
- Access tokens are renewed automatically. A renewal token works only once, so a database lock makes sure one process renews at a time.

## Buyer privacy

Names, addresses and phone numbers are never requested or stored. Each buyer becomes a one-way code used only to count repeat buyers.

## Limits

- Shopee may ask the owner to renew the shop's authorisation from time to time. The dashboard then asks to connect again.
- The field names were checked against a published Shopee SDK and tested against a fake server, not yet against a live shop.
