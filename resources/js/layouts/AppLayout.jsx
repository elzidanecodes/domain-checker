import { Link } from '@inertiajs/react';

export default function AppLayout({ children }) {
    const menuItems = ['Website', 'Hosting', 'Domain', 'VPS', 'Email', 'Add-on'];

    return (
        <div className="min-h-screen bg-white">
            {/* Navbar */}
            <nav className="border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <div className="flex items-center space-x-8">
                            <Link href="/" className="flex items-center space-x-2">
                                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-sm">JH</span>
                                </div>
                                <div className="leading-tight">
                                    <span className="font-bold text-gray-900 text-sm">Jagoan</span>
                                    <br />
                                    <span className="text-gray-600 text-xs">Hosting_</span>
                                </div>
                            </Link>

                            {/* Menu */}
                            <div className="hidden md:flex items-center space-x-6">
                                {menuItems.map((item, index) => (
                                    <a
                                        key={item}
                                        href="#"
                                        className={`text-sm transition-colors ${
                                            index === 0
                                                ? 'text-gray-900 font-medium'
                                                : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        {item}
                                        {index === 0 && (
                                            <span className="ml-1 text-[10px] bg-green-500 text-white px-1.5 py-0.5 rounded-full font-medium">
                                                new
                                            </span>
                                        )}
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Login */}
                        <button className="text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-full px-4 py-1.5 transition-colors">
                            Login
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main>{children}</main>
        </div>
    );
}
