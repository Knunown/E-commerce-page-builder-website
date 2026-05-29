import React, { useEffect, useState } from "react";
import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import { fetchJSON } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { toast } from "react-hot-toast";
import Chatbox from "./Chatbox";

export default function UserLayout({ children, title = "Toy" }) {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [menus, setMenus] = useState([]);
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchJSON("/api/categories")
      .then(setCategories)
      .catch((e) => console.error("Lỗi tải danh mục:", e));

    fetchJSON("/api/brands")
      .then(setBrands)
      .catch((e) => console.error("Lỗi tải thương hiệu:", e));

    fetchJSON("/api/menus")
      .then(setMenus)
      .catch((e) => console.error("Lỗi tải menu:", e));
  }, []);

  // Debounce search suggestions
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true);
        try {
          const data = await fetchJSON(`/api/products?q=${encodeURIComponent(searchQuery.trim())}&limit=5`);
          setSuggestions(data.products || []);
          setShowSuggestions(true);
        } catch (error) {
          console.error("Lỗi tải gợi ý tìm kiếm:", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".search-container")) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  return (
    <div className="mkd-body">
      <Head>
        <title>{`${title}`}</title>
        <link rel="stylesheet" href="/user.css" />
      </Head>

      {/* TOPBAR */}
      {/* <div className="topbar">
        <span>🚚 Miễn phí vận chuyển đơn từ 500k</span>
        <span>🛡️ Đồ chơi chính hãng 100%</span>
        <span>✨ Tích điểm đổi quà hấp dẫn</span>
      </div> */}

      {/* HEADER */}
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="logo1">
            <img src={'https://res.cloudinary.com/dvh0h5xn2/image/upload/v1779282410/ChatGPT_Image_20_06_20_20_thg_5_2026_bz6rat.png'} alt="Logo của tôi" style={{height:70}}/>
          </Link>
          <div className="search-container">
            <form className="search-bar" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Tìm kiếm đồ chơi cho bé..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.trim().length >= 2 && setShowSuggestions(true)}
              />
              <button type="submit" className="search-btn">🔍</button>
            </form>

            {showSuggestions && (
              <div className="search-suggestions">
                {isSearching ? (
                  <div className="suggestion-loading">Đang tìm kiếm...</div>
                ) : suggestions.length > 0 ? (
                  <>
                    <div className="suggestion-header">Sản phẩm gợi ý</div>
                    <ul className="suggestion-list">
                      {suggestions.map((prod) => {
                        const finalPrice = prod.discount > 0 
                          ? Math.round(prod.price * (1 - prod.discount / 100)) 
                          : prod.price;
                        
                        return (
                          <li key={prod._id} className="suggestion-item">
                            <Link 
                              href={`/products/${prod.slug}`} 
                              onClick={() => setShowSuggestions(false)}
                              className="suggestion-link"
                            >
                              <div className="suggestion-img">
                                <img src={prod.imageUrl} alt={prod.name} />
                              </div>
                              <div className="suggestion-info">
                                <div className="suggestion-name">{prod.name}</div>
                                <div className="suggestion-prices">
                                  <span className="suggestion-final-price">
                                    {formatPrice(finalPrice)}
                                  </span>
                                  {prod.discount > 0 && (
                                    <span className="suggestion-old-price">
                                      {formatPrice(prod.price)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="suggestion-footer">
                      <Link 
                        href={`/products?q=${encodeURIComponent(searchQuery)}`}
                        onClick={() => setShowSuggestions(false)}
                      >
                        Xem tất cả kết quả cho "{searchQuery}"
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="suggestion-empty">Không tìm thấy sản phẩm nào</div>
                )}
              </div>
            )}
          </div>

          <div className="header-actions">
            {/* <div className="action-btn">
              <span className="action-icon">📍</span>
              <span className="action-label">Cửa hàng</span>
            </div> */}

            <div 
              className="action-btn" 
              onClick={() => {
                if (!user) {
                  toast.error("Vui lòng đăng nhập để xem giỏ hàng!");
                  router.push("/login");
                } else {
                  router.push("/cart");
                }
              }}
            >
              <span className="action-icon">🛒</span>
              <span className="action-label">Giỏ hàng</span>
              <span className="cart-count">{cartCount}</span>
            </div>
            
            {user ? (
              <div className="user-menu">
                <div className="action-btn">
                  <span className="action-icon">👤</span>
                  <span className="action-label">{user.name}</span>
                </div>

                <div className="user-dropdown">
                  <Link href="/profile" className="dropdown-item admin">
                    Thông tin cá nhân
                  </Link>
                  <Link href="/my-orders" className="dropdown-item admin">
                    Đơn hàng của tôi
                  </Link>
                  {user.role === "admin" && (
                    <Link href="/admin" className="dropdown-item admin">
                      Quản trị
                    </Link>
                  )}

                  <button onClick={logout} className="dropdown-item logout">
                    Đăng xuất
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/login" className="action-btn">
                <span className="action-icon">👤</span>
                <span className="action-label">Tài khoản</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* NAV */}
      <nav className="nav">
        <ul>
          {menus.map((menu) => (
            <li key={menu._id} className={menu.isDropdown ? "has-dropdown" : ""}>
              {menu.isDropdown ? (
                <>
                  <span className="nav-dropdown-title">
                    {menu.title} <span className="arrow">▼</span>
                  </span>
                  <ul className="dropdown-menu">
                    {menu.dropdownType === "categories" ? (
                      <>
                        {categories.map((cat) => (
                          <li key={cat._id}>
                            <Link href={`/products?category=${cat.slug}`}>{cat.name}</Link>
                          </li>
                        ))}
                      </>
                    ) : menu.dropdownType === "brands" ? (
                      <>
                        {brands.map((brand) => (
                          <li key={brand._id}>
                            <Link href={`/products?brand=${brand.slug}`}>{brand.name}</Link>
                          </li>
                        ))}
                      </>
                    ) : (
                      menu.customItems?.map((item, idx) => (
                        <li key={idx}>
                          <Link href={item.url}>{item.title}</Link>
                        </li>
                      ))
                    )}
                  </ul>
                </>
              ) : (
                <Link href={menu.url} className={router.pathname === menu.url ? "active" : ""}>
                  {menu.title}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <main>{children}</main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              {/* <div className="logo-text1"><span>ToyLand</span></div> */}
              <img src={'https://res.cloudinary.com/dvh0h5xn2/image/upload/v1779282410/ChatGPT_Image_20_06_20_20_thg_5_2026_bz6rat.png'} alt="Logo của tôi" style={{height:150}}/>
              <p style={{marginTop:0}}>Chuỗi cửa hàng đồ chơi trẻ em uy tín hàng đầu Việt Nam, mang đến niềm vui và sự phát triển toàn diện cho bé.</p>
              <div className="social-links">
                <a href="#">f</a>
                <a href="#">t</a>
                <a href="#">i</a>
                <a href="#">y</a>
              </div>
            </div>
            <div className="footer-col">
              <h4>VỀ TOYLAND</h4>
              <ul>
                <li><a href="/pages/aboutToyLand">Giới thiệu công ty</a></li>
                <li><a href="#">Hệ thống cửa hàng</a></li>
                <li><a href="#">Tuyển dụng</a></li>
                <li><a href="/pages/lienhe">Liên hệ</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>HỖ TRỢ KHÁCH HÀNG</h4>
              <ul>
                <li><a href="#">Chính sách đổi trả</a></li>
                <li><a href="#">Chính sách vận chuyển</a></li>
                <li><a href="#">Chính sách bảo mật</a></li>
                <li><a href="#">Hướng dẫn mua hàng</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>LIÊN HỆ</h4>
              <ul>
                <li>📍 123 Phố Huế, Quận Hai Bà Trưng, Hà Nội</li>
                <li>📞 Hotline: 0868073830</li>
                <li>📧 Email: da29022004@gmail.com</li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 ToyLand. All rights reserved.</p>
            <div className="payment-methods">
              {/* <span>💳</span><span>💰</span><span>📱</span> */}
            </div>
          </div>
        </div>
      </footer>

      <Chatbox />
    </div>
  );
}
