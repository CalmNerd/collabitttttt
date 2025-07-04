import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col h-screen items-center justify-items-center">
      <div className='font-Helvetica text-4xl font-bold'>Welcome to CollbIt</div>
      <div className='flex-1 items-center justify-center flex flex-row gap-4'>
        <Link href='/login'>Login</Link>
        <Link href='/signup'>Signup</Link>
      </div>
    </div>
  );
}
