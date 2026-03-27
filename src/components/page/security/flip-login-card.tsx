

'use client';
import React, { useCallback, useState } from 'react';
import LoginForm from './login-form';
import ForgotPasswordForm from './forgot-password-form';

export default function FlipLoginCard({
  searchParams,
  isCorpLogin,
}: {
  searchParams: object
  isCorpLogin: boolean
}) {
  const [flipped, setFlipped] = useState(false);

  const handleFlip = useCallback(() => {
    setFlipped(prev => !prev);
  }, [])

  const handleFlipBack = useCallback(() => {
    setFlipped(false);
  }, []);

  return (
    <div className="w-full md:w-[25rem] relative perspective mx-auto overflow-hidden">
      <div
        className={`relative transition-transform duration-300 transform-style preserve-3d ${flipped ? 'rotate-y-180' : ''
          }`}
      >
        <div className="backface-hidden">
          <LoginForm
            searchParams={searchParams}
            isCorpLogin={isCorpLogin}
            onFlip={handleFlip}
          />
        </div>
        <div className="absolute top-0 left-0 w-full backface-hidden rotate-y-180">
          <ForgotPasswordForm onFlipBack={handleFlipBack} />
        </div>
      </div>
    </div>
  );
}


