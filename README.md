# MSK Electric & Electronics — Shop Inventory, Billing, Distributor & Quotation System

Full-stack shop management web app (desktop + iPhone + Android responsive) with a public landing page, JWT + BCrypt-secured admin panel, DB-backed categories, inventory & stock expense tracking, distributor & supplier payment ledger, sequential billing (`बिल पावती`), Udhar (`उधार / बाकी`) ledger & WhatsApp reminders, quotations (`कोटेशन / अंदाजपत्रक`) with one-click Convert to Bill, Daily/Weekly/Monthly Sales–Profit–Growth reports with CSV export, backend SQL pagination, and Marathi PDF generation.

---

## Project Structure

```text
MSK_Electric_Electronics/
├── .gitignore                  # Root ignore rules (secrets, node_modules, target, dist, logs, IDEs)
├── backend/                    # Spring Boot 4.2.1 (Java 21 + MySQL + Spring Security + JWT + BCrypt)
│   ├── .env                    # Local MySQL & JWT secrets (gitignored)
│   ├── .env.example            # Template for .env
│   └── src/main/java/com/example/MSK_Electric_Electronics/
│       ├── config/             # CorsConfig (CORS bean from .env)
│       ├── controller/         # Auth, Category, Customer, Dashboard, Distributor, Product, Quotation, Report, Sale, ShopSetting
│       ├── dto/                # Typed Java record DTOs + generic PageResponse<T>
│       ├── entity/             # AdminUser, Category, Product, StockTransaction, Distributor, DistributorPayment, Customer, Sale, SaleItem, Payment, Quotation, QuotationItem, ShopSetting
│       ├── enums/              # PaymentMode (CASH, UPI, CARD, OTHER, CREDIT), QuotationStatus, StockShortageAction, StockTransactionType
│       ├── exception/          # GlobalExceptionHandler + custom exceptions
│       ├── mapper/             # Entity -> DTO mappers (AdminUser, Category, Customer, Distributor, Product, Quotation, Sale, ShopSetting)
│       ├── repository/         # Spring Data JPA repositories (with paginated & search queries)
│       ├── security/           # SecurityConfig, JwtService, JwtAuthenticationFilter, SecurityErrorHandlers
│       ├── service/            # Auth, Category, Customer, Dashboard, Distributor, Product, Quotation, Report, Sale, ShopSetting
│       │   └── report/         # ReportMath, ReportGrowthCalculator, ReportBreakdownAggregator
│       ├── util/               # StringUtils, PageUtils
│       └── validator/          # Domain validators (Auth, Category, Customer, Distributor, Product, Quotation, Sale, ShopSetting, ValidationConstants)
└── frontend/                   # React 19 + Vite 8 (Mobile-responsive for iPhone & Android)
    ├── .env                    # API base URL (gitignored)
    ├── .env.example            # Template for .env
    ├── index.html              # iOS/Android viewport, theme-color, apple-touch-icon meta tags
    ├── public/                 # Favicon & touch icon (msk-logo.jpg)
    └── src/
        ├── api/                # httpClient + domain APIs (auth, category, customer, dashboard, distributor, product, quotation, report, sale, settings)
        ├── assets/             # Bundled shop logo (msk-logo.jpg)
        ├── components/         # Shared UI (Layout, Modal, FieldError, Feedback, Icons, StatusBadge, StockShortageModal, BillReceiptModal, Toast)
        │   ├── billing/        # CustomerSelectCard, CartItemsCard, BillSummaryCard, BillsFilterBar, BillsTable, RecordPaymentModal
        │   ├── categories/     # CategoriesTable, CategoryFormModal
        │   ├── common/         # ProductSearchPicker, DistributorSearchPicker, PaginationBar
        │   ├── customers/      # CustomersTable, CustomerFormModal, CustomerLedgerModal, DuplicateCustomerModal
        │   ├── distributors/   # DistributorsSummaryCards, DistributorsTable, DistributorFormModal, DistributorPaymentModal, DistributorLedgerModal, DistributorStockEntriesTable, DistributorPaymentsTable
        │   ├── home/           # HomeNavbar, HomeHero, HomeProductsSection, HomeContactSection
        │   ├── inventory/      # ProductsTable, ProductFormModal, RestockModal, DistributorPurchaseFields, StockHistoryTable
        │   ├── quotations/     # QuotationsTable, QuotationFormModal, QuotationPreviewModal
        │   ├── reports/        # ReportFilterBar, ReportSummaryCards, PaymentBreakdownCard, GrowthBadge, GrowthComparisonCards, ReportTable, ReportCustomersSection
        │   └── settings/       # ShopDetailsCard, AdminProfileCard, ChangePasswordCard
        ├── constants/          # appConstants.js, paymentConstants.js
        ├── hooks/              # useToast.js
        ├── pages/              # HomePage, LoginPage, DashboardPage, NewBillPage, QuotationsPage, InventoryPage, DistributorsPage, BillsPage, CustomersPage, ReportsPage, SettingsPage
        ├── styles/             # variables.css, global.css, ui.css, home.css, responsive.css, print.css
        └── utils/              # formatters.js, whatsapp.js, shopUtils.js, csvExport.js, reportCsvExport.js
            ├── pdf/            # pdfEngine.js + isolated Bill (billPdfTemplate/Generator) & Quotation (quotationPdfTemplate/Generator)
            └── validators/     # Domain form validators (auth, billing, category, customer, distributor, product, quotation, settings, validationHelpers, index)
```

