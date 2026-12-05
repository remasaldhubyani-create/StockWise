// Product: one row of the "products" table, with methods for the alerts.
// Renad: the product data.   Remas: isLowStock() and the expiry methods.
export default class Product {
  static EXPIRY_DAYS = 7; // show an expiry alert 7 days before

  constructor(row) {
    this.id = row.id;
    this.name = row.name;
    this.categoryId = row.category_id;
    this.category = row.category;
    this.quantity = Number(row.quantity);
    this.minQuantity = Number(row.min_quantity);
    this.expiryDate = row.expiry_date; // "YYYY-MM-DD"
  }

  isLowStock() {
    return this.quantity < this.minQuantity;
  }

  // days from today until the expiry date (negative = already expired)
  daysToExpiry() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(this.expiryDate + "T00:00:00");
    return Math.round((expiry - today) / (1000 * 60 * 60 * 24));
  }

  isExpiringSoon() {
    return this.daysToExpiry() <= Product.EXPIRY_DAYS;
  }

  expiryText() {
    const days = this.daysToExpiry();
    if (days < 0) {
      return "Expired";
    }
    if (days === 0) {
      return "Expires today";
    }
    return `Expires in ${days} day(s)`;
  }
}
