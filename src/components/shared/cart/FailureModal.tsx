import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface FailureModalProps {
    onClose: () => void;
    transactionId?: string;
    error?: string;
    onRetry?: () => void;
}

const FailureModal: React.FC<FailureModalProps> = ({ 
    onClose, 
    transactionId, 
    error = "Payment failed. Please try again.", 
    onRetry 
}) => {
    const [date] = useState(() => {
        const d = new Date();
        return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    });

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="relative bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-lg">
                <div className="flex items-center justify-center mb-4">
                    <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                    </div>
                </div>
                
                <h3 className="text-lg font-semibold text-center mb-2 text-red-600">Checkout Failed!</h3>
                
                <button 
                    onClick={onClose} 
                    className="absolute cursor-pointer top-4 right-4 p-2 text-gray-500 hover:text-black rounded-full hover:bg-gray-100"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="border rounded-lg p-4 bg-red-50 mt-4 mb-4 border-red-200">
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-gray-700">Transaction Details</span>
                        <span className="text-sm text-gray-500">{date}</span>
                    </div>
                    
                    {transactionId && transactionId !== 'N/A' && (
                        <div className="mb-2">
                            <span className="text-sm text-gray-600">Transaction ID: </span>
                            <span className="text-sm font-mono">{transactionId}</span>
                        </div>
                    )}
                    
                    <div className="text-sm text-red-600 mb-2">
                        <span className="font-medium">Error: </span>
                        {error}
                    </div>
                    
                    <div className="text-xs text-gray-500 mt-3">
                        Don&apos;t worry, no charges have been made to your account.
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    {onRetry && (
                        <button 
                            onClick={onRetry} 
                            className="flex-1 cursor-pointer px-6 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors"
                        >
                            Try Again
                        </button>
                    )}
                    <button 
                        onClick={onClose} 
                        className="flex-1 cursor-pointer px-6 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FailureModal; 