---

## Technical Setup (English)

### 1. Configure `backend/.env`
```env
SERVER_PORT=8080
DB_HOST=localhost
DB_PORT=3306
DB_NAME=MSKElectromnicsShop
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
JWT_SECRET=your_strong_base64_secret
JWT_EXPIRATION_MS=86400000
```

### 2. Run Backend & Add Admin Row Manually
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Hibernate creates `MSKElectromnicsShop` and all tables automatically (`ddl-auto: update`). There is **no auto-seeded admin** and **no registration endpoint** — insert your admin account directly into MySQL using a **BCrypt** hash:

```sql
USE MSKElectromnicsShop;

INSERT INTO admin_users (username, password, role, active, created_at)
VALUES ('your_admin_username', '$2a$12$YOUR_BCRYPT_HASH_HERE', 'ADMIN', b'1', NOW());
```

If upgrading an older database where `payment_mode` was created as a MySQL `ENUM` (before `OTHER` was added):
```sql
ALTER TABLE sales MODIFY COLUMN payment_mode VARCHAR(20) NOT NULL;
ALTER TABLE payments MODIFY COLUMN payment_mode VARCHAR(20) NOT NULL;
```

### 3. Run Frontend
```powershell
cd frontend
npm.cmd run dev
```
Open `http://localhost:5173` — visitors see the public Home Page, and the owner signs in from the top-right **Login** button.

---

# प्रकल्प माहिती आणि वापरण्याची सोपी पद्धत (मराठी मार्गदर्शक)

**MSK Electric & Electronics — Shop Manager** हे इलेक्ट्रिक आणि इलेक्ट्रॉनिक्स दुकानाचे संपूर्ण ऑनलाईन व्यवस्थापन करण्यासाठी बनवलेले सुरक्षित वेब सॉफ्टवेअर आहे. यामध्ये दुकानातील माल (स्टॉक), वितरकांकडून घेतलेला माल व बाकी हिशोब, ग्राहकांचे बिल (पावती), उधार (बाकी) खाते, कोटेशन (अंदाजपत्रक), नफा-खर्च-वाढ रिपोर्ट, मराठी PDF पावती आणि थेट WhatsApp संदेश या सर्व सुविधा एकाच ठिकाणी मिळतात.

हे सॉफ्टवेअर **कॉम्प्युटर, लॅपटॉप, अँड्रॉइड (Android) फोन आणि आयफोन (iPhone)** या सर्व स्क्रीनवर व्यवस्थित चालते.

