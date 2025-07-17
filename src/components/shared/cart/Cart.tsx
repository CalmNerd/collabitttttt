'use client'
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Trash2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import SuccessModal from './SuccessModal';
import FailureModal from './FailureModal';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { formatFollowerCount } from '@/lib/utils';

const Cart = () => {
    const [deleteModal, setDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<number | null>(null);
    const [promoCode, setPromoCode] = useState('');
    const [isPromoApplied, setIsPromoApplied] = useState(false);
    const [checkoutData, setCheckoutData] = useState<{ status: string; transactionId: string; amount: number; currency: string; timestamp?: string } | null>(null);
    const [checkoutStatus, setCheckoutStatus] = useState<'success' | 'failed' | null>(null);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [totalAmount, setTotalAmount] = useState({ subtotal: 0, discount: 0, total: 0 });
    const [isProcessing, setIsProcessing] = useState(false);
    const pathname = usePathname();
    const currentRole = pathname.split('/')[1];

    const {
        cart,
        isLoading,
        error: cartError,
        fetchCart,
        removeFromCart,
        removeMultipleFromCart,
        checkout,
    } = useCart();

    const {
        addToWishlist,
        addMultipleToWishlist,
    } = useWishlist();

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    useEffect(() => {
        const influencers = cart?.data?.influencers || cart?.influencers || [];

        if (influencers && influencers.length > 0) {
            const subtotal = influencers.reduce((sum, item) => sum + (item.baseFare || 0), 0);
            const discount = isPromoApplied ? 200 : 0;
            const calculatedTotal = Math.max(0, subtotal - discount);
            setTotalAmount({
                subtotal,
                discount,
                total: calculatedTotal
            });
        } else {
            setTotalAmount({ subtotal: 0, discount: 0, total: 0 });
        }
    }, [cart, isPromoApplied]);

    const handleDelete = (id: number) => {
        setItemToDelete(id);
        setDeleteModal(true);
    };

    const confirmDelete = async (addToWishlistAfterRemove = false) => {
        if (itemToDelete === null) return;

        try {
            setIsProcessing(true);
            if (addToWishlistAfterRemove && cart) {
                const influencers = cart?.data?.influencers || cart?.influencers || [];
                const influencer = influencers.find(inf => inf.influencerId === itemToDelete);
                if (influencer) {
                    await addToWishlist(influencer, fetchCart);
                }
            } else {
                await removeFromCart(itemToDelete);
            }
        } catch {
            toast.error('Failed to process request');
        } finally {
            setIsProcessing(false);
            setDeleteModal(false);
            setItemToDelete(null);
        }
    };

    const handlePromoCode = () => {
        if (promoCode === 'SAVE200' && !isPromoApplied) {
            setIsPromoApplied(true);
            toast.success('Promo code applied successfully!');
        } else {
            toast.error('Invalid promo code');
        }
    };

    const handleCheckout = async () => {
        try {
            setIsProcessing(true);
            const response = await checkout();
            if (response) {
                if (response.status === "success") {
                    setCheckoutStatus('success');
                    setCheckoutData({
                        status: response.status,
                        transactionId: response.transactionId,
                        amount: response.amount,
                        currency: response.currency,
                        timestamp: response.timestamp
                    });
                    setTotalAmount({ subtotal: 0, discount: 0, total: 0 });
                    setPromoCode('');
                    setIsPromoApplied(false);
                    setSelectedItems([]);
                } else {
                    setCheckoutStatus('failed');
                    setCheckoutData({
                        status: response.status,
                        transactionId: response.transactionId || 'N/A',
                        amount: response.amount || 0,
                        currency: response.currency || 'USD',
                        timestamp: response.timestamp
                    });
                }
            } else {
                setCheckoutStatus('failed');
                toast.error('Invalid response from server. Please try again.');
            }
        } catch (error) {
            setCheckoutStatus('failed');
            console.log("error", error);
            toast.error('Checkout failed. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCheckboxChange = (id: number) => {
        setSelectedItems(prev =>
            prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
        );
    };

    const handleAddSelectedToWishlist = async () => {
        if (!cart || selectedItems.length === 0) return;
        setIsProcessing(true);
        try {
            const influencers = cart?.data?.influencers || cart?.influencers || [];
            const itemsToAdd = influencers.filter(item => selectedItems.includes(item.influencerId));
            await addMultipleToWishlist(itemsToAdd, fetchCart);
            setSelectedItems([]);
        } catch {
            toast.error('Failed to add items to wishlist');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRemoveSelectedItems = async () => {
        if (selectedItems.length === 0) return;
        setIsProcessing(true);
        try {
            await removeMultipleFromCart(selectedItems);
            setSelectedItems([]);
        } catch {
            toast.error('Failed to remove items from cart');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCloseModal = () => {
        setCheckoutData(null);
        setCheckoutStatus(null);
    };

    const handleRetryCheckout = () => {
        setCheckoutData(null);
        setCheckoutStatus(null);
        handleCheckout();
    };

    const influencers = cart?.data?.influencers || cart?.influencers || [];

    // console.log("cart", cart);
    // console.log("isLoading", isLoading);
    // console.log("cartError", cartError);
    // console.log("influencers", influencers);
    // console.log("influencers.length", influencers.length);
    if (cartError) {
        toast.error(cartError);
        // window.location.reload();
    }

    return (
        <div className="relative max-w-[90rem] mx-auto p-4 max-h-screen">
            <h1 className="text-3xl font-bold font-big-shoulder text-center mb-3 flex items-center justify-center gap-2">
                Shopping Cart
            </h1>

            <div className='flex justify-between items-center mb-2'>
                {influencers && influencers.length > 0 && (
                    <span className="px-3 py-1 border border-orange-400 text-orange-600 text-base font-semibold">
                        Total: {influencers.length} item{influencers.length > 1 ? 's' : ''}
                    </span>
                )}
            </div>

            <div className={`flex flex-col lg:flex-row gap-8 ${deleteModal ? "blur-sm" : ""} h-[calc(100vh-12rem)]`}>
                <div className="flex-1 relative flex flex-col h-full">
                    <div className="overflow-y-auto hide-scrollbar p-4 pb-24 flex-1">
                        {isLoading ? (
                            <div className="text-center py-12 bg-gray-50 rounded-lg">
                                <p className="text-gray-500 text-lg">Loading cart items...</p>
                            </div>
                        ) : cartError ? (
                            <div className="text-center py-12 bg-gray-50 rounded-lg">
                                {/* <p className="text-red-500 text-lg">{cartError}</p> */}
                                <a href={`/${currentRole}/marketplace`}>
                                    <button className="mt-4 text-orange-500 hover:underline">
                                        Browse Marketplace
                                    </button>
                                </a>
                            </div>
                        ) : !influencers || influencers.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50 rounded-lg">
                                <p className="text-gray-500 text-lg">Your cart is empty</p>
                                <Link href={`/${currentRole}/marketplace`}>
                                    <button className="mt-4 cursor-pointer text-orange-500 hover:underline">
                                        Continue Shopping
                                    </button>
                                </Link>
                            </div>
                        ) : (
                            influencers.map((item) => (
                                <div key={item.influencerId} className=" mb-8 p-6 border-2 border-borderColor box-shadow relative">
                                    <input
                                        type="checkbox"
                                        checked={selectedItems.includes(item.influencerId)}
                                        onChange={() => handleCheckboxChange(item.influencerId)}
                                        className="absolute top-4 left-4 w-7 h-7 appearance-none cursor-pointer"
                                        style={{ zIndex: 2 }}
                                    />
                                    {selectedItems.includes(item.influencerId) ? (
                                        <span
                                            className="absolute top-4 left-4 flex items-center justify-center w-7 h-7 bg-black"
                                            style={{ zIndex: 1, borderRadius: 0 }}
                                        >
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                                <path d="M7 13L10.5 16.5L17 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </span>
                                    ) : (
                                        <span
                                            className="absolute top-4 left-4 flex items-center justify-center w-7 h-7 border border-black bg-white"
                                            style={{ zIndex: 1, borderRadius: 0 }}
                                        />
                                    )}
                                    <button
                                        onClick={() => handleDelete(item.influencerId)}
                                        className="absolute top-0 lg:top-4 -right-1 lg:right-4 p-2 hover:bg-gray-100 rounded-full"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>

                                    {/* <div className="flex gap-6 items-start h-full">
                                        <div className='flex h-full items-center justify-start w-1/3'>

                                            <div className="w-full bg-gray-200 flex items-center justify-between h-full gap-1">
                                                <Image src="/Profile/Profileshow.png" alt="Locked" width={20} height={20} className='rounded-full h-24 w-24 object-cover' />
                                                <div className='flex flex-col gap-2 h-full'>
                                                    <p className='text-sm text-gray-600'>Anonymous</p>
                                                    <p className=''>Lorem ipsum dolor  adipisicing elit. Quisquam, quos.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div> */}

                                    <div className="flex gap-6 items-start">
                                        <div className="w-1/3 bg-gray-200 rounded-full flex-shrink-0">
                                            <Image
                                                src={item.profilePicture || "/Locked.png"}
                                                alt="Profile"
                                                className="w-full h-full object-cover"
                                                width={200}
                                                height={200}
                                            />
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                {item.niche?.toString().split(',').map((category: string, idx: number) => (
                                                    <span key={idx} className="px-3 py-1  border border-black text-sm">
                                                        {category}
                                                    </span>
                                                ))}
                                            </div>

                                            <div className="grid lg:grid-cols-2 grid-cols-1 gap-6 mb-4">
                                                <div>
                                                    <p className="text-sm text-gray-600">Followers</p>
                                                    <p className="text-xl font-semibold">{formatFollowerCount(item.followerCount)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-600">Base Fare</p>
                                                    <p className="text-xl font-semibold">₹{item.baseFare}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="flex flex-col lg:flex-row gap-2 my-2 mb-2 bg-white p-2 w-full">
                        <button
                            onClick={handleAddSelectedToWishlist}
                            className="px-6 py-2 cursor-pointer border border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={selectedItems.length === 0 || isProcessing}
                        >
                            {isProcessing ? 'Processing...' : '+ Add to wishlist'}
                        </button>

                        <button
                            onClick={handleRemoveSelectedItems}
                            className="px-6 py-2 cursor-pointer border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={selectedItems.length === 0 || isProcessing}
                        >
                            {isProcessing ? 'Processing...' : 'Remove Selected'}
                        </button>
                    </div>
                </div>

                <div className="w-full lg:w-96 bg-cartShadow pb-8 lg:px-4 h-fit lg:h-full lg:sticky lg:top-0 overflow-visible">
                    <div className='flex flex-col gap-4 justify-between h-full'>
                        <div>
                            <div className="flex flex-col lg:flex-row gap-2 mb-6">
                                <input
                                    type="text"
                                    value={promoCode}
                                    onChange={(e) => setPromoCode(e.target.value)}
                                    placeholder="Enter coupon code"
                                    className="flex-1 px-3 py-2 border rounded"
                                    disabled={isPromoApplied}
                                />
                                <button
                                    onClick={handlePromoCode}
                                    disabled={isPromoApplied}
                                    className="px-4 py-2 cursor-pointer text-orange-500 border border-orange-500 rounded hover:bg-orange-500 hover:text-white transition-colors"
                                >
                                    Apply
                                </button>
                            </div>

                            <div className="space-y-0 py-0">
                                <div className="flex justify-between">
                                    <span className='text-textLight text-sm'>Total</span>
                                    <span className='text-sm'>₹{Math.round(totalAmount.subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-red-500 py-4">
                                    <span className='text-textLight text-sm'>Discount</span>
                                    <span className='text-sm'>₹{Math.round(totalAmount.discount)}</span>
                                </div>
                                <div className="border-t border-textLight/20 py-2" />
                                <div className="flex justify-between">
                                    <span className='font-medium text-base'>Total Amount</span>
                                    <span>₹{Math.round(totalAmount.total)}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            className={`w-full mt-6 cursor-pointer py-3 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                            disabled={isProcessing || !influencers?.length}
                        >
                            {isProcessing ? 'Processing...' : `Pay ₹${Math.round(totalAmount.total)}/-`}
                        </button>
                    </div>
                </div>
            </div>

            {deleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <div className="flex justify-between items-center mb-4 w-full">
                            <div className="w-full flex items-center justify-center"><Trash2 className='w-10 h-10 text-orange-500' /></div>
                            <button onClick={() => setDeleteModal(false)}>
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="mb-6 text-center ">Are you sure you want to remove this item from your cart?</p>

                        <div className="flex flex-col lg:flex-row gap-4 justify-center w-full">
                            <button
                                onClick={() => confirmDelete(true)}
                                disabled={isProcessing}
                                className="px-6 py-2 w-full cursor-pointer bg-orange-500 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isProcessing ? 'Processing...' : 'Move to Wishlist'}
                            </button>
                            <button
                                onClick={() => confirmDelete(false)}
                                disabled={isProcessing}
                                className="px-6 py-2 w-full cursor-pointer border border-orange-500 text-orange-500 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isProcessing ? 'Processing...' : 'Remove Item'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {checkoutData && checkoutStatus === 'success' && (
                <SuccessModal
                    onClose={handleCloseModal}
                    transactionId={checkoutData.transactionId}
                    amount={checkoutData.amount}
                    currency={checkoutData.currency}
                    itemCount={influencers.length}
                    subtotal={totalAmount.subtotal}
                    discount={totalAmount.discount}
                />
            )}

            {checkoutData && checkoutStatus === 'failed' && (
                <FailureModal
                    onClose={handleCloseModal}
                    transactionId={checkoutData.transactionId}
                    error="Payment failed. Please check your payment details and try again."
                    onRetry={handleRetryCheckout}
                />
            )}
        </div>
    );
};

export default Cart;