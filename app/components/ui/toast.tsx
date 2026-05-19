"use client";

import React, { useState } from 'react';

type ToastType = 'success' | 'error';

let toastHandler: ((msg: string, type: ToastType) => void) | null = null;

export const ToastContainer = () => {
  const [toast, setToast] = useState<{
    msg: string;
    type: ToastType;
  } | null>(null);

  const hideToast = () => setToast(null);

  toastHandler = (msg, type) => {
    setToast({ msg, type });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999]">
      <div
        className={`
          flex items-center gap-3 px-5 py-3 rounded-lg shadow-lg text-sm text-white
          ${isError ? 'bg-red-600' : 'bg-black'}
        `}
      >
        {/* message */}
        <span>{toast.msg}</span>

        {/* close button */}
        <button
          onClick={hideToast}
          className="ml-2 text-white/80 hover:text-white font-bold"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export const showToast = (msg: string, type: ToastType = 'success') => {
  toastHandler?.(msg, type);
};