## सुरुवात कशी करावी?
1. **Home Page (मुख्य सार्वजनिक पान):** वेबसाइट उघडल्यावर ग्राहकांना दुकानाची माहिती, नाव, पत्ता, संपर्क नंबर आणि उपलब्ध उत्पादने दिसतात.
2. **Admin Login:** वरच्या उजव्या कोपऱ्यातील **Login** बटणावर क्लिक करून आपला युझरनेम व पासवर्ड टाका आणि लॉगिन करा. (सुरक्षिततेसाठी नवीन नोंदणी/Registration बंद आहे.)
3. **Home Page वर परत जाणे:** डाव्या बाजूच्या मेनूमधील दुकानाच्या लोगोवर किंवा नावावर क्लिक केल्यास तुम्ही मुख्य Home Page वर परत जाऊ शकता.
4. **Logout:** काम झाल्यावर डाव्या मेनूच्या तळाशी असलेल्या **Logout** बटणावर क्लिक करून सुरक्षितपणे बाहेर पडा.
5. **मोबाईलवर (iPhone / Android):** वरच्या डाव्या बाजूचे मेनू आयकॉन (`☰`) दाबून सर्व टॅब उघडता येतात. ब्राउझरमधील **"Add to Home Screen"** वापरून तुम्ही अ‍ॅपसारखा शॉर्टकटही ठेवू शकता.

---

## सर्व टॅबची सविस्तर माहिती

### 1. Dashboard (मुख्य पृष्ठ)
हा टॅब दुकानाचा झटपट आढावा दाखवतो:
- **आजची विक्री**, **एकूण बाकी (उधार)**, **स्टॉक खर्च** आणि **कमी स्टॉक असलेल्या वस्तू**.
- नुकतीच तयार केलेली बिले येथे लगेच पाहता येतात.
- एका क्लिकमध्ये नवीन बिल, इन्व्हेंटरी किंवा बाकी बिलांवर जाता येते.

---

### 2. New Bill (नवीन बिल पावती)
ग्राहक दुकानात खरेदीसाठी आल्यावर येथून बिल तयार केले जाते:
1. **ग्राहक निवडा (Customer Details):**
   - **Existing Customer (जुना ग्राहक):** नाव किंवा मोबाईल नंबर टाईप करून थेट डेटाबेसमधून जुना ग्राहक शोधा व निवडा.
   - **+ New Customer (नवीन):** नवीन ग्राहकाचे नाव, 10-अंकी WhatsApp मोबाईल नंबर आणि पत्ता भरा.
   - *डुप्लिकेट मोबाईल अलर्ट:* आधीच सेव्ह असलेला मोबाईल नंबर टाकल्यास मराठी पॉपअप येतो — जुनी माहिती वापरायची की नवीन माहिती अपडेट करायची ते तुम्ही निवडू शकता.
2. **वस्तू निवडा (Select Items):**
   - वस्तूचे नाव, ब्रँड किंवा कॅटेगरी शोधून (किंवा कॅटेगरी फिल्टर वापरून) कार्टमध्ये वस्तू जोडा.
   - प्रमाण (Qty) आणि विक्री किंमत आवश्यकतेनुसार बदलता येते.
   - *कमी स्टॉक इशारा (मराठी संदेश):* ग्राहकाची मागणी उपलब्ध स्टॉकपेक्षा जास्त असल्यास मराठी इशारा पॉपअप येतो. त्यात प्रत्येक वस्तूसाठी **ऋण (Negative) मूल्य ठेवायचे** की **0 सेव्ह करायचे** हे तुम्ही निवडू शकता.
3. **पेमेंट माहिती (Bill Summary & Payment):**
   - पेमेंट प्रकार निवडा: **Cash (रोख)**, **UPI / Online**, **Card (कार्ड)**, **Other (इतर)** किंवा **Credit / Udhar (उधार)**.
   - **Paid Amount (जमा रक्कम):** पूर्ण रक्कम टाकल्यास बिल पूर्ण पेड होते; कमी रक्कम टाकल्यास उरलेली रक्कम आपोआप **बाकी (Pending / Udhar)** म्हणून सेव्ह होते.
