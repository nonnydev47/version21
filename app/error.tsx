'use client'

import { AlertCircle, Home, RefreshCw } from 'lucide-react';

export default function ErrorPage() {
    const handleRefresh = () => {
        window.location.reload();
    };

    const handleGoHome = () => {
        window.location.href = '/';
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                {/* Floating animation container */}
                <div className="text-center space-y-8 animate-[fadeIn_0.6s_ease-out]">
                    {/* Icon with pulse animation */}
                    <div className="flex justify-center">
                        <div className="relative">
                            <div className="absolute inset-0 bg-purple-400 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                            <div className="relative bg-white rounded-full p-6 shadow-lg">
                                <AlertCircle className="w-16 h-16 text-purple-600" />
                            </div>
                        </div>
                    </div>

                    {/* Error message */}
                    <div className="space-y-4">
                        <h1 className="text-4xl font-bold text-gray-900">
                            Oops! Be like you don loss oh!
                        </h1>
                        <p className="text-xl text-gray-600 max-w-md mx-auto">
                            We don enter one chance. Na wrong page you dey so.
                        </p>
                    </div>

                    {/* Error details box */}
                    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                        <div className="text-left space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="w-2 h-2 bg-red-500 rounded-full mt-2 shrink-0"></div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-700">What happened?</p>
                                    <p className="text-sm text-gray-500">You navigated to a page that doesn&apos;t exist.</p>
                                    <p className="text-sm text-gray-500"><span className='font-inter font-bold'>
                                        OR:
                                    </span> There was an error in connection.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 shrink-0"></div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-700">What can you do?</p>
                                    <p className="text-sm text-gray-500">Check the link to be sure or head back home. If the problem persists, please contact support.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <button
                            onClick={handleRefresh}
                            className="group flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
                        >
                            <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                            Refresh Page
                        </button>
                        <button
                            onClick={handleGoHome}
                            className="group flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-xl border-2 border-gray-200 hover:border-purple-300"
                        >
                            <Home className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                            Go Home
                        </button>
                    </div>

                    {/* Footer message */}
                    <p className="text-sm text-gray-400 mt-8">
                        Error ID: {Math.random().toString(36).substring(2, 11).toUpperCase()}
                    </p>
                </div>
            </div>

            <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
        </div>
    );
}