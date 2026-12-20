import { memo, useMemo } from 'react'
import { summarizeVillains } from '../utils/villains.js'

const SummaryCard = memo(function SummaryCard({ villains }) {
  const summary = useMemo(() => summarizeVillains(villains), [villains])

  return (
    <section className="summary-card" aria-label="Ringkasan data Villain">
      <div className="summary-copy">
        <span className="summary-icon" aria-hidden="true">✦</span>
        <div>
          <p className="summary-label">TOTAL KARAKTER</p>
          <p className="summary-total">{summary.total}<span> karakter tersimpan</span></p>
        </div>
      </div>
      <div className="summary-breakdown">
        {Object.entries(summary.categories).map(([category, count]) => (
          <span key={category}>
            <i className={`category-dot ${category.toLowerCase()}-dot`} /> {count} {category}
          </span>
        ))}
      </div>
    </section>
  )
})

export default SummaryCard
