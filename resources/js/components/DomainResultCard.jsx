/**
 * DomainResultCard — menampilkan 1 hasil pengecekan domain.
 *
 * Status yang possible:
 * - 'loading'     → sedang dicek (spinner + "pengecekan domain")
 * - 'available'   → tersedia (harga + tombol tambah ke keranjang)
 * - 'unavailable' → tidak tersedia (text merah)
 * - 'error'       → gagal cek (tombol cek ulang)
 */
export default function DomainResultCard({ domain, status, price, gimmickPrice, onRecheck }) {

    // Format number ke Rupiah
    const formatRupiah = (num) => {
        if (!num) return '';
        const number = Math.floor(parseFloat(num));
        return `Rp ${number.toLocaleString('id-ID')}`;
    };

    // Icon berdasarkan status
    const StatusIcon = () => {
        switch (status) {
            case 'available':
                return (
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                );
            case 'unavailable':
                return (
                    <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                );
            case 'error':
                return (
                    <div className="w-5 h-5 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 9v2m0 4h.01M12 3l9.66 16.59A1 1 0 0120.66 21H3.34a1 1 0 01-.86-1.41L12 3z" />
                        </svg>
                    </div>
                );
            case 'loading':
            default:
                return (
                    <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                        <svg className="animate-spin w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10"
                                    stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    </div>
                );
        }
    };

    // Action / right side content
    const ActionContent = () => {
        switch (status) {
            case 'available':
                return (
                    <div className="flex items-center gap-4 flex-shrink-0">
                        <div className="text-right">
                            {gimmickPrice && (
                                <span className="text-xs text-gray-400 line-through mr-2">
                                    {formatRupiah(gimmickPrice)}
                                </span>
                            )}
                            <span className="text-sm font-medium text-gray-800">
                                {formatRupiah(price)}
                            </span>
                            <span className="text-xs text-gray-500">/thn</span>
                        </div>
                        <button className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600
                                           text-white text-xs font-medium px-3 py-2 rounded-md transition-colors">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                            </svg>
                            Tambah ke keranjang
                        </button>
                    </div>
                );
            case 'unavailable':
                return (
                    <span className="text-sm font-medium text-red-500 flex-shrink-0">
                        Domain tidak tersedia
                    </span>
                );
            case 'error':
                return (
                    <button
                        onClick={() => onRecheck && onRecheck(domain)}
                        className="text-sm text-gray-600 border border-gray-300 rounded-md px-3 py-1.5
                                   hover:bg-gray-50 transition-colors flex-shrink-0"
                    >
                        Cek Ulang
                    </button>
                );
            case 'loading':
            default:
                return (
                    <span className="text-xs text-gray-400 flex-shrink-0">
                        pengecekan domain
                    </span>
                );
        }
    };

    return (
        <div className={`flex items-center justify-between py-4 px-4 border-b border-gray-100
                         hover:bg-gray-50/50 transition-colors ${
                             status === 'available' ? 'bg-white' : ''
                         }`}>
            {/* Left: icon + domain name */}
            <div className="flex items-center gap-3 min-w-0">
                <StatusIcon />
                <span className={`text-sm truncate ${
                    status === 'unavailable' ? 'text-gray-400' : 'text-gray-800'
                }`}>
                    {domain}
                </span>
            </div>

            {/* Right: action */}
            <ActionContent />
        </div>
    );
}
