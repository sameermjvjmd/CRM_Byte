import { useState, useEffect, useRef } from 'react';
import { Search, Package, X, Loader2 } from 'lucide-react';
import productsApi, { type ProductSearchResult } from '../../api/productsApi';
import { useDebounce } from '../../hooks/useDebounce';

interface ProductPickerProps {
    onSelect: (product: ProductSearchResult) => void;
    placeholder?: string;
    className?: string;
}

const ProductPicker = ({ onSelect, placeholder = "Search for a product...", className = "" }: ProductPickerProps) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<ProductSearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);

    const debouncedQuery = useDebounce(query, 300);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Click outside to close results
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowResults(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Search effect
    useEffect(() => {
        const searchProducts = async () => {
            if (debouncedQuery.trim().length === 0) {
                setResults([]);
                return;
            }

            setLoading(true);
            try {
                const data = await productsApi.search(debouncedQuery);
                setResults(data);
                setShowResults(true);
            } catch (error) {
                console.error("Failed to search products", error);
                setResults([]);
            } finally {
                setLoading(false);
            }
        };

        searchProducts();
    }, [debouncedQuery]);

    const handleSelect = (product: ProductSearchResult) => {
        onSelect(product);
        setQuery('');
        setShowResults(false);
    };

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setShowResults(true);
                    }}
                    placeholder={placeholder}
                    className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {loading && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 size={16} className="animate-spin text-indigo-500" />
                    </div>
                )}
                {!loading && query && (
                    <button
                        onClick={() => setQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* Results Dropdown */}
            {showResults && (query.length > 0 || results.length > 0) && (
                <div className="absolute z-50 mt-1 w-full bg-white rounded-lg border border-slate-200 shadow-xl max-h-60 overflow-y-auto">
                    {loading ? (
                        <div className="p-4 text-center text-slate-400 text-sm">Searching...</div>
                    ) : results.length > 0 ? (
                        <div className="py-1">
                            {results.map((product) => (
                                <button
                                    key={product.id}
                                    onClick={() => handleSelect(product)}
                                    className="w-full px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between group transition-colors text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded bg-indigo-50 flex items-center justify-center text-indigo-500">
                                            <Package size={16} />
                                        </div>
                                        <div>
                                            <div className="font-medium text-slate-800 text-sm">{product.name}</div>
                                            {product.sku && (
                                                <div className="text-xs text-slate-400">SKU: {product.sku}</div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-sm font-bold text-slate-700">
                                        ${product.price.toFixed(2)}
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        debouncedQuery.length > 0 && (
                            <div className="p-4 text-center text-slate-400 text-sm">
                                No products found
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
};

export default ProductPicker;
