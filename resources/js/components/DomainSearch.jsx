import { useState, useEffect, useCallback } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '../Layouts/AppLayout';
import SearchBar from '../Components/SearchBar';
import DomainResultList from '../Components/DomainResultList';

/**
 * DomainSearch — Halaman utama pencarian domain.
 *
 * FLOW (sesuai flowchart requirement):
 * 1. User input domain (misal: "jagoanhosting.com")
 * 2. Parse → keyword: "jagoanhosting", extension: "com"
 * 3. Baca config → ambil semua extensions
 * 4. Generate list domain: keyword + setiap extension
 * 5. Spotlight extensions ditampilkan duluan
 * 6. Cek setiap domain secara async via WHOIS API
 * 7. Update state per domain saat response datang
 */
export default function DomainSearch() {
    const [config, setConfig] = useState(null);
    const [extensions, setExtensions] = useState([]);
    const [spotlightExts, setSpotlightExts] = useState([]);
    const [limitShow, setLimitShow] = useState(15);
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    // ========================================
    // 1. FETCH CONFIG ON MOUNT
    // ========================================
    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            const res = await fetch('/api/domain/config');
            const data = await res.json();

            if (data.success && data.data) {
                setConfig(data.data.config);
                setExtensions(data.data.extensions || []);
                setSpotlightExts(data.data.config?.SEARCH_DOMAIN_SPOTLIGHT || []);
                setLimitShow(
                    parseInt(data.data.config?.SEARCH_DOMAIN_LIMIT_SHOW_DOMAIN) || 15
                );
            }
        } catch (err) {
            console.error('Failed to fetch config:', err);
        }
    };

    // ========================================
    // 2. PARSE DOMAIN INPUT
    // ========================================
    const parseDomain = (input) => {
        // Bersihkan input
        let cleaned = input.trim().toLowerCase();
        // Hapus protocol jika ada
        cleaned = cleaned.replace(/^https?:\/\//, '');
        // Hapus trailing slash
        cleaned = cleaned.replace(/\/+$/, '');
        // Hapus www.
        cleaned = cleaned.replace(/^www\./, '');

        // Coba pisahkan keyword dan extension
        // Cek apakah input sudah ada extension yang dikenal
        let keyword = cleaned;
        let inputExt = null;

        // Sort extensions by length (longest first) supaya .co.id match sebelum .id
        const sortedExts = [...extensions]
            .map((e) => e.extension)
            .sort((a, b) => b.length - a.length);

        for (const ext of sortedExts) {
            const suffix = `.${ext}`;
            if (cleaned.endsWith(suffix)) {
                keyword = cleaned.slice(0, -suffix.length);
                inputExt = ext;
                break;
            }
        }

        // Jika masih ada dot di keyword (misal user ketik tanpa extension yang dikenal),
        // ambil sebelum dot pertama
        if (keyword.includes('.')) {
            keyword = keyword.split('.')[0];
        }

        return { keyword, inputExt };
    };

    // ========================================
    // 3. GENERATE DOMAIN LIST (sorted by spotlight)
    // ========================================
    const generateDomainList = (keyword, inputExt) => {
        const domains = [];
        const addedExts = new Set();

        // Helper: buat domain entry
        const createEntry = (ext) => {
            const extData = extensions.find((e) => e.extension === ext);
            return {
                domain: `${keyword}.${ext}`,
                extension: ext,
                status: 'loading',
                price: extData?.register?.[0] || null,
                gimmickPrice: extData?.gimmick_price || null,
            };
        };

        // A. Jika user input extension spesifik, taruh paling atas
        if (inputExt) {
            domains.push(createEntry(inputExt));
            addedExts.add(inputExt);
        }

        // B. Spotlight extensions (prioritas)
        for (const spotExt of spotlightExts) {
            const ext = spotExt.replace(/^\./, ''); // hapus leading dot
            if (!addedExts.has(ext)) {
                domains.push(createEntry(ext));
                addedExts.add(ext);
            }
        }

        // C. Sisanya dari all extensions
        for (const extData of extensions) {
            if (!addedExts.has(extData.extension)) {
                domains.push(createEntry(extData.extension));
                addedExts.add(extData.extension);
            }
        }

        return domains;
    };

    // ========================================
    // 4. CHECK SINGLE DOMAIN (WHOIS)
    // ========================================
    const checkSingleDomain = async (domainName) => {
        try {
            const res = await fetch('/api/domain/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ domain: domainName }),
            });

            const data = await res.json();

            // Tentukan status berdasarkan response
            if (!res.ok || data.success === false) {
                return 'error';
            }

            // WHOIS API biasanya return available: true/false
            // Sesuaikan dengan actual response structure
            if (data.available === true || data.data?.available === true) {
                return 'available';
            } else if (data.available === false || data.data?.available === false) {
                return 'unavailable';
            }

            // Fallback: cek dari status field
            if (data.status === 'available') return 'available';
            if (data.status === 'unavailable' || data.status === 'registered') return 'unavailable';

            return 'error';
        } catch (err) {
            console.error(`WHOIS check failed for ${domainName}:`, err);
            return 'error';
        }
    };

    // ========================================
    // 5. MAIN SEARCH HANDLER
    // ========================================
    const handleSearch = useCallback(
        async (input) => {
            if (!extensions.length) {
                console.error('Config not loaded yet');
                return;
            }

            setIsSearching(true);
            setHasSearched(true);

            // Parse input
            const { keyword, inputExt } = parseDomain(input);

            if (!keyword) {
                setIsSearching(false);
                return;
            }

            // Generate domain list
            const domainList = generateDomainList(keyword, inputExt);
            setResults(domainList);

            // Check setiap domain secara async (concurrent, tapi update satu-satu)
            const checkPromises = domainList.map(async (item, index) => {
                const status = await checkSingleDomain(item.domain);

                // Update specific domain result
                setResults((prev) => {
                    const updated = [...prev];
                    if (updated[index]) {
                        updated[index] = { ...updated[index], status };
                    }
                    return updated;
                });
            });

            // Tunggu semua selesai
            await Promise.allSettled(checkPromises);
            setIsSearching(false);
        },
        [extensions, spotlightExts]
    );

    // ========================================
    // 6. RECHECK SINGLE DOMAIN (untuk error state)
    // ========================================
    const handleRecheck = useCallback(async (domainName) => {
        // Set domain back to loading
        setResults((prev) =>
            prev.map((item) =>
                item.domain === domainName ? { ...item, status: 'loading' } : item
            )
        );

        const status = await checkSingleDomain(domainName);

        setResults((prev) =>
            prev.map((item) =>
                item.domain === domainName ? { ...item, status } : item
            )
        );
    }, []);

    // ========================================
    // RENDER
    // ========================================
    return (
        <AppLayout>
            <Head title="Cek Domain" />

            <div className="py-12 px-4">
                {/* Search Bar */}
                <div className="mb-6">
                    <SearchBar onSearch={handleSearch} isLoading={isSearching} />
                </div>

                {/* Divider */}
                <div className="max-w-3xl mx-auto">
                    <hr className="border-gray-200" />
                </div>

                {/* Results or Empty State */}
                {hasSearched ? (
                    <DomainResultList
                        results={results}
                        limit={limitShow}
                        onRecheck={handleRecheck}
                    />
                ) : (
                    <div className="text-center mt-16">
                        <div className="text-gray-300 text-4xl mb-3">•</div>
                        <p className="text-gray-400 text-sm">
                            Mencari domain terbaik untuk bisnismu
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
