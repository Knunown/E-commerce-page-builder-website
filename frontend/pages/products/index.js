import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { fetchJSON } from "../../lib/api";
import UserLayout from "../../components/UserLayout";
import ProductCard from "../../components/ProductCard";

export default function AllProducts() {
  const router = useRouter();
  const { sort, category, brand, q, minPrice, maxPrice, status, page = 1 } = router.query;
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [availableBrands, setAvailableBrands] = useState([]);
  const [availablePrices, setAvailablePrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("Tất cả sản phẩm");

  // Price filter options
  const priceRanges = [
    { label: "Dưới 100k", min: 0, max: 100000 },
    { label: "100k - 300k", min: 100000, max: 300000 },
    { label: "300k - 500k", min: 300000, max: 500000 },
    { label: "500k - 1tr", min: 500000, max: 1000000 },
    { label: "Trên 1tr", min: 1000000, max: 100000000 },
  ];

  // Check if a price range is available based on product data
  const isPriceRangeAvailable = (min, max) => {
    return availablePrices.some(price => price >= min && price <= max);
  };

  useEffect(() => {
    // Fetch all categories and brands once for reference
    const loadInitialData = async () => {
      try {
        const [catData, brandData] = await Promise.all([
          fetchJSON("/api/categories"),
          fetchJSON("/api/brands"),
        ]);
        setCategories(catData);
        setBrands(brandData);
      } catch (error) {
        console.error("Lỗi tải dữ liệu ban đầu:", error);
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    const loadFacets = async () => {
      try {
        const params = new URLSearchParams();
        if (q) params.append("q", q);
        if (category) params.append("category", category);
        if (brand) params.append("brand", brand);
        
        const data = await fetchJSON(`/api/products/facets?${params.toString()}`);
        setAvailableCategories(data.categories);
        setAvailableBrands(data.brands);
        setAvailablePrices(data.availablePrices || []);
      } catch (error) {
        console.error("Lỗi tải facets:", error);
      }
    };
    
    if (router.isReady) {
      loadFacets();
    }
  }, [router.isReady, category, brand, q]);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        let url = "/api/products";
        const params = new URLSearchParams();
        
        if (sort) params.append("sort", sort);
        if (category) params.append("category", category);
        if (brand) params.append("brand", brand);
        if (q) params.append("q", q);
        if (minPrice) params.append("minPrice", minPrice);
        if (maxPrice) params.append("maxPrice", maxPrice);
        if (status) params.append("status", status);
        params.append("page", page);
        params.append("limit", 16);
        
        const queryString = params.toString();
        if (queryString) url += `?${queryString}`;
        
        const data = await fetchJSON(url);
        setProducts(data.products);
        setTotalProducts(data.total);
        setTotalPages(data.pages);
        
        // Set page title based on filters
        if (q) {
          setTitle(`Kết quả tìm kiếm cho: "${q}"`);
        } else if (category) {
          const cat = categories.find(c => c.slug === category);
          setTitle(cat ? cat.name : "Danh mục sản phẩm");
        } else if (brand) {
          const b = brands.find(br => br.slug === brand);
          setTitle(b ? b.name : "Thương hiệu");
        } else if (sort === "soldCount") {
          setTitle("Sản phẩm bán chạy");
        } else if (sort === "newest") {
          setTitle("Sản phẩm mới nhất");
        } else if (status === "sale") {
          setTitle("Sản phẩm đang giảm giá");
        } else {
          setTitle("Tất cả sản phẩm");
        }
      } catch (error) {
        console.error("Lỗi tải sản phẩm:", error);
      } finally {
        setLoading(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    if (router.isReady) {
      loadProducts();
    }
  }, [router.isReady, sort, category, brand, q, minPrice, maxPrice, status, page, categories, brands]);

  const updateFilter = (newParams) => {
    const currentQuery = { ...router.query };
    const updatedQuery = { ...currentQuery, ...newParams };
    
    // Reset to page 1 when filter changes, unless only page is changing
    if (!newParams.page) {
      updatedQuery.page = 1;
    }

    // Remove params if they are empty or null
    Object.keys(updatedQuery).forEach(key => {
      if (updatedQuery[key] === undefined || updatedQuery[key] === null || updatedQuery[key] === "") {
        delete updatedQuery[key];
      }
    });

    router.push({
      pathname: "/products",
      query: updatedQuery,
    });
  };

  const handlePriceFilter = (min, max) => {
    if (Number(minPrice) === min && Number(maxPrice) === max) {
      updateFilter({ minPrice: "", maxPrice: "" });
    } else {
      updateFilter({ minPrice: min, maxPrice: max });
    }
  };

  const clearFilters = () => {
    router.push("/products");
  };

  // Filter display lists - always show selected item even if not in facets
  const displayCategories = categories.filter(cat => 
    availableCategories.some(ac => ac._id === cat._id) || category === cat.slug
  );
  
  const displayBrands = brands.filter(b => 
    availableBrands.some(ab => ab._id === b._id) || brand === b.slug
  );

  return (
    <UserLayout title={title}>
      <section className="section">
        <div className="container">
          <div className="products-page-layout">
            {/* SIDEBAR */}
            <aside className="products-sidebar">
              <div className="sidebar-header">
                <h3>BỘ LỌC</h3>
                {(category || brand || minPrice || maxPrice || q || status) && (
                  <button onClick={clearFilters} className="clear-filter-btn">Xóa hết</button>
                )}
              </div>

              {/* Category Filter */}
              <div className="filter-group">
                <h4>Danh mục</h4>
                <ul className="filter-list">
                  {displayCategories.map((cat) => (
                    <li key={cat._id}>
                      <button 
                        className={`filter-item-btn ${category === cat.slug ? "active" : ""}`}
                        onClick={() => updateFilter({ category: category === cat.slug ? "" : cat.slug })}
                      >
                        {cat.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Brand Filter */}
              <div className="filter-group">
                <h4>Thương hiệu</h4>
                <ul className="filter-list">
                  {displayBrands.map((b) => (
                    <li key={b._id}>
                      <button 
                        className={`filter-item-btn ${brand === b.slug ? "active" : ""}`}
                        onClick={() => updateFilter({ brand: brand === b.slug ? "" : b.slug })}
                      >
                        {b.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Price Filter */}
              <div className="filter-group">
                <h4>Khoảng giá</h4>
                <ul className="filter-list">
                  {priceRanges.map((range, index) => {
                    const isAvailable = isPriceRangeAvailable(range.min, range.max);
                    const isActive = Number(minPrice) === range.min && Number(maxPrice) === range.max;
                    
                    if (!isAvailable && !isActive) return null;

                    return (
                      <li key={index}>
                        <button 
                          className={`filter-item-btn ${isActive ? "active" : ""}`}
                          onClick={() => handlePriceFilter(range.min, range.max)}
                        >
                          {range.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="products-main-content">
              <div className="section-header">
                <h2>{title}</h2>
                <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
                  <div className="sort-select-wrapper">
                    <select 
                      value={status === "sale" ? "sale" : (sort || "newest")} 
                      onChange={(e) => {
                        if (e.target.value === "sale") {
                          updateFilter({ status: "sale", sort: "" });
                        } else {
                          updateFilter({ status: "", sort: e.target.value });
                        }
                      }}
                      className="sort-select"
                    >
                      <option value="newest">Mới nhất</option>
                      <option value="soldCount">Bán chạy nhất</option>
                      <option value="priceAsc">Giá thấp đến cao</option>
                      <option value="priceDesc">Giá cao đến thấp</option>
                      <option value="sale">Đang giảm giá</option>
                    </select>
                  </div>
                  <span className="products-count">
                    {totalProducts} sản phẩm
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="loading-state">
                  Đang tải danh sách sản phẩm...
                </div>
              ) : products.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-emoji">🧸</div>
                  <h3>Không tìm thấy sản phẩm nào</h3>
                  <button onClick={clearFilters} className="btn-primary">Xem tất cả sản phẩm</button>
                </div>
              ) : (
                <>
                  <div className="products-grid">
                    {products.map((prod) => (
                      <ProductCard 
                        key={prod._id} 
                        prod={prod} 
                        badge={sort === "soldCount" ? "HOT" : (new Date() - new Date(prod.createdAt) < 7 * 24 * 60 * 60 * 1000 ? "NEW" : null)}
                      />
                    ))}
                  </div>

                  {/* PAGINATION UI */}
                  {totalPages > 1 && (
                    <div className="user-pagination">
                      <button 
                        className="p-btn" 
                        disabled={Number(page) === 1}
                        onClick={() => updateFilter({ page: Number(page) - 1 })}
                      >
                        &laquo; Trước
                      </button>
                      
                      {[...Array(totalPages)].map((_, i) => {
                        const pNum = i + 1;
                        // Logic to show limited page numbers if there are too many
                        if (
                          totalPages > 7 && 
                          pNum !== 1 && 
                          pNum !== totalPages && 
                          Math.abs(pNum - Number(page)) > 2
                        ) {
                          if (pNum === 2 || pNum === totalPages - 1) return <span key={pNum}>...</span>;
                          return null;
                        }

                        return (
                          <button 
                            key={pNum} 
                            className={`p-btn ${Number(page) === pNum ? "active" : ""}`}
                            onClick={() => updateFilter({ page: pNum })}
                          >
                            {pNum}
                          </button>
                        );
                      })}

                      <button 
                        className="p-btn" 
                        disabled={Number(page) === totalPages}
                        onClick={() => updateFilter({ page: Number(page) + 1 })}
                      >
                        Tiếp &raquo;
                      </button>
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      </section>
    </UserLayout>
  );
}
