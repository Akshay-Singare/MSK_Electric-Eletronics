export function StockStatusBadge({ qty, threshold }) {
  const numQty = Number(qty ?? 0);
  const numThreshold = Number(threshold ?? 5);

  if (numQty < 0) {
    return <span className="badge badge-danger">Negative (ऋण साठा)</span>;
  }
  if (numQty === 0) {
    return <span className="badge badge-danger">Out of Stock (संपला)</span>;
  }
  if (numQty <= numThreshold) {
    return <span className="badge badge-warning">Low Stock (कमी)</span>;
  }
  return <span className="badge badge-success">In Stock</span>;
}

export function PaymentStatusBadge({ status }) {
  if (status === 'PAID') {
    return <span className="badge badge-success">Paid (जमा)</span>;
  }
  if (status === 'PARTIAL') {
    return <span className="badge badge-warning">Partial (अर्धे बाकी)</span>;
  }
  return <span className="badge badge-danger">Unpaid (उधार)</span>;
}

export function TransactionTypeBadge({ type }) {
  if (type === 'PURCHASE_IN') {
    return <span className="badge badge-info">Stock In (खरेदी खर्च)</span>;
  }
  if (type === 'SALE_OUT') {
    return <span className="badge badge-warning">Sale Out (विक्री)</span>;
  }
  return <span className="badge badge-neutral">Adjustment</span>;
}
