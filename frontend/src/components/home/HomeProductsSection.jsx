import { formatCurrency } from '../../utils/formatters';

export default function HomeProductsSection({ products }) {
  if (!products.length) return null;

  return (
    <section id="products" className="home-section alt">
      <div className="home-section-inner">
        <div className="home-section-head">
          <h2 className="home-section-title">Popular Shop Items (उपलब्ध वस्तू)</h2>
          <p className="home-section-sub">
            अधिक वस्तू व ताज्या दरांसाठी कृपया दुकानात भेट द्या किंवा WhatsApp वर संपर्क साधा.
          </p>
        </div>
        <div className="home-products-grid">
          {products.map((p) => (
            <div key={p.id} className="home-product-card">
              <div className="home-product-name">{p.name}</div>
              {(p.categoryName || p.brand) && (
                <div className="muted-sub">
                  {[p.categoryName, p.brand].filter(Boolean).join(' • ')}
                </div>
              )}
              <div className="home-product-price font-mono">
                {formatCurrency(p.sellingPrice)}{' '}
                <span className="muted-sub" style={{ fontWeight: 500 }}>
                  / {p.unit}
                </span>
              </div>
              <div style={{ marginTop: 4 }}>
                <span
                  className={`badge ${Number(p.stockQty) > 0 ? 'badge-success' : 'badge-warning'}`}
                >
                  {Number(p.stockQty) > 0 ? 'Available' : 'Ask Availability'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
