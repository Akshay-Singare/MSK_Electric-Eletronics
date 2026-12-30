# MSK Electric & Electronics — Shop Inventory, Billing, Distributor & Quotation System

Full-stack, mobile-responsive (**Desktop + iPhone + Android**) shop management system with:
- Public shop landing page (clickable Google Maps address, safe public product preview, top-right **Login** only)
- Hardened JWT + BCrypt admin security (live DB `tokenVersion` revocation on password change, login brute-force rate limiting, security headers, generic `500` errors)
- DB-backed categories, inventory & stock expense tracking with backend SQL pagination
- Distributor & supplier ledger (`वितरक खाते`) with live DB search picker and payment tracking
- Sequential billing (`बिल पावती`), Udhar (`उधार / बाकी`) ledger, Marathi shortage warning, and WhatsApp reminders
- Quotations (`कोटेशन / अंदाजपत्रक`) with private buy price and one-click **Convert to Bill**
- Daily / Weekly / Monthly Sales–Expense–Profit–Growth reports with Payment Mode Breakdown (`Cash`, `UPI`, `Card`, `Other`, `Pending`) and CSV export
- Marathi PDF generation + native mobile PDF sharing via WhatsApp (with shop website link)

---

## Live Deployment Architecture

- **Frontend:** Vercel — `https://msk-electric-eletronics.vercel.app`
- **Backend:** Render (Docker, Java 21, Spring Boot 4.2.1) — `https://msk-electricandeletronics.onrender.com`
- **Database:** TiDB Cloud (MySQL-compatible, `sslMode=VERIFY_IDENTITY`)
- **Developed by:** [NowOrNever Technologies](https://portfolio-inky-eight-d38f5641zv.vercel.app/)

---

## Project Structure

```text
MSK_Electric_Electronics/
├── .gitignore                  # Root ignore rules (secrets, node_modules, target, dist, logs, IDEs)
├── backend/                    # Spring Boot 4.2.1 (Java 21 + MySQL/TiDB + Spring Security + JWT + BCrypt)
│   ├── Dockerfile              # Multi-stage Docker build (Maven + Temurin 21 JRE Alpine, IST timezone)
│   ├── .dockerignore           # Keeps .env, target, git, logs out of Docker image
│   ├── .env                    # Local MySQL & JWT secrets (gitignored)
│   ├── .env.example            # Complete local & cloud env variable template
│   └── src/main/java/com/example/MSK_Electric_Electronics/
│       ├── config/             # CorsConfig
│       ├── controller/         # Auth, Category, Customer, Dashboard, Distributor, Product, Public, Quotation, Report, Sale, ShopSetting
│       ├── dto/                # Typed Java record DTOs + PageResponse<T>, PublicProductDto, ChangePasswordResponse
│       ├── entity/             # AdminUser (with tokenVersion), Category, Product, StockTransaction, Distributor, DistributorPayment, Customer, Sale, SaleItem, Payment, Quotation, QuotationItem, ShopSetting
│       ├── enums/              # PaymentMode (CASH, UPI, CARD, OTHER, CREDIT), QuotationStatus, StockShortageAction, StockTransactionType
│       ├── exception/          # GlobalExceptionHandler + custom exceptions (incl. TooManyRequestsException)
│       ├── mapper/             # Entity -> DTO mappers (incl. public-safe mappers stripping private cost/stock)
│       ├── repository/         # Spring Data JPA repositories (paginated & capped search queries)
│       ├── security/           # SecurityConfig, JwtService, JwtAuthenticationFilter, LoginRateLimiter, SecurityErrorHandlers
│       ├── service/            # Auth, Category, Customer, Dashboard, Distributor, Product, Quotation, Report, Sale, ShopSetting
│       │   └── report/         # ReportMath, ReportGrowthCalculator, ReportBreakdownAggregator
│       ├── util/               # StringUtils, PageUtils
│       └── validator/          # Domain validators (Auth, Category, Customer, Distributor, Product, Quotation, Sale, ShopSetting, ValidationConstants)
└── frontend/                   # React 19 + Vite 8 (Desktop + iPhone + Android responsive)
    ├── .env                    # VITE_API_BASE_URL (gitignored)
    ├── .env.example            # Local & production env template
    ├── index.html              # iOS/Android viewport-fit, theme-color, apple-touch-icon meta tags
    ├── public/                 # Favicon & touch icon (msk-logo.jpg)
    └── src/
        ├── api/                # httpClient + domain APIs (auth, category, customer, dashboard, distributor, product, public, quotation, report, sale, settings)
        ├── assets/             # Bundled shop logo (msk-logo.jpg)
        ├── components/         # Shared UI (Layout, MobileBottomNav, Modal, FieldError, Feedback, Icons, StatusBadge, StockShortageModal, BillReceiptModal, Toast)
        │   ├── billing/        # CustomerSelectCard, CartItemsCard (desktop table + phone cards), BillSummaryCard, BillsFilterBar, BillsTable, RecordPaymentModal
        │   ├── categories/     # CategoriesTable, CategoryFormModal
        │   ├── common/         # ProductSearchPicker, DistributorSearchPicker, PaginationBar, WhatsAppReadyBanner
        │   ├── customers/      # CustomersTable, CustomerFormModal, CustomerLedgerModal, DuplicateCustomerModal
        │   ├── distributors/   # DistributorsSummaryCards, DistributorsTable, DistributorFormModal, DistributorPaymentModal, DistributorLedgerModal, DistributorStockEntriesTable, DistributorPaymentsTable
        │   ├── home/           # HomeNavbar, HomeHero, HomeProductsSection, HomeContactSection, HomeFooter
        │   ├── inventory/      # ProductsTable, ProductFormModal, RestockModal, DistributorPurchaseFields, StockHistoryTable
        │   ├── quotations/     # QuotationsTable, QuotationFormModal, QuotationPreviewModal
        │   ├── reports/        # ReportFilterBar, ReportSummaryCards, PaymentBreakdownCard, GrowthBadge, GrowthComparisonCards, ReportTable, ReportCustomersSection
        │   └── settings/       # ShopDetailsCard, AdminProfileCard, ChangePasswordCard
        ├── constants/          # appConstants.js (maps URL, developer credit, units, modes), paymentConstants.js
        ├── hooks/              # useToast.js, usePdfWhatsAppShare.js
        ├── pages/              # HomePage, LoginPage, PublicReceiptPage, DashboardPage, NewBillPage, QuotationsPage, InventoryPage, DistributorsPage, BillsPage, CustomersPage, ReportsPage, SettingsPage
        ├── styles/             # variables.css, global.css, ui.css, home.css, responsive.css, print.css
        └── utils/              # formatters.js, whatsapp.js, shareWhatsAppPdf.js, shopUtils.js, csvExport.js, reportCsvExport.js
            ├── pdf/            # pdfEngine.js + isolated Bill & Quotation PDF templates/generators
            └── validators/     # Centralized domain form validators (incl. validateDateRange, GST, Indian mobile)
```

---

## Technical Setup (English)

### 1. Environment Variables
- **Backend (`backend/.env` locally, or Render Environment Variables):**
  Copy from `backend/.env.example`. Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `DB_SSL_MODE` (`DISABLED` for local MySQL, `VERIFY_IDENTITY` for TiDB Cloud), `JWT_SECRET` (≥ 32 bytes Base64), and `CORS_ALLOWED_ORIGINS` (exact HTTPS frontend domain, **no trailing slash**).
- **Frontend (`frontend/.env` locally, or Vercel Environment Variables):**
  ```env
  VITE_API_BASE_URL=https://your-backend-domain.onrender.com/api
  ```
  *(Always include `/api` at the end with no trailing slash. Redeploy Vercel after editing.)*

### 2. Run Locally
```powershell
# Backend
cd backend
.\mvnw.cmd spring-boot:run

# Frontend
cd frontend
npm.cmd run dev
```

### 3. Add Admin Account Manually in MySQL / TiDB Cloud
There is **no auto-seeded admin** and **no registration endpoint**. Insert your admin user directly with a **BCrypt** hash:
```sql
USE MSKElectronicsShop;

INSERT INTO admin_users (username, password, role, active, token_version, created_at)
VALUES ('admin', '$2a$12$YOUR_BCRYPT_HASH_HERE', 'ADMIN', 1, 0, NOW());
```

If upgrading an older DB where `payment_mode` was created as an `ENUM`:
```sql
ALTER TABLE sales MODIFY COLUMN payment_mode VARCHAR(20) NOT NULL;
ALTER TABLE payments MODIFY COLUMN payment_mode VARCHAR(20) NOT NULL;
```

---

# प्रकल्प माहिती आणि वापरण्याची सोपी पद्धत (मराठी मार्गदर्शक)

**MSK Electric & Electronics — Shop Manager** हे इलेक्ट्रिक आणि इलेक्ट्रॉनिक्स दुकानाचे संपूर्ण ऑनलाईन व्यवस्थापन करण्यासाठी बनवलेले सुरक्षित वेब सॉफ्टवेअर आहे. यामध्ये दुकानाचा माल (स्टॉक), वितरकांकडून घेतलेला माल व बाकी हिशोब, ग्राहकांचे बिल (पावती), उधार (बाकी) खाते, कोटेशन (अंदाजपत्रक), नफा-खर्च-वाढ रिपोर्ट, मराठी PDF पावती आणि WhatsApp शेअरिंग या सर्व सुविधा एकाच ठिकाणी मिळतात.

हे सॉफ्टवेअर **कॉम्प्युटर, लॅपटॉप, अँड्रॉइड (Android) फोन आणि आयफोन (iPhone)** या सर्व डिव्हाइसवर सहज चालते.

---

## सुरुवात कशी करावी? (Home Page, Login व मोबाईल नेव्हिगेशन)

1. **Home Page (सार्वजनिक पान):** वेबसाइट उघडल्यावर ग्राहकांना दुकानाची माहिती, नाव, उपलब्ध वस्तू (*खरेदी किंमत व अचूक स्टॉक संख्या सुरक्षितपणे लपवून*), **क्लिकेबल Google Maps पत्ता**, कॉल नंबर आणि **WhatsApp Inquiry** बटण दिसते.
2. **Admin Login:** वरच्या उजव्या कोपऱ्यातील **Login** बटणावर क्लिक करून युझरनेम व पासवर्ड टाका. *(सुरक्षिततेसाठी नवीन नोंदणी बंद आहे. चुकीचे लॉगिन सलग 10 वेळा केल्यास 15 मिनिटांसाठी लॉगिन तात्पुरते लॉक होते.)*
3. **Home Page वर परत जाणे:** डाव्या मेनूमधील दुकानाच्या लोगोवर किंवा नावावर क्लिक केल्यास मुख्य Home Page उघडते.
4. **Logout:** काम पूर्ण झाल्यावर डाव्या मेनूच्या तळाशी असलेल्या **Logout** बटणाने सुरक्षित बाहेर पडा.
5. **मोबाईलवरील सोपी वापरण्याची पद्धत (iPhone / Android):**
   - फोनच्या खालच्या बाजूला अंगठ्याने सहज वापरण्यासाठी **Bottom Navigation Bar** आहे:
     - **Home** (Dashboard)
     - **Stock** (Add Stock & Inventory)
     - **`+ Bill`** (नवीन बिल — मध्यभागी ठळक निळे बटण)
     - **Bills** (सर्व बिले)
     - **More** (Quotations, Distributors, Customers, Reports, Settings आणि Logout साठी मेनू उघडतो)
   - फोनच्या ब्राउझरमधून **"Add to Home Screen"** करून हे अ‍ॅपसारखे वापरता येते.

---

## सर्व 9 टॅबची सविस्तर माहिती

### 1. Dashboard (मुख्य पृष्ठ)
दुकानाची आजची व एकूण स्थिती येथे एका नजरेत दिसते:
- **आजची विक्री**, **एकूण बाकी (उधार)**, **एकूण स्टॉक खर्च**, आणि **कमी स्टॉक असलेल्या वस्तू**.
- नुकतीच तयार केलेली बिले येथे लगेच पाहता व उघडता येतात.
- एका क्लिकमध्ये नवीन बिल, इन्व्हेंटरी किंवा बाकी बिलांवर जाता येते.

---

### 2. New Bill (नवीन बिल पावती)
ग्राहक दुकानात खरेदी करायला आल्यावर येथून बिल तयार केले जाते:
1. **ग्राहक निवडा (Customer Details):**
   - **Existing (जुना ग्राहक):** नाव किंवा मोबाईल नंबर टाईप करून थेट डेटाबेसमधून जुना ग्राहक शोधा व निवडा.
   - **+ New (नवीन):** नवीन ग्राहकाचे नाव, 10-अंकी WhatsApp मोबाईल नंबर (फोनवर आपोआप नंबर कीपॅड उघडतो) आणि पत्ता भरा.
   - *डुप्लिकेट मोबाईल अलर्ट:* आधीच सेव्ह असलेला मोबाईल नंबर टाकल्यास मराठी पॉपअप येतो — जुनी माहिती वापरायची की नवीन माहिती अपडेट करायची ते निवडा.
2. **वस्तू निवडा (Select Items):**
   - वस्तूचे नाव, ब्रँड किंवा कॅटेगरी शोधून (किंवा कॅटेगरी फिल्टर वापरून) कार्टमध्ये जोडा.
   - **फोनवर सोपे कार्ड लेआउट:** मोबाईलवर आडवा स्क्रोल न करता प्रत्येक वस्तूचे प्रमाण (**Qty**) व दर (**Rate ₹**) मोठ्या बॉक्समध्ये सहज बदलता येतात.
   - *कमी स्टॉक इशारा (मराठी संदेश):* मागणी उपलब्ध स्टॉकपेक्षा जास्त असल्यास मराठी पॉपअप येतो — प्रत्येक वस्तूसाठी **ऋण (Negative) मूल्य ठेवायचे** की **0 सेव्ह करायचे** हे तुम्ही निवडू शकता.
3. **पेमेंट माहिती (Bill Summary & Payment):**
   - पेमेंट प्रकार निवडा: **Cash (रोख)**, **UPI / Online**, **Card (कार्ड)**, **Other (इतर)** किंवा **Credit / Udhar (उधार)**.
   - **Paid Amount (जमा रक्कम):** कमी रक्कम टाकल्यास उरलेली रक्कम आपोआप **बाकी (Pending / Udhar)** म्हणून सेव्ह होते.
4. **Save Bill & Open Marathi Pavti:**
   - बिल सेव्ह झाल्यावर क्रमांकानुसार बिल तयार होते (उदा. `MSK-20261230-001`), स्टॉक आपोआप कमी होतो आणि **मराठी बिल पावती** उघडते:
     - **`Send PDF + Message (WhatsApp)`:** मोबाईलवर थेट **खरी PDF फाईल + मराठी मेसेज + दुकानाची वेबसाइट लिंक** शेअर शीटमधून WhatsApp वर पाठवा (डाउनलोड न करता!). *(डेस्कटॉपवर PDF डाउनलोड होऊन WhatsApp Web उघडते.)*
     - **`Message Only`:** थेट त्या ग्राहकाच्या WhatsApp नंबरवर मराठी मेसेज व वेबसाइट लिंक पाठवा.
     - **`Download PDF` / `Print`:** स्वतंत्र PDF डाउनलोड करा किंवा प्रिंट काढा.

---

### 3. Quotations (कोटेशन / अंदाजपत्रक)
ग्राहकाने फक्त किंमत विचारली किंवा कामाचे अंदाजपत्रक मागितले तर हा टॅब वापरा:
- **+ New Quotation:** ग्राहकाचे नाव, मोबाईल, पत्ता भरा.
- इन्व्हेंटरीमधून वस्तू शोधून जोडा किंवा **+ Custom Item (इतर वस्तू)** ने यादीत नसलेली वस्तूही टाका.
- फॉर्ममध्ये फक्त मालकासाठी **खरेदी किंमत (Buy / खरेदी)** दिसते. *(ग्राहकाच्या PDF, प्रिंट किंवा WhatsApp मेसेजमध्ये ती कधीही दिसत नाही.)*
- **कोटेशन बनवल्याने स्टॉक कमी होत नाही.**
- कोटेशनची **मराठी PDF** व वेबसाइट लिंक खालील संदेशासह पाठवता येते:
  > *एम.एस.के. इलेक्ट्रिक अँड इलेक्ट्रॉनिक्स ला भेट दिल्याबद्दल धन्यवाद! अतूट नातं एक विश्वासाचं...*
- ग्राहक खरेदी करायला तयार झाल्यावर **Convert to Bill** वर क्लिक करताच सर्व वस्तू थेट **New Bill** मध्ये भरल्या जातात!

---

### 4. Add Stock & Inventory (साठा आणि खर्च)
दुकानातील सर्व वस्तू, त्यांचे प्रकार (Categories) आणि स्टॉक खरेदी खर्च येथे व्यवस्थापित होतात:
- **Products / Stock टॅब:**
  - नाव/ब्रँडनुसार शोध, **Category फिल्टर**, **Stock Status फिल्टर** (`In Stock`, `Low Stock (कमी)`, `Out / Negative (0 / ऋण)`).
  - डेटाबेसमधून पेजिंग (`10 / 20 / 50` प्रति पान) असल्याने हजारो वस्तू असल्या तरी साइट वेगवान चालते.
- **+ Add Category:** नवीन कॅटेगरी जोडा, बदला किंवा डिलीट करा.
- **+ Add New Item:** वस्तूचे नाव, कॅटेगरी, ब्रँड, युनिट (`pcs`, `meter`, `coil`, इ.), कमी स्टॉक अलर्ट, खरेदी किंमत, विक्री किंमत आणि सुरुवातीचा स्टॉक भरा.
  - खालील **Distributor Search** बॉक्समधून नाव किंवा फोन नंबर टाकून थेट डेटाबेसमधून वितरक निवडा, तात्काळ दिलेले पैसे आणि पेमेंट प्रकार टाका.
  - **Edit** करतानाही लिंक केलेला वितरक दिसतो व बदलता/जोडता येतो.
- **+ Add Stock (Restock):** नवीन माल आल्यावर प्रमाण, खरेदी दर, **वितरक सर्च करून निवडा**, दिलेले पैसे व पेमेंट प्रकार भरा. स्टॉक आणि वितरकाची बाकी दोन्ही आपोआप अपडेट होतात!
- **Stock History & Expenses टॅब:** सर्व स्टॉक हालचाली (विक्री, नवीन माल, मॅन्युअल बदल), वितरकाचे नाव आणि एकूण खरेदी खर्च पेजिंगसह दिसतो.

---

### 5. Distributors (वितरक व बाकी)
कोणत्या वितरकाकडून किती माल घेतला, किती पैसे दिले आणि किती बाकी आहे याचा संपूर्ण हिशोब येथे राहतो:
- **Summary Cards:** एकूण वितरक, एकूण घेतलेला माल, एकूण दिलेले पैसे आणि एकूण बाकी रक्कम.
- **+ Add Distributor:** वितरकाचे नाव, 10-अंकी भारतीय मोबाईल नंबर (optional, व्हॅलिडेशनसह), 15-अक्षरी GST नंबर (optional, व्हॅलिडेशनसह), पत्ता आणि टीप सेव्ह करा.
- **Pending Balance Only (फक्त बाकी वितरक):** ज्यांचे पैसे देणे बाकी आहे तेच वितरक झटपट पहा.
- **+ Pay:** वितरकाला दिलेले पैसे नोंदवा (`Cash`, `UPI / Online`, `Card`, `Other`).
- **वितरकावर क्लिक करा (History / Details):** संपूर्ण तपशील उघडतो:
  - **Stock Purchased:** प्रत्येक वस्तूची तारीख, नाव, कॅटेगरी, ब्रँड, प्रमाण, स्टॉक बदल, दर, एकूण रक्कम आणि बिल नंबर.
  - **Payments Made:** दिलेल्या सर्व पेमेंटची तारीख, प्रकार, रक्कम आणि टीप.

---

### 6. Bills / Pavti (सर्व बिले)
आतापर्यंत तयार झालेली सर्व बिले येथे सुरक्षित राहतात:
- **फिल्टर्स:**
  - बिल नंबर, ग्राहकाचे नाव किंवा मोबाईलने शोधा.
  - **Payment Mode फिल्टर:** `Cash`, `UPI / Online`, `Card`, `Other`, `Credit / Udhar` *(उधार बिलावर नंतर UPI/Cash जमा केल्यासही ते त्या प्रकारात सापडते)*.
  - **From / To तारीख फिल्टर:** `From` तारीख `To` तारखेपेक्षा मोठी ठेवता येत नाही व भविष्यातील तारीख निवडता येत नाही (तत्काळ लाल व्हॅलिडेशन संदेश).
  - **Pending Only (बाकी):** फक्त बाकी असलेली बिले पहा.
- **क्रिया (Actions):**
  - **+ Collect Due:** बाकी रक्कम जमा करा.
  - **बाकी स्मरणपत्र:** बाकी असलेल्या बिलासाठी WhatsApp वर नम्र मराठी स्मरणपत्र पाठवा.
  - **View / PDF:** पावती पहा, PDF डाउनलोड करा किंवा शेअर करा.
  - **WhatsApp आयकॉन:** थेट ग्राहकाच्या नंबरवर बिल संदेश व वेबसाइट लिंक पाठवा.

---

### 7. Customers & Udhar (ग्राहक आणि बाकी)
सर्व ग्राहकांची यादी आणि उधार खाते येथे व्यवस्थापित होते:
- ग्राहक नाव, मोबाईल किंवा पत्त्याने शोधा.
- **Pending / Udhar Only (फक्त बाकी ग्राहक):** फक्त बाकी रक्कम असलेल्या ग्राहकांना फिल्टर करा.
- **ग्राहकावर क्लिक करा (किंवा History बटण):** एकूण बिले, एकूण खरेदी, बाकी रक्कम आणि त्या ग्राहकाची सर्व जुनी बिले (`Pavti` व `WhatsApp` बटणांसह) उघडतात.
- **बाकी स्मरणपत्र:** ग्राहकाची एकूण बाकी सांगणारा नम्र मराठी WhatsApp संदेश पाठवा.
- **+ Add Customer / Edit:** डुप्लिकेट मोबाईल तपासणीसह ग्राहक जोडा किंवा अपडेट करा.

---

### 8. Reports & Profit (नफा आणि खर्च रिपोर्ट)
दुकानाची विक्री, नफा आणि प्रगती पाहण्यासाठी हा टॅब आहे:
1. **Daily (दैनंदिन)**, **Weekly (साप्ताहिक)** किंवा **Monthly (मासिक)** यापैकी निवडा आणि **Apply** वर क्लिक करा.
2. **Summary Cards:** एकूण विक्री, स्टॉक खरेदी खर्च, नफा (**विक्री − खरेदी किंमत**), आणि सध्या **उरलेला स्टॉक (Remaining Stock)** ची किंमत व संभाव्य नफा.
3. **Payment Mode Breakdown:** **Cash (रोख)**, **UPI / Online**, **Card**, **Other (इतर)** आणि **Credit / Pending (उधार / बाकी)** मध्ये मिळालेली रक्कम स्वतंत्र कार्डांमध्ये दिसते.
   - कोणत्याही कार्डवरील **Customers (ग्राहक)** बटणावर क्लिक केल्यास खाली फक्त त्या प्रकारे पेमेंट केलेले ग्राहक उघडतात!
4. **Growth Comparison (वाढ %):** निवडलेल्या फिल्टरनुसार (आज vs काल / हा आठवडा vs मागचा / हा महिना vs मागचा) विक्री व नफ्याची वाढ दाखवते.
5. **Breakdown Table:** प्रत्येक दिवस/आठवडा/महिन्यानुसार बिले, विक्री, वाढ %, जमा, बाकी, स्टॉक खर्च आणि नफा.
6. **Customers in Selected Range (ग्राहक तपशील):** **Show Customers** वर क्लिक करून ग्राहकांचा संपूर्ण तपशील पहा; कोणत्याही बिल नंबरवर किंवा **View Bills** वर क्लिक केल्यास थेट **Bills / Pavti** टॅब उघडतो.
7. **Export CSV:** संपूर्ण रिपोर्ट Excel मध्ये उघडण्यासाठी CSV फाईल डाउनलोड करा (मराठी व `₹` चिन्ह व्यवस्थित दिसते).

---

### 9. Shop Settings (दुकान माहिती)
कोड न बदलता दुकानाची आणि अ‍ॅडमिनची सर्व माहिती येथून बदलता येते:
- **Shop Details:** दुकानाचे इंग्लिश/मराठी नाव, मालकाचे नाव, मोबाईल नंबर, पत्ता आणि बिल पावतीवरील धन्यवाद संदेश.
- **Admin Profile:** युझरनेम, पूर्ण नाव, फोन आणि ईमेल.
- **Change Password:** जुना पासवर्ड तपासून नवीन सुरक्षित (BCrypt) पासवर्ड सेट करा. *पासवर्ड बदलताच इतर सर्व जुनी लॉगिन सेशन्स आपोआप सुरक्षितपणे बंद होतात.*

---

## दररोजच्या कामाचा सोपा क्रम
1. नवीन वितरक असल्यास **Distributors** मध्ये जोडा.
2. माल आल्यावर **Add Stock & Inventory** मधून वस्तू जोडा / `+ Add Stock` करा आणि वितरक सर्च करून दिलेले पैसे नोंदवा.
3. ग्राहक खरेदीसाठी आल्यावर **New Bill** (किंवा फोनवर खालचे **`+ Bill`** बटण) वापरून बिल बनवा व **`Send PDF + Message (WhatsApp)`** ने पाठवा.
4. फक्त किंमत विचारणाऱ्या ग्राहकांसाठी **Quotations** वापरा व खरेदी झाल्यावर **Convert to Bill** करा.
5. बाकी वसुलीसाठी **Bills / Pavti** किंवा **Customers & Udhar** मधील **`बाकी स्मरणपत्र`** आणि **`+ Collect Due`** वापरा.
6. दिवस/आठवडा/महिन्याच्या शेवटी **Reports & Profit** मध्ये **Apply** करून नफा, पेमेंट प्रकार व वाढ तपासा आणि गरजेनुसार **Export CSV** करा.
