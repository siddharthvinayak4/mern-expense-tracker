function DashboardSummary({ expenses = [] }) {
  const totalSpent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const total = expenses.length;

  const byCategory = expenses.reduce((acc, e) => {
    const category = e.category || 'Other';
    acc[category] = (acc[category] || 0) + (e.amount || 0);
    return acc;
  }, {});

  const categoryRows = Object.entries(byCategory)
    .map(([category, spent]) => ({
      category,
      spent,
      percent: totalSpent ? (spent / totalSpent) * 100 : 0,
    }))
    .sort((a, b) => b.spent - a.spent);

  return (
    <section className="dashboard-summary card" aria-label="Dashboard summary">
      <h2 className="section-title">Dashboard Summary</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Spent</span>
          <span className="stat-value">${totalSpent.toFixed(2)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Transactions</span>
          <span className="stat-value">{total}</span>
        </div>
      </div>

      <div className="category-breakdown">
        <h3 className="subsection-title">Spending by Category</h3>
        {categoryRows.length === 0 ? (
          <p className="muted-text">No spending data yet.</p>
        ) : (
          <ul className="category-list">
            {categoryRows.map(({ category, spent, percent }) => (
              <li key={category} className="category-row">
                <div className="category-meta">
                  <span className="category-name">{category}</span>
                  <span className="category-amount">
                    ${spent.toFixed(2)}
                    <span className="muted-text"> · {percent.toFixed(1)}%</span>
                  </span>
                </div>
                <div className="progress-track" role="presentation">
                  <div
                    className="progress-bar"
                    style={{ width: `${percent}%` }}
                    aria-hidden="true"
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default DashboardSummary;