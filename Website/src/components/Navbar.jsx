const NAV_ITEMS = [
  { label: 'Home', page: 'home', href: '#home' },
  { label: 'Products', page: 'products', href: '#products' },
  { label: 'About', page: 'about', href: '#about' },
  { label: 'Recipes', page: 'recipes', href: '#recipes' },
  { label: 'Contact', page: 'contact', href: '#contact' },
];

export default function Navbar({
  currentPage = 'home',
  bagCount = 0,
  onNavigate,
  isStatic = false,
}) {
  const handleLinkClick = (event, item) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(item.page);
  };

  return (
    <header className={`meli-nav${isStatic ? ' meli-nav--static' : ''}`}>
      <div className="meli-nav-right">
        <nav aria-label="Primary" className="meli-nav-links">
          {NAV_ITEMS.map((item) => {
            const isActive = item.page === currentPage;
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item)}
                className={`meli-nav-link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="meli-nav-icons">
          <button
            type="button"
            className="meli-icon-btn"
            aria-label="Shopping cart"
            onClick={() => window.dispatchEvent(new CustomEvent('fn:open-cart'))}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="20" r="1.4" />
              <circle cx="17" cy="20" r="1.4" />
              <path d="M3 4h2.5l2.2 10.5a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6.2" />
            </svg>
            {bagCount > 0 && (
              <span className="meli-bag-badge" aria-label={`${bagCount} items in cart`}>
                {bagCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className="meli-icon-btn"
            aria-label="Profile / Login"
            onClick={() => window.dispatchEvent(new CustomEvent('fn:open-auth'))}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8.5" r="4" />
              <path d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
