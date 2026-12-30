import { useEffect, useState } from 'react';
import { categoryApi } from '../api/categoryApi';
import { productApi } from '../api/productApi';
import CategoriesTable from '../components/categories/CategoriesTable';
import CategoryFormModal from '../components/categories/CategoryFormModal';
import PaginationBar from '../components/common/PaginationBar';
import ProductFormModal from '../components/inventory/ProductFormModal';
import ProductsTable from '../components/inventory/ProductsTable';
import RestockModal from '../components/inventory/RestockModal';
import StockHistoryTable from '../components/inventory/StockHistoryTable';

const EMPTY_PAGE = { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 };

export default function InventoryPage({ notify }) {
  const [tab, setTab] = useState('products');
  const [productPage, setProductPage] = useState(EMPTY_PAGE);
  const [txPage, setTxPage] = useState(EMPTY_PAGE);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [pageSize, setPageSize] = useState(20);
  const [pageIndex, setPageIndex] = useState(0);
  const [txPageIndex, setTxPageIndex] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);

  const [productModalState, setProductModalState] = useState({ open: false, product: null, key: 0 });
  const [categoryModalState, setCategoryModalState] = useState({ open: false, category: null, key: 0 });
  const [restockTarget, setRestockTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const loadTask =
      tab === 'products'
        ? Promise.all([
            productApi.getPaged({
              query: appliedQuery,
              categoryId: categoryFilter,
              stockStatus: stockFilter,
              page: pageIndex,
              size: pageSize,
            }),
            categoryApi.getAll(),
          ]).then(([prodPageData, catList]) => {
            if (!active) return;
            setProductPage(prodPageData);
            setCategories(catList);
          })
        : tab === 'categories'
          ? categoryApi.getAll().then((catList) => {
              if (active) setCategories(catList);
            })
          : productApi
              .getTransactionsPaged({ page: txPageIndex, size: pageSize })
              .then((txPageData) => {
                if (active) setTxPage(txPageData);
              });

    loadTask
      .catch((err) => {
        if (active) notify(err.message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tab, appliedQuery, categoryFilter, stockFilter, pageIndex, txPageIndex, pageSize, refreshTick, notify]);

  const triggerReload = () => {
    setLoading(true);
    setRefreshTick((t) => t + 1);
  };

  const handleTabSwitch = (nextTab) => {
    if (nextTab !== tab) {
      setLoading(true);
      setTab(nextTab);
    }
  };

  const handleSaveProduct = async (payload) => {
    if (!payload.name) {
      notify('Please enter item name', 'error');
      return;
    }
    setSaving(true);
    try {
      if (productModalState.product) {
        await productApi.update(productModalState.product.id, payload);
        notify('Product updated successfully', 'success');
      } else {
        await productApi.create(payload);
        notify('New item added to inventory', 'success');
      }
      setProductModalState({ open: false, product: null, key: 0 });
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategory = async (payload) => {
    if (!payload.name) {
      notify('Please enter category name', 'error');
      return;
    }
    setSaving(true);
    try {
      if (categoryModalState.category) {
        await categoryApi.update(categoryModalState.category.id, payload);
        notify('Category updated successfully', 'success');
      } else {
        await categoryApi.create(payload);
        notify('New category added', 'success');
      }
      setCategoryModalState({ open: false, category: null, key: 0 });
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    try {
      await categoryApi.remove(category.id);
      notify('Category deleted', 'success');
      if (String(categoryFilter) === String(category.id)) {
        setCategoryFilter('');
      }
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleRestock = async (payload) => {
    if (!payload.quantity || payload.quantity <= 0) {
      notify('Enter a valid quantity greater than 0', 'error');
      return;
    }
    setSaving(true);
    try {
      await productApi.restock(restockTarget.id, payload);
      notify(`Stock added for ${restockTarget.name}`, 'success');
      setRestockTarget(null);
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Remove "${product.name}" from active inventory?`)) return;
    try {
      await productApi.remove(product.id);
      notify('Product removed', 'success');
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory &amp; Stock Expense</h1>
          <p className="page-subtitle">
            वस्तूंची यादी, प्रकार (Categories), उपलब्ध साठा आणि खरेदी खर्च व्यवस्थापित करा.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              setCategoryModalState((s) => ({ open: true, category: null, key: s.key + 1 }))
            }
          >
            + Add Category
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              setProductModalState((s) => ({ open: true, product: null, key: s.key + 1 }))
            }
          >
            + Add New Item
          </button>
        </div>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'products' ? 'active' : ''}`}
          onClick={() => handleTabSwitch('products')}
        >
          Products / Stock ({productPage.totalElements})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'categories' ? 'active' : ''}`}
          onClick={() => handleTabSwitch('categories')}
        >
          Categories ({categories.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'history' ? 'active' : ''}`}
          onClick={() => handleTabSwitch('history')}
        >
          Stock History &amp; Expenses
        </button>
      </div>

      {tab === 'products' && (
        <ProductsTable
          products={productPage.content}
          categories={categories}
          loading={loading}
          query={query}
          categoryFilter={categoryFilter}
          stockFilter={stockFilter}
          onQueryChange={setQuery}
          onCategoryFilterChange={(val) => {
            setLoading(true);
            setPageIndex(0);
            setCategoryFilter(val);
          }}
          onStockFilterChange={(val) => {
            setLoading(true);
            setPageIndex(0);
            setStockFilter(val);
          }}
          onSearchSubmit={(e) => {
            e.preventDefault();
            setLoading(true);
            setPageIndex(0);
            setAppliedQuery(query.trim());
          }}
          onRestock={setRestockTarget}
          onEdit={(p) =>
            setProductModalState((s) => ({ open: true, product: p, key: s.key + 1 }))
          }
          onDelete={handleDeleteProduct}
          footer={
            <PaginationBar
              page={productPage.page}
              size={productPage.size}
              totalElements={productPage.totalElements}
              totalPages={productPage.totalPages}
              loading={loading}
              onPageChange={(next) => {
                setLoading(true);
                setPageIndex(next);
              }}
              onSizeChange={(nextSize) => {
                setLoading(true);
                setPageSize(nextSize);
                setPageIndex(0);
              }}
            />
          }
        />
      )}

      {tab === 'categories' && (
        <CategoriesTable
          categories={categories}
          loading={loading}
          onAdd={() =>
            setCategoryModalState((s) => ({ open: true, category: null, key: s.key + 1 }))
          }
          onEdit={(cat) =>
            setCategoryModalState((s) => ({ open: true, category: cat, key: s.key + 1 }))
          }
          onDelete={handleDeleteCategory}
        />
      )}

      {tab === 'history' && (
        <StockHistoryTable
          transactions={txPage.content}
          loading={loading}
          footer={
            <PaginationBar
              page={txPage.page}
              size={txPage.size}
              totalElements={txPage.totalElements}
              totalPages={txPage.totalPages}
              loading={loading}
              onPageChange={(next) => {
                setLoading(true);
                setTxPageIndex(next);
              }}
              onSizeChange={(nextSize) => {
                setLoading(true);
                setPageSize(nextSize);
                setTxPageIndex(0);
              }}
            />
          }
        />
      )}

      {productModalState.open && (
        <ProductFormModal
          key={productModalState.key}
          open
          product={productModalState.product}
          categories={categories}
          saving={saving}
          onClose={() => setProductModalState({ open: false, product: null, key: 0 })}
          onSave={handleSaveProduct}
        />
      )}

      {categoryModalState.open && (
        <CategoryFormModal
          key={categoryModalState.key}
          open
          category={categoryModalState.category}
          saving={saving}
          onClose={() => setCategoryModalState({ open: false, category: null, key: 0 })}
          onSave={handleSaveCategory}
        />
      )}

      {restockTarget && (
        <RestockModal
          key={restockTarget.id}
          product={restockTarget}
          saving={saving}
          onClose={() => setRestockTarget(null)}
          onConfirm={handleRestock}
        />
      )}
    </div>
  );
}
