import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../api/axios'
import ProductCard from '../../components/product/ProductCard'
import '../../styles/products.css'

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryId = searchParams.get('categoryId') || ''

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [keyword, setKeyword] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('id,desc')

  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  const pageSize = 12

  useEffect(() => {
    let active = true

    const loadCategories = async () => {
      try {
        const res = await api.get('/api/categories')
        if (active) {
          setCategories(Array.isArray(res.data) ? res.data : [])
        }
      } catch {
        // Keep catalog usable even if category fetch fails
      }
    }

    loadCategories()

    return () => {
      active = false
    }
  }, [])

  const activeCategoryName =
    categories.find((cat) => String(cat.id) === String(categoryId))?.name ||
    (categoryId ? `Category #${categoryId}` : '')

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        size: pageSize.toString(),
        sort,
      })

      let endpoint = `/api/products?${params.toString()}`

      if (search.trim()) {
        params.set('keyword', search.trim())
        endpoint = `/api/products/search?${params.toString()}`
      } else if (categoryId) {
        params.set('categoryId', categoryId)
        endpoint = `/api/products?${params.toString()}`
      }

      const response = await api.get(endpoint)

      setProducts(response.data?.content || [])
      setTotalPages(response.data?.totalPages || 0)
      setTotalElements(response.data?.totalElements || 0)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load products. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [page, search, categoryId, sort])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    setPage(0)
  }, [categoryId, search])

  const handleSearch = (event) => {
    event.preventDefault()
    setSearch(keyword.trim())
  }

  const clearSearch = () => {
    setKeyword('')
    setSearch('')
  }

  const selectCategory = (id) => {
    const next = new URLSearchParams(searchParams)
    if (id) {
      next.set('categoryId', String(id))
    } else {
      next.delete('categoryId')
    }
    setSearchParams(next)
  }

  const clearCategory = () => {
    selectCategory('')
  }

  const clearAllFilters = () => {
    clearSearch()
    clearCategory()
  }

  const handleSort = (event) => {
    setSort(event.target.value)
    setPage(0)
  }

  const goToPage = (pageNumber) => {
    if (pageNumber < 0 || pageNumber >= totalPages) {
      return
    }

    setPage(pageNumber)
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index)
    }

    const pages = new Set([0, totalPages - 1, page, page - 1, page + 1])

    return Array.from(pages)
      .filter((pageNumber) => pageNumber >= 0 && pageNumber < totalPages)
      .sort((a, b) => a - b)
  }

  const visiblePages = getVisiblePages()

  return (
    <main className="products-page">
      <div className="products-container">
        <nav className="products-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Shop</span>
          {activeCategoryName && (
            <>
              <span>/</span>
              <span>{activeCategoryName}</span>
            </>
          )}
        </nav>

        <section className="products-hero">
          <div className="products-hero-content">
            <span className="products-eyebrow">NOVACART / SHOP</span>
            <h1>
              Shop everything
              <span> you need.</span>
            </h1>
            <p>
              Discover products for everyday life, work,
              and everything in between.
            </p>
          </div>

          <div className="products-hero-stat">
            <strong>{totalElements}</strong>
            <span>products</span>
          </div>
        </section>

        <section className="products-search-section">
          <form className="products-search" onSubmit={handleSearch}>
            <span className="products-search-icon" aria-hidden="true">
              ⌕
            </span>

            <input
              type="search"
              value={keyword}
              onChange={(event) => {
                setKeyword(event.target.value)
                if (error) setError('')
              }}
              placeholder="Search for products..."
              aria-label="Search for products"
            />

            {keyword && (
              <button
                type="button"
                className="products-search-clear"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                ×
              </button>
            )}

            <button type="submit" className="products-search-submit">
              Search
            </button>
          </form>
        </section>

        <section className="products-shop-layout">
          <aside className="products-sidebar">
            <div className="products-sidebar-heading">
              <span>CATEGORIES</span>

              {(search || categoryId) && (
                <button type="button" onClick={clearAllFilters}>
                  Clear all
                </button>
              )}
            </div>

            <div className="products-filter-section">
              <button
                type="button"
                className={`products-browse-item ${!categoryId ? 'active' : ''}`}
                onClick={clearCategory}
              >
                <span>All products</span>
                {!categoryId && !search && <strong>{totalElements}</strong>}
              </button>

              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`products-browse-item ${
                    String(cat.id) === String(categoryId) ? 'active' : ''
                  }`}
                  onClick={() => selectCategory(cat.id)}
                >
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="products-results">
            <div className="products-results-toolbar">
              <div className="products-results-heading">
                <div>
                  <h2>
                    {search
                      ? `Results for "${search}"`
                      : activeCategoryName || 'All products'}
                  </h2>

                  <p>
                    {totalElements}{' '}
                    {totalElements === 1 ? 'product' : 'products'}
                  </p>
                </div>

                {search && (
                  <button
                    type="button"
                    className="products-active-search"
                    onClick={clearSearch}
                  >
                    <span>{search}</span>
                    <b>×</b>
                  </button>
                )}

                {categoryId && (
                  <button
                    type="button"
                    className="products-active-search"
                    onClick={clearCategory}
                  >
                    <span>{activeCategoryName}</span>
                    <b>×</b>
                  </button>
                )}
              </div>

              <div className="products-sort">
                <label htmlFor="product-sort">Sort by</label>
                <select id="product-sort" value={sort} onChange={handleSort}>
                  <option value="id,desc">Newest</option>
                  <option value="name,asc">Name: A to Z</option>
                  <option value="price,asc">Price: Low to High</option>
                  <option value="price,desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {error && (
              <section className="products-state">
                <div className="products-state-icon">!</div>
                <h3>We couldn&apos;t load the products</h3>
                <p>{error}</p>
                <button type="button" onClick={loadProducts}>
                  Try again
                </button>
              </section>
            )}

            {loading && !error && (
              <div className="products-grid">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div className="product-skeleton" key={index}>
                    <div className="skeleton-image" />
                    <div className="skeleton-content">
                      <span className="skeleton-small" />
                      <span className="skeleton-title" />
                      <span className="skeleton-description" />
                      <span className="skeleton-description short" />
                      <span className="skeleton-price" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && !error && products.length > 0 && (
              <>
                <div className="products-grid">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav
                    className="products-pagination"
                    aria-label="Product pagination"
                  >
                    <button
                      type="button"
                      className="pagination-arrow"
                      disabled={page === 0}
                      onClick={() => goToPage(page - 1)}
                      aria-label="Previous page"
                    >
                      ←
                    </button>

                    {visiblePages.map((pageNumber, index) => {
                      const previousPage = visiblePages[index - 1]
                      const showGap = index > 0 && pageNumber - previousPage > 1

                      return (
                        <span className="pagination-item" key={pageNumber}>
                          {showGap && (
                            <span className="pagination-gap">…</span>
                          )}

                          <button
                            type="button"
                            className={pageNumber === page ? 'active' : ''}
                            onClick={() => goToPage(pageNumber)}
                            aria-label={`Page ${pageNumber + 1}`}
                            aria-current={pageNumber === page ? 'page' : undefined}
                          >
                            {pageNumber + 1}
                          </button>
                        </span>
                      )
                    })}

                    <button
                      type="button"
                      className="pagination-arrow"
                      disabled={page === totalPages - 1}
                      onClick={() => goToPage(page + 1)}
                      aria-label="Next page"
                    >
                      →
                    </button>
                  </nav>
                )}
              </>
            )}

            {!loading && !error && products.length === 0 && (
              <section className="products-state">
                <div className="products-state-icon">⌕</div>
                <h3>No products found</h3>
                <p>
                  We couldn&apos;t find products matching your filter. Try
                  another keyword or clear filters.
                </p>

                {(search || categoryId) && (
                  <button type="button" onClick={clearAllFilters}>
                    View all products
                  </button>
                )}
              </section>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

export default ProductsPage