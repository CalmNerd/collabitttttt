'use client';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, EyeOff, Loader2, Check, X } from 'lucide-react';
import { signUpSchema, SignUpFormData } from '@/lib/utils/validators';
import { useAuth } from '@/hooks/useAuth';

const SignUp = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { loading, error, signup, clearError } = useAuth();
  const [password, setPassword] = useState('');

  // Password validation states
  const [validations, setValidations] = useState({
    minLength: false,
    hasNumber: false,
    hasUpperCase: false,
    hasSpecialChar: false
  });

  // Ensure component only renders on client to avoid hydration issues
  useEffect(() => {
    setIsClient(true);
  }, [setIsClient]);

  // Live password validation
  useEffect(() => {
    setValidations({
      minLength: password.length >= 8,
      hasNumber: /[0-9]/.test(password),
      hasUpperCase: /[A-Z]/.test(password),
      hasSpecialChar: /[^A-Za-z0-9]/.test(password)
    });
  }, [password]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  // Watch password field for live validation
  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === 'password') {
        setPassword(value.password || '');
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const onSubmit = (data: SignUpFormData) => {
    signup(data);
  };

  const handleInputChange = () => {
    if (error) clearError();
  };

  // Show loading state until client-side hydration is complete
  if (!isClient) {
    return (
      <div className="flex max-w-[90rem] py-10 h-full lg:flex-row flex-col overflow-hidden justify-center mx-auto px-2 items-center w-full">
        <div className="relative">
          <Image 
            src="/signInBackground.webp" 
            className="max-w-xl z-20 w-full" 
            alt="Background"
            width={500}
            height={300}
          />
          <Image
            src="/SignUp.svg"
            className="absolute z-30 top-10 left-1/2 -translate-x-1/2"
            alt="Sign up"
            width={600}
            height={600}
          />
        </div>
        <div className="bg-[#FFFBF5] w-full lg:w-1/2 h-full mx-auto max-h-fit p-10">
          <div className="flex flex-col gap-y-8 justify-start items-start w-full max-w-xl">
            <p className="uppercase text-5xl text-[#515162] font-semibold">
              Sign Up
            </p>
            <div className="w-full h-48 bg-gray-100 animate-pulse rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const ValidationItem = ({ isValid, text }: { isValid: boolean; text: string }) => (
    <div className="flex items-center gap-2 text-sm">
      {isValid ? (
        <Check className="h-4 w-4 text-green-500" />
      ) : (
        <X className="h-4 w-4 text-red-500" />
      )}
      <span className={isValid ? 'text-green-500' : 'text-red-500'}>{text}</span>
    </div>
  );

  return (
    <div className="flex max-w-[90rem] py-10 h-full lg:flex-row flex-col overflow-hidden justify-center mx-auto px-2 items-center w-full">
      <div className="relative">
        <Image 
          src="/signInBackground.webp" 
          className="max-w-xl z-20 w-full" 
          alt="Background"
          width={500}
          height={300}
        />
        <Image
          src="/SignUp.svg"
          className="absolute z-30 top-10 left-1/2 -translate-x-1/2"
          alt="Sign up"
          width={600}
          height={600}
        />
      </div>

      <div className="bg-[#FFFBF5] w-full lg:w-1/2 h-full mx-auto max-h-fit p-10">
        <div className="flex flex-col gap-y-8 justify-start items-start w-full max-w-xl">
          <p className="uppercase text-5xl text-[#515162] font-semibold">
            Sign Up
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6" autoComplete="off">
            {/* Name Input */}
            <div className="relative z-0 w-full mb-8 group">
              <input
                type="text"
                {...register('name', {
                  onChange: handleInputChange,
                })}
                className="block py-2 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:border-gray-600 dark:focus:border-[#2C3E42] focus:outline-none focus:ring-0 focus:border-[#2C3E42] peer"
                placeholder=" "
                autoComplete="new-name"
                spellCheck="false"
                suppressHydrationWarning={true}
              />
              <label className="peer-focus:font-medium absolute text-lg text-gray-500 duration-300 transform -translate-y-6 scale-75 top-0 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#2C3E42] peer-focus:dark:text-[#2C3E42] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">
                Full Name
              </label>
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            {/* Email Input */}
            <div className="relative z-0 w-full mb-8 group">
              <input
                type="email"
                {...register('email', {
                  onChange: handleInputChange,
                })}
                className="block py-2 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:border-gray-600 dark:focus:border-[#2C3E42] focus:outline-none focus:ring-0 focus:border-[#2C3E42] peer"
                placeholder=" "
                autoComplete="new-email"
                spellCheck="false"
                data-form-type="email"
                suppressHydrationWarning={true}
              />
              <label className="peer-focus:font-medium absolute text-lg text-gray-500 duration-300 transform -translate-y-6 scale-75 top-0 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#2C3E42] peer-focus:dark:text-[#2C3E42] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">
                Email address
              </label>
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password Input */}
            <div className="relative z-0 w-full mb-2 group">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password', {
                  onChange: handleInputChange,
                })}
                className="block py-2 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:border-gray-600 dark:focus:border-[#2C3E42] focus:outline-none focus:ring-0 focus:border-[#2C3E42] peer"
                placeholder=" "
                autoComplete="new-password"
                spellCheck="false"
                data-form-type="password"
                suppressHydrationWarning={true}
              />
              <label className="peer-focus:font-medium absolute text-lg text-gray-500 duration-300 transform -translate-y-6 scale-75 top-0 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#2C3E42] peer-focus:dark:text-[#2C3E42] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">
                Password
              </label>
              <button
                type="button"
                className="absolute right-0 top-3 text-gray-500 hover:text-gray-700"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Password Validation Feedback */}
            <div className="space-y-2 mb-6">
              <ValidationItem isValid={validations.minLength} text="At least 8 characters" />
              <ValidationItem isValid={validations.hasNumber} text="Contains a number" />
              <ValidationItem isValid={validations.hasUpperCase} text="Contains an uppercase letter" />
              <ValidationItem isValid={validations.hasSpecialChar} text="Contains a special character" />
            </div>

            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
            )}

            {/* Confirm Password Input */}
            <div className="relative z-0 w-full mb-8 group">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                {...register('confirmPassword', {
                  onChange: handleInputChange,
                })}
                className="block py-2 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:border-gray-600 dark:focus:border-[#2C3E42] focus:outline-none focus:ring-0 focus:border-[#2C3E42] peer"
                placeholder=" "
                autoComplete="new-password"
                spellCheck="false"
                data-form-type="password"
                suppressHydrationWarning={true}
              />
              <label className="peer-focus:font-medium absolute text-lg text-gray-500 duration-300 transform -translate-y-6 scale-75 top-0 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#2C3E42] peer-focus:dark:text-[#2C3E42] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">
                Confirm Password
              </label>
              <button
                type="button"
                className="absolute right-0 top-3 text-gray-500 hover:text-gray-700"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <p className="text-red-500 text-sm mb-4">{error}</p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className=" border-2 hover:text-white transition-all duration-100 ease-in-out lg:text-lg bg-[#2C3E42] text-sm text-white p-3 w-full disabled:opacity-50 relative"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing up...</span>
                </div>
              ) : (
                'Sign Up'
              )}
            </button>

            <div className="flex justify-center w-full mt-4">
              <Link href="/login">
                <p className="text-gray-600 ">
                  Already have an Account?{' '}
                  <span className="text-[#F37321]  underline cursor-pointer">
                    Sign In
                  </span>
                </p>
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-[#2C3E42]" />
            <p className="text-[#2C3E42] ">Creating your account...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignUp;