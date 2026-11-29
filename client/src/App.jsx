import { useState } from "react";
import "./App.css";

const products = [
  {
    name: "CLVB",
    category: "Whisky",
    description: "Smooth oak, warm spice, and a mellow finish.",
    price: "₱1,850",
    artwork: "whisky",
    label: "CLVB",
  },
  {
    name: "Fundador",
    category: "Brandy",
    description: "A rich and smooth brandy with a distinctive character.",
    price: "₱1,290",
    artwork: "brandy",
    label: "FUNDA",
  },
  {
    name: "Soju",
    category: "Soju",
    description: "A smooth Korean spirit with a clean, refreshing taste.",
    price: "₱180",
    artwork: "soju",
    label: "SOJU",
  },
];

function App() {
  const [activePage, setActivePage] = useState("home");

  return (
    <div className="app">
      <header className="main-nav">
        <div className="nav-brand">ALAKsan</div>
        <nav className="nav-links" aria-label="Main navigation">
          <button
            type="button"
            className={activePage === "home" ? "is-active" : ""}
            aria-pressed={activePage === "home"}
            onClick={() => setActivePage("home")}
          >
            Home
          </button>
          <button
            type="button"
            className={activePage === "products" ? "is-active" : ""}
            aria-pressed={activePage === "products"}
            onClick={() => setActivePage("products")}
          >
            Products
          </button>
        </nav>
      </header>

      <main className="page-content">
        {activePage === "home" ? (
          <section className="homepage">
            <div className="welcome-container">
              <span className="welcome-mark" aria-hidden="true">A</span>
              <h1>Welcome to ALAKsan!</h1>
              <p>
                Your trusted online marketplace for discovering quality
                alcoholic beverages from authorized sellers.
              </p>
              <h2>Shop responsibly. Drink responsibly.</h2>
            </div>
          </section>
        ) : (
          <section className="products-page" aria-labelledby="products-title">
            <div className="products-heading">
              <p className="section-eyebrow">Explore the collection</p>
              <h1 id="products-title">Our Products</h1>
              <p>Discover a few good finds from trusted sellers.</p>
            </div>
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product.name}>
                  <div
                    className={`product-visual product-visual--${product.artwork}`}
                    aria-hidden="true"
                  >
                    <span className="product-bottle">
                      <span className="product-label">{product.label}</span>
                    </span>
                  </div>
                  <div className="product-details">
                    <p className="product-category">{product.category}</p>
                    <h2>{product.name}</h2>
                    <p className="product-description">{product.description}</p>
                    <p className="product-price">{product.price}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