4. **Save Bill & Open Marathi Pavti:**
   - बिल सेव्ह झाल्यावर क्रमांकानुसार बिल तयार होते (उदा. `MSK-20261230-001`), स्टॉक आपोआप कमी होतो आणि **मराठी बिल पावती** उघडते.
   - येथून तुम्ही **PDF डाउनलोड / शेअर** करू शकता किंवा थेट ग्राहकाच्या **WhatsApp** वर नम्र मराठी संदेश पाठवू शकता.

---

### 3. Quotations (कोटेशन / अंदाजपत्रक)
ग्राहक फक्त *"ही वस्तू कितीला मिळेल?"* असे विचारायला आल्यास किंवा कामाचे अंदाजपत्रक मागितल्यास हा टॅब वापरा:
- **+ New Quotation:** ग्राहकाचे नाव, मोबाईल, पत्ता भरा.
- इन्व्हेंटरीमधून वस्तू शोधून जोडा किंवा **+ Custom Item (इतर वस्तू)** वापरून यादीत नसलेली वस्तूही टाका.
- कोटेशन फॉर्ममध्ये फक्त **दुकानाच्या मालकासाठी खरेदी किंमत (Buy / खरेदी)** दिसते, ज्यामुळे तोट्यात भाव दिला जात नाही. *(ही खरेदी किंमत ग्राहकाच्या PDF, प्रिंट किंवा WhatsApp वर कधीही दिसत नाही.)*
- **कोटेशन सेव्ह केल्यावर स्टॉक कमी होत नाही.**
- कोटेशनची **मराठी PDF** डाउनलोड करता येते आणि खालील खास संदेशासह WhatsApp वर पाठवता येते:
  > *एम.एस.के. इलेक्ट्रिक अँड इलेक्ट्रॉनिक्स ला भेट दिल्याबद्दल धन्यवाद! अतूट नातं एक विश्वासाचं...*
- ग्राहक खरेदी करायला तयार झाल्यावर **Convert to Bill** बटणावर क्लिक करताच सर्व वस्तू थेट **New Bill** मध्ये भरून मिळतात!

---

### 4. Add Stock & Inventory (साठा आणि खर्च)
दुकानातील सर्व वस्तू, त्यांचे प्रकार (Categories) आणि स्टॉक खरेदी खर्च येथे व्यवस्थापित केले जातात:
- **Products / Stock टॅब:**
  - नाव/ब्रँडनुसार शोध, **Category फिल्टर**, **Stock Status फिल्टर** (`In Stock`, `Low Stock (कमी)`, `Out / Negative (0 / ऋण)`).
  - डेटाबेसमधून पेजिंग (`10 / 20 / 50` प्रति पान) असल्याने हजारो वस्तू असल्या तरी साइट स्मूथ चालते.
- **+ Add Category:** नवीन कॅटेगरी तयार करा, संपादित करा किंवा डिलीट करा.
- **+ Add New Item:** नवीन वस्तू, कॅटेगरी, ब्रँड, युनिट (`pcs`, `meter`, `coil`, इ.), कमी स्टॉक अलर्ट सीमा, खरेदी किंमत, विक्री किंमत आणि सुरुवातीचा स्टॉक भरा.
  - खाली **Distributor / Supplier** सर्च बॉक्स वापरून ती वस्तू कोणत्या वितरकाकडून घेतली हे निवडा, किती पैसे दिले ते टाका आणि उरलेली बाकी आपोआप ट्रॅक करा.
  - नंतर **Edit** करतानाही वितरक दिसतो आणि बदलता / जोडता येतो.
- **+ Add Stock (Restock):** एखाद्या वस्तूचा नवीन माल आल्यावर त्यावर क्लिक करा — प्रमाण, नवीन खरेदी दर, **वितरक सर्च करून निवडा**, तात्काळ दिलेले पैसे आणि पेमेंट प्रकार भरा. स्टॉक व वितरकाची बाकी दोन्ही आपोआप अपडेट होतात!
- **Stock History & Expenses टॅब:** आजवरचा सर्व स्टॉक येणे/जाणे (विक्री, नवीन माल, मॅन्युअल बदल), कोणत्या वितरकाकडून घेतला आणि एकूण खरेदी खर्च येथे पेजिंगसह दिसतो.

---

