import React from 'react'

const page = () => {
  return (
    <div className='flex flex-col gap-2 justify-center items-center h-[calc(100vh-100px)]'>
      <p className='text-2xl font-bold'>Wait!</p>
      <div className="flex items-center">
        <span className="w-2 h-2 bg-gray-500 rounded-full mx-0.5 animate-bounce" style={{ animationDelay: '0ms' }}></span>
        <span className="w-2 h-2 bg-gray-500 rounded-full mx-0.5 animate-bounce" style={{ animationDelay: '150ms' }}></span>
        <span className="w-2 h-2 bg-gray-500 rounded-full mx-0.5 animate-bounce" style={{ animationDelay: '300ms' }}></span>
      </div>
      <p className='text-lg text-gray-500'>Redirecting...</p>
    </div>
  )
}

export default page
