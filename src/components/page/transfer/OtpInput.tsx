import { Input } from '@/components/atom';
import { useState, useRef } from 'react';

const opt_length = 6;

export default function GoogleAuth({ complete }: { complete: (otp: string) => void }) {
    const [googleCode, setGoogleCode] = useState(Array(opt_length).fill(''));
    const input_ref = useRef<HTMLInputElement[]>([]);

    const handleChange = (index: number, value: string) => {
        if (!/^\d?$/.test(value)) return;
        const newAuthCode = [...googleCode];
        newAuthCode[index] = value;
        setGoogleCode(newAuthCode);

        if (value && index < opt_length - 1) {
            input_ref.current[index + 1]?.focus();
        }

        if (newAuthCode.every((char) => char !== '')) {
            complete(newAuthCode.join(''));
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
        // console.log("юу вэ")
        if (e.key === 'Backspace' && !googleCode[index] && index > 0) {
            input_ref.current[index - 1]?.focus();
        }
    };

    return (
        <div className="flex space-x-2 justify-center">
            {googleCode.map((val, index) => (
                <input
                    key={index}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={val}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    ref={(el) => {
                        if (el) input_ref.current[index] = el;
                    }}
                    className="w-12 h-12 text-center text-xl border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            ))}
        </div>
    );
}