### 5. Distributors (वितरक व बाकी)
कोणत्या वितरकाकडून/होलसेलरकडून किती माल घेतला, किती पैसे दिले आणि किती बाकी आहे याचा संपूर्ण हिशोब या टॅबमध्ये राहतो:
- **वरचे Summary Cards:** एकूण वितरक, एकूण घेतलेला माल, एकूण दिलेले पैसे आणि एकूण बाकी रक्कम.
- **+ Add Distributor:** वितरकाचे नाव, 10-अंकी मोबाईल नंबर (optional, वैध भारतीय नंबर व्हॅलिडेशनसह), 15-अक्षरी GST नंबर (optional, GST व्हॅलिडेशनसह), पत्ता आणि टीप सेव्ह करा.
- **Pending Balance Only (फक्त बाकी वितरक):** ज्यांना पैसे देणे बाकी आहे तेच वितरक झटपट शोधा.
- **+ Pay:** वितरकाला दिलेले पैसे नोंदवा (`Cash`, `UPI / Online`, `Card`, `Other`).
- **वितरकावर क्लिक करा (History / Details):** संपूर्ण तपशील उघडतो:
  - **Stock Purchased:** या वितरकाकडून घेतलेल्या प्रत्येक वस्तूची तारीख, नाव, कॅटेगरी, ब्रँड, प्रमाण, स्टॉक बदल, दर, एकूण रक्कम आणि बिल नंबर.
  - **Payments Made:** आतापर्यंत दिलेल्या सर्व पेमेंटची तारीख, प्रकार, रक्कम आणि टीप.

---

### 6. Bills / Pavti (सर्व बिले)
आतापर्यंत तयार झालेली सर्व बिले येथे सुरक्षित राहतात:
- **फिल्टर्स:**
  - बिल नंबर, ग्राहकाचे नाव किंवा मोबाईलने शोधा.
  - **Payment Mode फिल्टर:** `Cash`, `UPI / Online`, `Card`, `Other`, `Credit / Udhar` नुसार बिले वेगळी करा *(उधार बिलावर नंतर UPI/Cash जमा केल्यासही ते त्या प्रकारात सापडते)*.
  - **From / To तारीख फिल्टर:** विशिष्ट दिवसातील किंवा महिन्यातील बिले शोधा.
  - **Pending Only (बाकी):** फक्त बाकी रक्कम असलेली बिले पहा.
- **क्रिया (Actions):**
  - **+ Collect Due:** बाकी असलेली रक्कम जमा करा.
  - **बाकी स्मरणपत्र:** बाकी असलेल्या बिलासाठी थेट WhatsApp वर नम्र मराठी स्मरणपत्र पाठवा.
  - **View / PDF:** पावती पहा किंवा PDF पुन्हा डाउनलोड करा.
  - **WhatsApp आयकॉन:** बिल संदेश पुन्हा पाठवा.

---

### 7. Customers & Udhar (ग्राहक आणि बाकी)
सर्व ग्राहकांची यादी व उधार खाते येथे दिसते:
- ग्राहक नाव, मोबाईल किंवा पत्त्याने शोधा.
- **Pending / Udhar Only (फक्त बाकी ग्राहक):** फक्त ज्या ग्राहकांचे पैसे येणे बाकी आहे त्यांनाच फिल्टर करा.
- **ग्राहकावर क्लिक करा (किंवा History बटण):** त्या ग्राहकाची एकूण खरेदी, एकूण बिले, बाकी रक्कम आणि सर्व जुन्या बिलांची यादी (`Pavti` व `WhatsApp` बटणांसह) लगेच उघडते.
- **बाकी स्मरणपत्र:** ग्राहकाची एकूण बाकी रक्कम सांगणारा नम्र मराठी WhatsApp संदेश पाठवा.
- **+ Add Customer / Edit:** डुप्लिकेट मोबाईल नंबर तपासणीसह ग्राहक जोडा किंवा अपडेट करा.

---

