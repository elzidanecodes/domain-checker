import { useState } from 'react';
import DomainResultCard from './DomainResultCard';

/**
 * DomainResultList — render daftar hasil domain dengan pagination.
 *
 * Props:
 * - results: array of { domain, status, price, gimmickPrice }
 * - limit: jumlah domain per halaman (dari config SEARCH_DOMAIN_LIMIT_SHOW_DOMAIN)
 * - onRecheck: callback saat user klik "Cek Ulang"
 */
export default function DomainResultList({ results, limit = 15, onRecheck }) {
    const [showAll, setShowAll] = useState(false);

    if (!results || results.length === 0) return null;

    const visibleResults = showAll ? results : results.slice(0, limit);
    const hasMore = results.length > limit && !showAll;

    return (
        <div className="w-full max-w-3xl mx-auto mt-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Rekomendasi ekstensi domain lainnya
            </h2>

            <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
                {visibleResults.map((item, index) => (
                    <DomainResultCard
                        key={`${item.domain}-${index}`}
                        domain={item.domain}
                        status={item.status}
                        price={item.price}
                        gimmickPrice={item.gimmickPrice}
                        onRecheck={onRecheck}
                    />
                ))}
            </div>

            {/* Show more button */}
            {hasMore && (
                <div className="text-center mt-4">
                    <button
                        onClick={() => setShowAll(true)}
                        className="text-sm text-orange-500 hover:text-orange-600 font-medium
                                   transition-colors"
                    >
                        Tampilkan {results.length - limit} domain lainnya ↓
                    </button>
                </div>
            )}
        </div>
    );
}
