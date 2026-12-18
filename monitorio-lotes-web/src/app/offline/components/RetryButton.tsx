'use client';

export default function RetryButton() {
  return (
    <button
      onClick={() => window.location.reload()}
      className={'rounded-lg bg-black px-4 py-2 text-white'}
    >
      Reintentar
    </button>
  );
}