### 8. Reports & Profit (नफा आणि खर्च रिपोर्ट)
दुकानाची विक्री, नफा आणि प्रगती (Growth) पाहण्यासाठी हा टॅब आहे:
1. **Daily (दैनंदिन)**, **Weekly (साप्ताहिक)** किंवा **Monthly (मासिक)** यापैकी एक निवडा आणि **Apply** वर क्लिक करा. *(Applied केल्याशिवाय रिपोर्ट लोड होत नाही.)*
2. **मुख्य आकडे (Summary Cards):** एकूण विक्री, स्टॉक खरेदी खर्च, नफा (**विक्री − खरेदी किंमत**), आणि सध्या **उरलेला स्टॉक (Remaining Stock)** ची किंमत व संभाव्य नफा.
3. **Payment Mode Breakdown (पेमेंट प्रकारानुसार रक्कम):** **Cash (रोख)**, **UPI / Online**, **Card**, **Other (इतर)** आणि **Credit / Pending (उधार / बाकी)** मध्ये किती रक्कम मिळाली ते स्वतंत्र कार्डांमध्ये दिसते.
   - कोणत्याही पेमेंट कार्डवरील **Customers (ग्राहक)** बटणावर क्लिक केल्यास खाली फक्त त्याच प्रकारे पेमेंट केलेल्या ग्राहकांची यादी उघडते!
4. **Growth Comparison (वाढ %):** निवडलेल्या फिल्टरनुसार (आज vs काल / हा आठवडा vs मागचा / हा महिना vs मागचा) विक्री व नफ्याची वाढ दाखवते.
5. **Breakdown Table:** प्रत्येक दिवस/आठवडा/महिन्यानुसार बिले, विक्री, वाढ %, जमा, बाकी, स्टॉक खर्च आणि नफा.
6. **Customers in Selected Range (ग्राहक तपशील):**
   - **Show Customers (ग्राहक दाखवा)** वर क्लिक करून सर्व ग्राहकांचा तपशील व पेमेंट विभाजन पहा.
   - कोणत्याही बिल नंबरवर किंवा **View Bills** बटणावर क्लिक केल्यास थेट **Bills / Pavti** टॅब त्या बिलासह उघडतो!
7. **Export CSV:** संपूर्ण रिपोर्ट Excel मध्ये उघडण्यासाठी CSV फाईल डाउनलोड करा (मराठी व `₹` चिन्ह व्यवस्थित दिसते).

---

### 9. Shop Settings (दुकान माहिती)
येथून कोणताही कोड न बदलता सर्व माहिती थेट बदलता येते:
- **Shop Details:** दुकानाचे इंग्लिश/मराठी नाव, मालकाचे नाव, मोबाईल नंबर, पत्ता आणि बिल पावतीवरील धन्यवाद संदेश.
- **Admin Profile:** अ‍ॅडमिन युझरनेम, पूर्ण नाव, फोन आणि ईमेल.
- **Change Password:** जुना पासवर्ड तपासून नवीन सुरक्षित (BCrypt एन्क्रिप्टेड) पासवर्ड सेट करा.

---

## दररोजच्या कामाचा सोपा क्रम
1. नवीन वितरक असल्यास **Distributors** मध्ये जोडा.
2. नवीन माल आल्यावर **Add Stock & Inventory** मध्ये वस्तू जोडा / `+ Add Stock` करा आणि वितरक निवडून दिलेले पैसे नोंदवा.
3. ग्राहक खरेदीसाठी आल्यावर **New Bill** मधून बिल बनवा → **PDF डाउनलोड / WhatsApp वर पाठवा**.
4. ग्राहक फक्त किंमत विचारात असल्यास **Quotations** मधून अंदाजपत्रक तयार करा व नंतर **Convert to Bill** करा.
5. उधार पैसे वसूल करण्यासाठी **Bills / Pavti** किंवा **Customers & Udhar** मधील **`बाकी स्मरणपत्र`** आणि **`+ Collect Due`** वापरा.
6. दिवसाच्या / आठवड्याच्या / महिन्याच्या शेवटी **Reports & Profit** मध्ये **Apply** करून नफा, पेमेंट प्रकार (Cash/UPI/Card/Other) आणि वाढ तपासा व आवश्यक असल्यास **Export CSV** करा.
