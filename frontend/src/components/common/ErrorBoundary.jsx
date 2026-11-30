import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  handleRetry = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="catalog-state">
          <h2>Something went wrong</h2>
          <p>An unexpected error occurred while rendering this view.</p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button
              type="button"
              className="secondary-button"
              onClick={this.handleRetry}
            >
              Try Again
            </button>
            <button
              type="button"
              className="primary-button"
              onClick={() => window.location.assign('/')}
            >
              Back to Home
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary