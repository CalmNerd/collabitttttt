'use client'
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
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
    const pathname = usePathname();
    const currentRole = pathname.split('/')[1];

    const {
        cart,
        isFetchingCart,
        isCheckingOut,
        isRemovingBulk,
        loading: removeFromCartLoading,
        error: cartError,
        fetchCart,
        removeFromCart,
        removeMultipleFromCart,
        checkout,
    } = useCart();

    const {
        addToWishlist,
        addMultipleToWishlist,
        loading: wishlistLoading,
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
        }
    };

    const handleCheckboxChange = (id: number) => {
        setSelectedItems(prev =>
            prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
        );
    };

    const handleAddSelectedToWishlist = async () => {
        if (!cart || selectedItems.length === 0) return;
        try {
            const influencers = cart?.data?.influencers || cart?.influencers || [];
            const itemsToAdd = influencers.filter(item => selectedItems.includes(item.influencerId));
            await addMultipleToWishlist(itemsToAdd, fetchCart);
            setSelectedItems([]);
        } catch {
            toast.error('Failed to add items to wishlist');
        }
    };

    const handleRemoveSelectedItems = async () => {
        if (selectedItems.length === 0) return;
        try {
            await removeMultipleFromCart(selectedItems);
            setSelectedItems([]);
        } catch {
            toast.error('Failed to remove items from cart');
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

            <div className={`flex flex-col lg:flex-row gap-6 ${deleteModal ? "blur-sm" : ""} h-[calc(100vh-12rem)]`}>
                <div className="flex-1 relative flex flex-col h-full">
                    <div className="overflow-y-auto hide-scrollbar p-4 pb-24 flex-1">
                        {isFetchingCart ? (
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
                                <div key={item.influencerId} className="w-full mb-8 p-4 border border-black box-shadow relative">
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
                                        className="absolute cursor-pointer top-0 lg:top-4 -right-1 lg:right-4 p-2 hover:bg-gray-100 rounded-full"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>

                                    {/* <div className="flex flex-col sm:flex-row gap-6 items-center h-full">
                                        <div className='relative flex h-full items-center justify-start w-full overflow-hidden sm:w-1/3'>
                                            <div className='absolute inset-0 w-full h-full flex items-center justify-center backdrop-blur'>
                                                <svg width="32" height="33" viewBox="0 0 48 49" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M8 44.5312V16.8313H14.5V12.0312C14.5 9.40292 15.4268 7.1625 17.2803 5.31C19.1338 3.4575 21.3755 2.53125 24.0053 2.53125C26.6351 2.53125 28.875 3.4575 30.725 5.31C32.575 7.1625 33.5 9.40292 33.5 12.0312V16.8313H40V44.5312H8ZM24.0084 34.5312C25.0695 34.5312 25.975 34.1641 26.725 33.4297C27.475 32.6953 27.85 31.8125 27.85 30.7812C27.85 29.7812 27.4722 28.8729 26.7166 28.0562C25.961 27.2396 25.0527 26.8313 23.9916 26.8313C22.9305 26.8313 22.025 27.2396 21.275 28.0562C20.525 28.8729 20.15 29.7896 20.15 30.8062C20.15 31.8229 20.5278 32.6979 21.2834 33.4312C22.039 34.1646 22.9473 34.5312 24.0084 34.5312ZM17.5 16.8313H30.5V12.0312C30.5 10.2257 29.8686 8.69097 28.6059 7.4271C27.3431 6.1632 25.8098 5.53125 24.0059 5.53125C22.202 5.53125 20.6667 6.1632 19.4 7.4271C18.1333 8.69097 17.5 10.2257 17.5 12.0312V16.8313Z" fill="#506569" />
                                                </svg>
                                            </div>
                                            <div className="w-full flex items-center justify-between h-full gap-1">
                                                <Image src="/Profile/Profileshow.png" alt="Locked" width={20} height={20} className='rounded-full h-20 w-20 object-cover' />
                                                <div className='flex flex-col gap-2 h-full'>
                                                    <p className='text-sm text-gray-600'>Anonymous</p>
                                                    <p className=''>Lorem ipsum dolor  adipisicing elit. quos.</p>
                                                </div>
                                            </div>
                                        </div> */}

                                    <div className="flex gap-5 items-start flex-col sm:flex-row">
                                        {/* <div className="w-full flex-shrink-0">
                                        </div> */}
                                        <Image
                                            src={"/cart-image.png"}
                                            alt="Profile"
                                            className=" object-cover h-full my-auto mx-auto max-h-[142px] w-full max-w-[258px] aspect-[258/142]"
                                            width={200}
                                            height={200}
                                        />

                                        <div className="w-full">
                                            <div className="flex flex-wrap gap-2 mb-4 items-center">
                                                {(() => {
                                                    const categories = item.niche?.toString().split(',') || [];
                                                    const visibleCategories = categories.slice(0, 2);
                                                    const remainingCount = categories.length - 2;

                                                    return (
                                                        <>
                                                            {visibleCategories.map((category: string, idx: number) => (
                                                                <span key={idx} className="px-2 py-1 border border-black">
                                                                    {category}
                                                                </span>
                                                            ))}
                                                            {remainingCount > 0 && (
                                                                <div className="relative group inline-block">
                                                                    <span className="px-2 py-1.5 border border-black cursor-pointer">
                                                                        +{remainingCount} more
                                                                    </span>
                                                                    <div className="absolute left-0 top-full mt-1 bg-white border border-gray-200 shadow-lg p-2 hidden group-hover:flex flex-wrap gap-2 z-10">
                                                                        {categories.slice(2).map((category: string, idx: number) => (
                                                                            <span key={idx} className="py-0.5 px-1 text-xs border border-black whitespace-nowrap">
                                                                                {category}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </>
                                                    );
                                                })()}
                                            </div>

                                            <div className="grid grid-cols-1">
                                                <div className='mb-5 flex gap-5'>
                                                    <div>
                                                        <p className="text-sm text-gray-600">Followers</p>
                                                        <p className="text-xl font-bold text-gray-700">{formatFollowerCount(item.followerCount)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-600">Engagement Rate</p>
                                                        <p className="text-xl font-bold text-gray-700">{item?.metaData?.engagementMetrics?.averageEngagementRate || item?.youtubeData?.engagementRate || "0"}%</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-600">Base Fare</p>
                                                    <p className="text-xl font-bold text-gray-700">₹{item.baseFare}</p>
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
                            disabled={selectedItems.length === 0 || wishlistLoading}
                        >
                            {wishlistLoading ? 'Processing...' : '+ Add to wishlist'}
                        </button>

                        <button
                            onClick={handleRemoveSelectedItems}
                            className="px-6 py-2 cursor-pointer border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={selectedItems.length === 0 || isRemovingBulk}
                        >
                            {isRemovingBulk ? 'Processing...' : 'Remove Selected'}
                        </button>
                    </div>
                </div>

                <div className="w-full lg:w-[28rem] bg-[#F7F5F5] pb-8 p-4 h-fit lg:h-full lg:sticky lg:top-0 overflow-visible">
                    <div className='flex flex-col gap-4 justify-between h-full'>
                        <div>
                            <div className="flex flex-col lg:flex-row gap-2 mb-6">
                                <input
                                    type="text"
                                    value={promoCode}
                                    onChange={(e) => setPromoCode(e.target.value)}
                                    placeholder="Enter coupon code"
                                    className="flex-1 px-3 py-2 border border-orange-500 focus:outline-none"
                                    disabled={isPromoApplied}
                                />
                                <button
                                    onClick={handlePromoCode}
                                    disabled={isPromoApplied}
                                    className="px-4 py-2 cursor-pointer text-orange-500 border border-orange-500 hover:bg-orange-500 hover:text-white transition-colors"
                                >
                                    Apply
                                </button>
                            </div>

                            <div className="space-y-0 py-0">
                                <div className="border-t border-gray-600 py-2" />
                                <div className="flex justify-between text-gray-600 text-sm">
                                    <span>Total</span>
                                    <span>₹{Math.round(totalAmount.subtotal)}</span>
                                </div>
                                <div className="flex justify-between py-4 text-sm">
                                    <span className='text-gray-600'>Discount</span>
                                    <span className='text-[#9D1756]'>₹{Math.round(totalAmount.discount)}</span>
                                </div>
                                <div className="border-t border-gray-600 py-2" />
                                <div className="flex justify-between items-center text-gray-600 text-sm">
                                    <span className='font-bold text-sm'>Total Amount</span>
                                    <span className='text-gray-700 text-lg'>₹{Math.round(totalAmount.total)}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            className={`w-full text-sm mt-6 cursor-pointer py-4 bg-orange-500 text-white hover:bg-orange-600 transition-colors ${isCheckingOut ? 'opacity-50 cursor-not-allowed' : ''}`}
                            disabled={isCheckingOut || !influencers?.length}
                        >
                            {isCheckingOut ? 'Processing...' : `Pay ₹${Math.round(totalAmount.total)}/-`}
                        </button>
                    </div>
                </div>
            </div>

            {deleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-[#FFFBF5] p-7 max-w-[684px] w-full mx-4">
                        <div className="flex justify-between items-center mb-4 w-full">
                            <div className="relative w-full flex items-center justify-start">
                                <button onClick={() => setDeleteModal(false)} className='absolute cursor-pointer p-2 hover:bg-gray-100 rounded-full top-0 right-0'>
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>

                                {/* <Trash2 className='w-10 h-10 text-orange-500' /> */}
                                <Image
                                    src={"/cart-image.png"}
                                    alt="Profile"
                                    className=" object-cover h-full my-auto max-h-[126px] w-full max-w-[279px] aspect-[279/126]"
                                    width={200}
                                    height={200}
                                />
                            </div>

                        </div>

                        <p className="mb-6 text-left uppercase font-bold text-md sm:text-2xl text-[#696979]">Are you sure you want to remove this item from your cart?</p>

                        <div className="flex flex-col lg:flex-row gap-4 justify-center w-full">
                            <button
                                onClick={() => confirmDelete(false)}
                                disabled={itemToDelete !== null && removeFromCartLoading[itemToDelete]}
                                className="px-6 py-1 w-full cursor-pointer bg-orange-500 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {itemToDelete !== null && removeFromCartLoading[itemToDelete] ? 'Processing...' : 'Remove'}
                            </button>
                            <button
                                onClick={() => confirmDelete(true)}
                                disabled={wishlistLoading}
                                className="px-6 py-1 w-full cursor-pointer border border-orange-500 text-orange-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {wishlistLoading ? 'Processing...' : 'Move to Wishlist'}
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