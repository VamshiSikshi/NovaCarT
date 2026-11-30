import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import ProductCard from '../components/product/ProductCard'
import '../styles/home.css'

function HomePage() {
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get('/api/products?page=0&size=100'),
        api.get('/api/categories'),
      ])

      setProducts(productsResponse.data?.content || [])
      setCategories(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [])
    } catch (err) {
      console.error('Failed to load homepage catalog:', err)
      setError('Unable to load the catalog. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCatalog()
  }, [loadCatalog])

  const discountedProducts = useMemo(() => {
    return products
      .filter((product) => Number(product.originalPrice) > Number(product.price))
      .slice(0, 8)
  }, [products])

  const featuredProducts = useMemo(() => {
    return products.slice(0, 8)
  }, [products])

  const handleShopNow = () => {
    navigate('/products')
  }

  if (loading) {
    return (
      <main className="home-page">
        <div className="catalog-state">
          <div className="loading-spinner" />
          <p>Loading NovaCart...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="home-page">
        <div className="catalog-state">
          <h2>Something went wrong</h2>
          <p>{error}</p>

          <button
            type="button"
            onClick={loadCatalog}
            className="primary-button"
          >
            Try Again
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-eyebrow">2026 CURATED STOREFRONT</span>

          <h1>
            Everything you need.
            <span>All in one cart.</span>
          </h1>

          <p>
            Discover thoughtfully selected products across technology,
            audio, wearables, home, and everyday essentials.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="primary-button"
              onClick={handleShopNow}
            >
              Shop Collection →
            </button>

            <a href="#deals" className="secondary-button">
              Explore Deals
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-card hero-card-main">
            <span className="hero-card-tag">FEATURED DROP</span>
            <strong>NovaCart</strong>
            <p>Precision gear, effortless checkout, fast dispatch.</p>
          </div>

          <div className="hero-stats-pair">
            <div className="hero-floating-card">
              <span>SAVINGS</span>
              <strong>Up to 30% OFF</strong>
              <small>
                {discountedProducts.length > 0
                  ? `${discountedProducts.length} active deals`
                  : 'Curated seasonal offers'}
              </small>
            </div>

            <div className="hero-floating-card">
              <span>CATALOG</span>
              <strong>{products.length}+ Items</strong>
              <small>{categories.length} categories</small>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="Store highlights">
        <div className="trust-item">
          <span className="trust-icon" aria-hidden="true">⚡</span>
          <div>
            <strong>Fast Delivery</strong>
            <span>Quick dispatch across India</span>
          </div>
        </div>

        <div className="trust-item">
          <span className="trust-icon" aria-hidden="true">✓</span>
          <div>
            <strong>Verified Quality</strong>
            <span>Authentic products &amp; clear pricing</span>
          </div>
        </div>

        <div className="trust-item">
          <span className="trust-icon" aria-hidden="true">◈</span>
          <div>
            <strong>Flexible Payments</strong>
            <span>UPI, Card &amp; Cash on Delivery</span>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">SHOP BY CATEGORY</span>
            <h2>Find what you need</h2>
          </div>

          <Link to="/products" className="section-link">
            View all →
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?categoryId=${category.id}`}
              className="category-card"
            >
              <div className="category-icon" aria-hidden="true">
                {getCategoryIcon(category.name)}
              </div>

              <div className="category-card-body">
                <h3>{category.name}</h3>
                <p>{category.description || 'Explore collection'}</p>
              </div>

              <span className="category-arrow" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      {discountedProducts.length > 0 && (
        <section className="home-section deals-section" id="deals">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">TODAY&apos;S DEALS</span>
              <h2>Worth adding to your cart</h2>
            </div>

            <Link to="/products" className="section-link">
              See all deals →
            </Link>
          </div>

          <div className="product-grid">
            {discountedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <section className="home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">FEATURED</span>
            <h2>Popular picks</h2>
          </div>

          <Link to="/products" className="section-link">
            Browse products →
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-catalog">
            <h3>No products available</h3>
            <p>Our catalog is being updated.</p>
          </div>
        )}
      </section>

      <section className="bottom-cta">
        <div>
          <span className="section-eyebrow">NOVACART</span>
          <h2>Ready to find your next favorite?</h2>
          <p>Explore the complete NovaCart collection.</p>
        </div>

        <Link to="/products" className="primary-button">
          Explore Products →
        </Link>
      </section>
    </main>
  )
}

function getCategoryIcon(name) {
  const normalizedName = (name || '').toLowerCase()

  if (normalizedName.includes('computer')) return '⌨'
  if (normalizedName.includes('audio')) return '♫'
  if (normalizedName.includes('accessor')) return '⚡'
  if (normalizedName.includes('wearable')) return '◉'
  if (normalizedName.includes('home')) return '⌂'
  if (normalizedName.includes('fashion')) return '◇'
  if (normalizedName.includes('electronic')) return '▣'

  return '✦'
}

export default HomePage