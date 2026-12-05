# StockWise – Inventory Management System (CS382)

React (SPA) + jQuery `$.ajax` + PHP OOP + MySQL

## How to run it

### 1) Database
1. Start MySQL (MAMP, Laragon or XAMPP).
2. Open phpMyAdmin. Click **Import** and choose `database/inventory_db.sql`.
3. Open `server/config.php`. Write your MySQL port and password:
   - MAMP: port `8889`, password `root`
   - Laragon / XAMPP: port `3306`, empty password `''`

### 2) PHP (back end)
Open a Terminal in the `server` folder. Write:
```
php -S 127.0.0.1:8000
```

### 3) React (front end)
Open a second Terminal in the project folder. Write:
```
npm install
npm run dev
```
Then open: http://localhost:5173

## Test accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@stockwise.com | Admin@123 |
| Staff | staff@stockwise.com | Staff@123 |

## Files
```
database/
└─ inventory_db.sql        4 tables + test data

server/                    (PHP OOP)
├─ config.php              Database settings
├─ bootstrap.php           Loads the classes and opens the connection
├─ classes/
│  ├─ Database.php         Connects to MySQL (PDO)                    - All
│  ├─ Response.php         Sends the answer as JSON                   - All
│  ├─ Auth.php             Session and role check                     - Fay
│  ├─ User.php             Log in, create account, users and roles    - Fay
│  ├─ Category.php         Categories (list, add, edit, delete)       - Renad
│  ├─ Product.php          Products (list, add, edit, delete)         - Renad
│  └─ Stock.php            Stock In / Stock Out and reports           - Remas
└─ api/
   ├─ auth.php             login / signup / logout / me / users / role - Fay
   ├─ products.php         List, search, add, edit, delete product    - Renad
   ├─ categories.php       List, add, edit, delete category           - Renad
   ├─ stock.php            Stock in and stock out                     - Remas
   └─ reports.php          Reports (admin: all, staff: their own)     - Remas

src/                       (React)
├─ main.jsx, App.jsx       App keeps the user and the page (useState)
├─ index.css               Styles (+ print style for the PDF)
├─ classes/                (JavaScript OOP)
│  ├─ ApiClient.js         All requests to PHP with $.ajax            - All
│  ├─ User.js              User and Admin extends User                - Fay
│  └─ Product.js           isLowStock() and isExpiringSoon()          - Renad + Remas
├─ components/
│  ├─ Navbar.jsx           Links for each role                        - Fay
│  └─ CategoriesSection.jsx Categories inside the Manage page         - Renad
├─ pages/
│  ├─ Login.jsx, Signup.jsx                                           - Fay
│  ├─ Manage.jsx           Users and roles (Fay) + Categories (Renad)
│  ├─ Products.jsx, ProductForm.jsx (add + edit)                      - Renad
│  ├─ ProductDetails.jsx   Product info, Edit, Delete (Renad) + Stock In/Out (Remas)
│  ├─ Home.jsx             Dashboard and alerts                       - Remas
│  └─ Reports.jsx          Reports and My reports + Download PDF      - Remas
└─ utils/validation.js     Checks the forms
```

## What each member built
| Member | Features |
|---|---|
| Fay | Sign up, Log in, Log out, roles, admin pages are protected, Manage users and their roles |
| Renad | Products list, search, filter, add, edit and delete product, manage categories |
| Remas | Stock In / Out, low-stock alert, expiry alert, dashboard, Reports and My reports, Download PDF |

## Download PDF
On the Reports page, click **Download PDF**. The print window opens. Choose **Save as PDF**.
