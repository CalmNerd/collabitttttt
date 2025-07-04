// app/login/page.tsx
'use client';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, EyeOff } from 'lucide-react';
import { signInSchema, SignInFormData } from '@/lib/utils/validators';
import { useAuth } from '@/hooks/useAuth';

const SignIn = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { loading, error, login, clearError } = useAuth();

  // Ensure component only renders on client to avoid hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = (data: SignInFormData) => {
    login(data);
  };

  const handleInputChange = () => {
    if (error) clearError();
  };

  // Show loading state until client-side hydration is complete
  if (!isClient) {
    return (
      <div className="flex max-w-7xl py-10 h-full lg:flex-row flex-col overflow-hidden justify-center mx-auto px-2 items-center w-full">
        <div className="relative">
          <Image
            src="/signInBackground.webp"
            className="max-w-xl z-20 w-full"
            alt="Background"
            width={500}
            height={500}
            priority
          />
          <Image
            src="/SignUp.svg"
            className="absolute z-30 top-10 lg:top-20 left-4 lg:left-20"
            alt="Sign up"
            width={200}
            height={200}
            priority
          />
        </div>
        <div className="bg-[#FFFBF5] w-full lg:w-1/2 mx-auto h-full max-h-fit p-10">
          <div className="flex flex-col gap-y-8 justify-start items-start w-full max-w-xl">
            <p className="uppercase text-5xl text-[#515162] font-semibold ">
              Sign In
            </p>
            <div className="w-full h-32 bg-gray-100 animate-pulse rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex max-w-7xl py-10 h-full lg:flex-row flex-col overflow-hidden justify-center mx-auto px-2 items-center w-full">
      <div className="relative">
        <Image
          src="/signInBackground.webp"
          className="max-w-xl z-20 w-full"
          alt="Background"
          width={500}
          height={500}
          priority
        />
        <Image
          src="/SignUp.svg"
          className="absolute z-30 top-10 lg:top-20 left-4 lg:left-20"
          alt="Sign up"
          width={200}
          height={200}
          priority
        />
      </div>

      <div className="bg-[#FFFBF5] w-full lg:w-1/2 mx-auto h-full max-h-fit p-10">
        <div className="flex flex-col gap-y-8 justify-start items-start w-full max-w-xl">
          <p className="uppercase text-5xl text-[#515162] font-semibold ">
            Sign In
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="w-full" autoComplete="off">
            {/* Email Input */}
            <div className="relative z-0 w-full mb-8 group">
              <input
                type="email"
                {...register('email', {
                  onChange: handleInputChange,
                })}
                className="block py-2 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  dark:border-gray-600 dark:focus:border-[#2C3E42] focus:outline-none focus:ring-0 focus:border-[#2C3E42] peer"
                placeholder=" "
                autoComplete="new-email"
                spellCheck="false"
                data-form-type="email"
                suppressHydrationWarning={true}
              />
              <label className="peer-focus:font-medium absolute text-lg  text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-0 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#2C3E42] peer-focus:dark:text-[#2C3E42] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">
                Email address
              </label>
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password Input */}
            <div className="relative z-0 w-full mb-5 group">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password', {
                  onChange: handleInputChange,
                })}
                className="block py-2 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  dark:border-gray-600 dark:focus:border-[#2C3E42] focus:outline-none focus:ring-0 focus:border-[#2C3E42] peer"
                placeholder=" "
                autoComplete="new-password"
                spellCheck="false"
                data-form-type="password"
                suppressHydrationWarning={true}
              />
              <label className="peer-focus:font-medium absolute text-lg  text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-0 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#2C3E42] peer-focus:dark:text-[#2C3E42] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">
                Password
              </label>
              <button
                type="button"
                className="absolute right-0 top-3 text-gray-500 hover:text-gray-700"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <p className="text-red-500 text-sm mb-4">{error}</p>
            )}

            {/* Submit Button */}
            <div className="flex justify-start w-full gap-y-3 pt-5 flex-col items-start">
              <button
                type="submit"
                disabled={loading}
                className=" mt-0 border-2 hover:text-white transition-all duration-100 ease-in-out lg:text-lg bg-[#2C3E42] text-sm text-white p-3 w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Loading...' : 'Continue'}
              </button>

              <div className="flex justify-center w-full mt-4">
                <Link href="/signup">
                  <p className="text-gray-600 ">
                    Create an Account?{' '}
                    <span className="text-[#F37321]  underline cursor-pointer">
                      Sign Up
                    </span>
                  </p>
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignIn;