import { useEffect, useMemo, useState } from 'react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import { RECIPES, RECIPE_CATEGORIES } from '../data/recipes.js';
import '../styles/home.css';
import '../styles/recipes-page.css';

export default function RecipesPage({ bagCount = 0, onNavigate }) {
  const [category, setCategory] = useState('all');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (!selectedRecipe) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedRecipe(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedRecipe]);

  const filteredRecipes = useMemo(() => {
    if (category === 'all') return RECIPES;
    return RECIPES.filter((r) => r.category === category);
  }, [category]);

  const openRecipe = (recipe) => {
    setSelectedRecipe(recipe);
    setCheckedItems({});
  };

  const toggleIngredient = (idx) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="recipes-page">
      <Navbar
        currentPage="recipes"
        bagCount={bagCount}
        onNavigate={onNavigate}
        isStatic
      />

      <main className="recipes-main">
        <header className="recipes-hero">
          <div className="recipes-clip">
            <p className="recipes-eyebrow">KITCHEN JOURNAL</p>
          </div>
          <div className="recipes-clip">
            <h1 className="recipes-title">
              Golden <em>Recipes</em>
            </h1>
          </div>
          <span className="recipes-rule" aria-hidden="true" />
          <p className="recipes-lead">
            Simple, seasonal pairings designed to celebrate the floral aroma and
            living enzymes of raw, unheated honey.
          </p>
        </header>

        <div
          className="recipes-filters"
          role="tablist"
          aria-label="Filter recipes by category"
        >
          {RECIPE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              className={`recipes-filter-btn${category === cat.id ? ' is-active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="recipes-grid" key={category}>
          {filteredRecipes.map((recipe, index) => (
            <article
              key={recipe.id}
              className="recipe-card"
              style={{ '--card-delay': `${index * 65}ms` }}
              onClick={() => openRecipe(recipe)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openRecipe(recipe);
                }
              }}
            >
              <div className="recipe-image-wrap">
                <span className="recipe-time-badge">{recipe.time}</span>
                <img
                  src={recipe.image}
                  alt={recipe.imageAlt}
                  className="recipe-image"
                  loading="lazy"
                />
              </div>

              <div className="recipe-body">
                <p className="recipe-meta">
                  {recipe.categoryLabel} · {recipe.servings}
                </p>
                <h2 className="recipe-title">{recipe.title}</h2>
                <p className="recipe-summary">{recipe.summary}</p>
                <div className="recipe-footer">
                  <span className="recipe-pairing">
                    Pairs with <strong>{recipe.honeyUsed}</strong>
                  </span>
                  <span className="recipe-read-link">Read recipe →</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {selectedRecipe && (
        <div
          className="recipe-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-modal-title"
          onClick={() => setSelectedRecipe(null)}
        >
          <div className="recipe-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="recipe-modal-close"
              aria-label="Close recipe"
              onClick={() => setSelectedRecipe(null)}
            >
              ×
            </button>

            <div className="recipe-modal-media">
              <img
                src={selectedRecipe.image}
                alt={selectedRecipe.imageAlt}
                className="recipe-modal-img"
              />
            </div>

            <div className="recipe-modal-content">
              <p className="recipe-modal-tag">
                {selectedRecipe.categoryLabel} · {selectedRecipe.time} ·{' '}
                {selectedRecipe.servings}
              </p>
              <h2 id="recipe-modal-title" className="recipe-modal-title">
                {selectedRecipe.title}
              </h2>
              <p className="recipe-modal-pairing">
                Featured Honey: <strong>{selectedRecipe.honeyUsed}</strong>
              </p>

              <div className="recipe-modal-section">
                <h3 className="recipe-modal-subhead">Ingredients</h3>
                <ul className="recipe-ingredients">
                  {selectedRecipe.ingredients.map((item, idx) => (
                    <li key={item}>
                      <label
                        className={`recipe-check${checkedItems[idx] ? ' is-checked' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(checkedItems[idx])}
                          onChange={() => toggleIngredient(idx)}
                        />
                        <span>{item}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="recipe-modal-section">
                <h3 className="recipe-modal-subhead">Method</h3>
                <ol className="recipe-steps">
                  {selectedRecipe.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
