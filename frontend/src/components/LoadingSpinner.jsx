export default function LoadingSpinner({ text = 'Carregando...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-dark-300 rounded-full" />
        <div className="absolute inset-0 border-4 border-transparent border-t-neon-purple rounded-full animate-spin" />
        <div className="absolute inset-2 border-4 border-transparent border-t-neon-blue rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
      </div>
      <p className="mt-4 text-gray-500 text-sm">{text}</p>
    </div>
  );
}
