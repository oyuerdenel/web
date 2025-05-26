

'use client';
import React, { useState } from 'react';
import LoginForm from './login-form';
import ForgotPasswordForm from './forgot-password-form';

export default function FlipLoginCard({
  searchParams,
  isCorpLogin,
}: {
  searchParams: any
  isCorpLogin: boolean
}) {
  const [flipped, setFlipped] = useState(false);


  return (
    <div className="w-full md:w-[400px] h-[280px] relative perspective mx-auto overflow-hidden">
      <div
        className={`relative w-full h-full transition-transform duration-700 transform-style preserve-3d ${flipped ? 'rotate-y-180' : ''
          }`}
      >
        <div className="absolute w-full h-full backface-hidden">
          <LoginForm
            searchParams={searchParams}
            isCorpLogin={isCorpLogin}
            onFlip={() => setFlipped(true)}
          />
        </div>
        <div className="absolute w-full h-full backface-hidden rotate-y-180">
          <ForgotPasswordForm onFlipBack={() => setFlipped(false)} />
        </div>
      </div>
    </div>
  );
}


