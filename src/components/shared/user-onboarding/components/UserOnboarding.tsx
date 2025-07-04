import React, { useState } from 'react';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import Confetti from 'react-confetti';

interface UserOnboardingProps {
    onClose: () => void;
}

export const UserOnboarding: React.FC<UserOnboardingProps> = ({ onClose }) => {
    const { completeOnboarding } = useOnboarding();
    const router = useRouter();
    const { user } = useAuthStore();
    const role = user?.role;
    const [showConfetti, setShowConfetti] = useState(false);

    const handleContinue = async () => {
        const success = await completeOnboarding();
        if (success) {
            setShowConfetti(true);
            // Wait for confetti animation before closing
            setTimeout(() => {
                router.push(`/${role}`);
                router.refresh();
                onClose();
            }, 2000);
        }
    };

    return (
        <div className="text-center">
            {showConfetti && (
                <Confetti
                    width={window.innerWidth}
                    height={window.innerHeight}
                    recycle={false}
                    numberOfPieces={500}
                />
            )}
            <h2 className="text-4xl font-medium text-[#515162] mb-6 font-big-shoulder">Welcome to Collabit!</h2>
            <p className="text-gray-600 mb-8 max-w-lg mx-auto">
                We&apos;re excited to have you join our community. Get ready to discover amazing products and connect with your favorite brands!
            </p>
            <button
                onClick={handleContinue}
                className="px-8 py-4 cursor-pointer bg-[#2C3E42] text-white rounded-lg hover:bg-[#1a2528] transition-all duration-300"
            >
                Let&apos;s Get Started
            </button>
        </div>
    );
}; 