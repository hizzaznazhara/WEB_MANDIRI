import { memo, useEffect, useState } from 'react'
import VillainCard from './VillainCard.jsx'

const PAGE_SIZE = 6

function VillainList({ villains, onDelete, onEdit, loading, canManage, searchQuery, categoryFilter, onClearFilters }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [villains])

  if (loading) {
    return <div className="empty-state" role="status"><p>Memuat direktori dari API…</p></div>
  }

  if (villains.length === 0) {
    const hasFilters = Boolean(searchQuery.trim()) || categoryFilter !== 'all'

    return (
      <div className="empty-state" role="status">
        <span className="empty-icon" aria-hidden="true">⌕</span>
        <h3>{hasFilters ? 'Tidak ada hasil yang cocok' : 'Belum ada data Villain'}</h3>
        <p>{hasFilters ? 'Coba kata kunci atau kategori lain.' : 'Tambahkan karakter pertama lewat form di samping.'}</p>
        {hasFilters && <button className="clear-filters-button" type="button" onClick={onClearFilters}>Hapus filter</button>}
      </div>
    )
  }

  return (
    <div className="villain-list">
      {villains.slice(0, visibleCount).map((villain) => (
        <VillainCard key={villain.id} villain={villain} onDelete={onDelete} onEdit={onEdit} canManage={canManage} />
      ))}
      {visibleCount < villains.length && (
        <button className="load-more-button" type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
          Tampilkan {Math.min(PAGE_SIZE, villains.length - visibleCount)} karakter lagi
        </button>
      )}
    </div>
  )
}

export default memo(VillainList)
