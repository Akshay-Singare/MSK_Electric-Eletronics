import { useEffect, useMemo, useState } from 'react';
import { categoryApi } from '../api/categoryApi';
import { customerApi } from '../api/customerApi';
import { productApi } from '../api/productApi';
import { quotationApi } from '../api/quotationApi';
import { saleApi } from '../api/saleApi';
import BillSummaryCard from '../components/billing/BillSummaryCard';
import CartItemsCard from '../components/billing/CartItemsCard';
import CustomerSelectCard from '../components/billing/CustomerSelectCard';
import DuplicateCustomerModal from '../components/customers/DuplicateCustomerModal';
import { LoadingSpinner } from '../components/Feedback';
import StockShortageModal from '../components/StockShortageModal';
import { validateBillForm } from '../utils/validators';

export default function NewBillPage({ initialQuotation, onBillCreated, notify }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerName, setCustomerName] = useState(initialQuotation?.customerName || '');
  const [customerMobile, setCustomerMobile] = useState(initialQuotation?.customerMobile || '');
  const [customerAddress, setCustomerAddress] = useState(initialQuotation?.customerAddress || '');

  const [cart, setCart] = useState([]);

  const [paymentMode, setPaymentMode] = useState('CASH');
  const [paidAmount, setPaidAmount] = useState('');
  const [paidTouched, setPaidTouched] = useState(false);
  const [notes, setNotes] = useState(initialQuotation?.notes || '');
  const [linkedQuotationId, setLinkedQuotationId] = useState(initialQuotation?.id || null);

  const [shortageState, setShortageState] = useState({ open: false, items: [], overrideCustomer: null, key: 0 });
  const [duplicateCustomer, setDuplicateCustomer] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const neededProductIds = (initialQuotation?.items || [])
      .map((item) => item.productId)
      .filter(Boolean);

    Promise.all([
      categoryApi.getAll(),
      neededProductIds.length > 0 ? productApi.getByIds(neededProductIds) : Promise.resolve([]),
    ])
      .then(([catList, prodList]) => {
        if (!active) return;
        setCategories(catList);

        if (initialQuotation) {
          const mappedCart = (initialQuotation.items || [])
            .filter((item) => item.productId)
            .map((item) => {
              const prod = prodList.find((p) => p.id === item.productId);
              if (!prod) return null;
              return {
                productId: prod.id,
                name: prod.name,
                unit: prod.unit,
                availableQty: Number(prod.stockQty),
                quantity: String(item.quantity),
                unitPrice: String(item.unitPrice),
              };
            })
            .filter(Boolean);
          setCart(mappedCart);
          const skipped = (initialQuotation.items || []).filter((item) => !item.productId).length;
          if (skipped > 0) {
            notify(
              `${skipped} custom quotation item(s) skipped — add them to Inventory first if you want to bill them.`,
              'info'
            );
          }
        }
      })
      .catch((err) => {
        if (active) notify(err.message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialQuotation, notify]);

  const handleSelectCustomer = (customer) => {
    setSelectedCustomerId(String(customer.id));
    setCustomerName(customer.name || '');
    setCustomerMobile(customer.mobile || '');
    setCustomerAddress(customer.address || '');
    setErrors((prev) => ({
      ...prev,
      customerName: '',
      customerMobile: '',
      customerAddress: '',
    }));
  };

  const handleClearCustomer = () => {
    setSelectedCustomerId('');
    setCustomerName('');
    setCustomerMobile('');
    setCustomerAddress('');
  };

  const addProductToCart = (product) => {
    if (errors.cart) setErrors((prev) => ({ ...prev, cart: '' }));
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: String(Number(item.quantity || 0) + 1) }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          unit: product.unit,
          availableQty: Number(product.stockQty),
          quantity: '1',
          unitPrice: String(product.sellingPrice),
        },
      ];
    });
  };

  const grandTotal = useMemo(
    () =>
      cart.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0),
    [cart]
  );

  // Derived paid amount cleanly avoids syncing via useEffect
  const derivedPaidDefault = paymentMode === 'CREDIT' ? 0 : grandTotal;
  const paidInputValue = paidTouched
    ? paidAmount
    : grandTotal > 0
      ? derivedPaidDefault.toFixed(2)
      : '';
  const effectivePaid = paidTouched
    ? Number(paidAmount || 0)
    : derivedPaidDefault;
  const pendingAmount = Math.max(0, grandTotal - effectivePaid);

  const validateBeforeSubmit = () => {
    const validationErrors = validateBillForm({
      selectedCustomerId,
      customerName,
      customerMobile,
      customerAddress,
      cart,
      effectivePaid,
      grandTotal,
      notes,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      notify('Please fix the highlighted fields in the bill form', 'error');
      return false;
    }
    return true;
  };

  const detectShortages = () =>
    cart
      .map((item) => {
        const qty = Number(item.quantity || 0);
        const remaining = item.availableQty - qty;
        return remaining < 0
          ? {
              productId: item.productId,
              productName: item.name,
              unit: item.unit,
              availableQty: item.availableQty,
              requestedQty: qty,
              negativeResult: remaining,
            }
          : null;
      })
      .filter(Boolean);

  const submitSale = async (shortageChoices = {}, overrideCustomer = null) => {
    setSubmitting(true);
    try {
      const targetId = overrideCustomer
        ? overrideCustomer.customerId
        : selectedCustomerId
          ? Number(selectedCustomerId)
          : null;

      const createdSale = await saleApi.create({
        customerId: targetId,
        customerName: overrideCustomer ? overrideCustomer.name : customerName.trim(),
        customerMobile: overrideCustomer
          ? overrideCustomer.mobile
          : customerMobile.replace(/\D/g, ''),
        customerAddress: overrideCustomer ? overrideCustomer.address : customerAddress.trim(),
        updateCustomerDetails: Boolean(overrideCustomer?.updateExisting),
        paymentMode,
        paidAmount: Number(effectivePaid.toFixed(2)),
        notes: notes.trim(),
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          shortageAction: shortageChoices[item.productId] || 'NONE',
        })),
      });

      if (linkedQuotationId) {
        try {
          await quotationApi.markConverted(linkedQuotationId, createdSale.billNumber);
        } catch {
          // Bill itself is already saved cleanly
        }
        setLinkedQuotationId(null);
      }

      setShortageState({ open: false, items: [], overrideCustomer: null, key: 0 });
      setDuplicateCustomer(null);
      setCart([]);
      setSelectedCustomerId('');
      setCustomerName('');
      setCustomerMobile('');
      setCustomerAddress('');
      setPaymentMode('CASH');
      setPaidAmount('');
      setPaidTouched(false);
      setNotes('');
      setErrors({});

      notify(`Bill ${createdSale.billNumber} saved & stock updated!`, 'success');
      onBillCreated(createdSale);
    } catch (err) {
      if (err.code === 'INSUFFICIENT_STOCK' && err.data?.shortageItems?.length) {
        setShortageState((s) => ({
          open: true,
          items: err.data.shortageItems,
          overrideCustomer,
          key: s.key + 1,
        }));
      } else {
        notify(err.message, 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const proceedAfterCustomerCheck = (overrideCustomer = null) => {
    const shortages = detectShortages();
    if (shortages.length > 0) {
      setShortageState((s) => ({
        open: true,
        items: shortages,
        overrideCustomer,
        key: s.key + 1,
      }));
      return;
    }
    submitSale({}, overrideCustomer);
  };

  const handleSaveBillClick = async (e) => {
    e.preventDefault();
    if (!validateBeforeSubmit()) return;

    // Prevent duplicate mobile entries by asking the admin in simple Marathi
    if (!selectedCustomerId) {
      try {
        const existing = await customerApi.findByMobile(customerMobile);
        if (existing) {
          setDuplicateCustomer(existing);
          return;
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    proceedAfterCustomerCheck(null);
  };

  if (loading) {
    return <LoadingSpinner label="Preparing billing desk..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">New Customer Bill (नवीन बिल पावती)</h1>
          <p className="page-subtitle">
            ग्राहक माहिती भरा, वस्तू निवडा, आणि लगेच मराठी WhatsApp बिल पावती व PDF तयार करा.
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveBillClick} noValidate className="billing-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <CustomerSelectCard
            selectedCustomerId={selectedCustomerId}
            customerName={customerName}
            customerMobile={customerMobile}
            customerAddress={customerAddress}
            errors={errors}
            onSelectCustomer={handleSelectCustomer}
            onClearCustomer={handleClearCustomer}
            onChangeName={(val) => {
              setCustomerName(val);
              if (errors.customerName) setErrors((p) => ({ ...p, customerName: '' }));
            }}
            onChangeMobile={(val) => {
              setCustomerMobile(val);
              if (errors.customerMobile) setErrors((p) => ({ ...p, customerMobile: '' }));
            }}
            onChangeAddress={(val) => {
              setCustomerAddress(val);
              if (errors.customerAddress) setErrors((p) => ({ ...p, customerAddress: '' }));
            }}
          />

          <CartItemsCard
            categories={categories}
            cart={cart}
            cartError={errors.cart}
            itemErrors={errors.itemErrors}
            onAddProduct={addProductToCart}
            onUpdateItem={(productId, field, value) => {
              setCart((prev) =>
                prev.map((item) => (item.productId === productId ? { ...item, [field]: value } : item))
              );
              if (errors.itemErrors?.[productId]?.[field]) {
                setErrors((prev) => ({
                  ...prev,
                  itemErrors: {
                    ...prev.itemErrors,
                    [productId]: { ...prev.itemErrors[productId], [field]: '' },
                  },
                }));
              }
            }}
            onRemoveItem={(productId) =>
              setCart((prev) => prev.filter((item) => item.productId !== productId))
            }
          />
        </div>

        <BillSummaryCard
          itemCount={cart.length}
          grandTotal={grandTotal}
          paymentMode={paymentMode}
          paidInputValue={paidInputValue}
          effectivePaid={effectivePaid}
          pendingAmount={pendingAmount}
          notes={notes}
          errors={errors}
          submitting={submitting}
          onPaymentModeChange={(mode) => {
            setPaymentMode(mode);
            setPaidTouched(false);
            if (errors.paidAmount) setErrors((p) => ({ ...p, paidAmount: '' }));
          }}
          onPaidAmountChange={(value) => {
            setPaidTouched(true);
            setPaidAmount(value);
            if (errors.paidAmount) setErrors((p) => ({ ...p, paidAmount: '' }));
          }}
          onNotesChange={(val) => {
            setNotes(val);
            if (errors.notes) setErrors((p) => ({ ...p, notes: '' }));
          }}
        />
      </form>

      {shortageState.open && (
        <StockShortageModal
          key={shortageState.key}
          open
          shortageItems={shortageState.items}
          submitting={submitting}
          onCancel={() =>
            setShortageState({ open: false, items: [], overrideCustomer: null, key: 0 })
          }
          onConfirm={(choices) => submitSale(choices, shortageState.overrideCustomer || null)}
        />
      )}

      {duplicateCustomer && (
        <DuplicateCustomerModal
          open
          existingCustomer={duplicateCustomer}
          enteredDetails={{ name: customerName.trim(), address: customerAddress.trim() }}
          busy={submitting}
          onCancel={() => setDuplicateCustomer(null)}
          onUseExisting={() => {
            const chosen = {
              customerId: duplicateCustomer.id,
              name: duplicateCustomer.name,
              mobile: duplicateCustomer.mobile,
              address: duplicateCustomer.address || '',
              updateExisting: false,
            };
            handleSelectCustomer(duplicateCustomer);
            setDuplicateCustomer(null);
            proceedAfterCustomerCheck(chosen);
          }}
          onUseEntered={() => {
            const chosen = {
              customerId: duplicateCustomer.id,
              name: customerName.trim(),
              mobile: duplicateCustomer.mobile,
              address: customerAddress.trim(),
              updateExisting: true,
            };
            setDuplicateCustomer(null);
            proceedAfterCustomerCheck(chosen);
          }}
        />
      )}
    </div>
  );
}
