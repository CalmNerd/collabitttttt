import React, { useEffect, useState } from 'react';

import Confetti from 'react-confetti';

interface SuccessModalProps {
    onClose: () => void;
    transactionId: string;
    amount: number;
    currency: string;
    itemCount?: number;
    subtotal?: number;
    discount?: number;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ onClose, transactionId, amount, itemCount, subtotal, discount }) => {
    const [confettiActive, setConfettiActive] = useState(true);
    const [date] = useState(() => {
        const d = new Date();
        return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            setConfettiActive(false); // Stop confetti
        }, 1000); // 1 second for confetti

        return () => clearTimeout(timer); // Cleanup timer on unmount
    }, []);

    // Fallbacks for subtotal/discount if not provided
    const showDiscount = typeof discount === 'number' && discount > 0;
    const showSubtotal = typeof subtotal === 'number' && subtotal > 0;
    const qty = itemCount || 1;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="relative bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-lg">
                {confettiActive && <Confetti />}
                <h3 className="text-lg font-semibold text-center mb-2">Checkout Successful!</h3>
                <button onClick={onClose} className="absolute cursor-pointer top-4 right-4 px-2 py-1 text-gray-500 hover:text-black">✕</button>
                <div className="border rounded-lg p-4 bg-gray-50 mt-2">
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-gray-700">Receipt #{transactionId}</span>
                        <span className="text-sm text-gray-500">{date}</span>
                    </div>
                    <div className="border rounded p-3 bg-white mb-3">
                        <div className="flex justify-between items-center">
                            <span className="font-medium">Cart Items</span>
                            <span className="font-semibold">₹{showSubtotal ? subtotal?.toFixed(2) : amount.toFixed(2)}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Qty {qty}</div>
                    </div>
                    {showSubtotal && (
                        <div className="flex justify-between text-sm mb-1">
                            <span>Total</span>
                            <span>₹{subtotal?.toFixed(2)}</span>
                        </div>
                    )}
                    {showDiscount && (
                        <div className="flex justify-between text-sm text-red-500 mb-1">
                            <span>Discount</span>
                            <span>-₹{discount?.toFixed(2)}</span>
                        </div>
                    )}
                    <div className="flex justify-between text-sm font-semibold mb-2">
                        <span>Amount paid</span>
                        <span>₹{amount.toFixed(2)}</span>
                    </div>
                </div>
                <button onClick={onClose} className="w-full cursor-pointer mt-4 px-6 py-2 bg-gray-800 text-white rounded hover:bg-gray-900 transition-colors">
                    Close
                </button>
            </div>
        </div>
    );
};

export default SuccessModal; 